/** Voice-call tool policy helpers. Keeps arbitrary run_code programs from bypassing the read-only whitelist. */
import { checkFileReadAccess, effectiveFileReadMode, fileReadAvailable, FILE_READ_TOOL, LIST_DIR_TOOL } from './file-access.js';

export const SEARCH_TOOL_NAMES = Object.freeze(['web_search', 'web_fetch']);
export const READ_TOOL_NAMES = Object.freeze([FILE_READ_TOOL]);
export const ALLOWED_TOOL_NAMES = Object.freeze([FILE_READ_TOOL, LIST_DIR_TOOL, ...SEARCH_TOOL_NAMES]);
const PROGRAM_RE = /^\s*return\s+await\s+tools\.(web_search|web_fetch)\(\s*(\{[\s\S]*\})\s*\)\s*;?\s*$/;

/**
 * In the PTC preset web_search/web_fetch live behind run_code. Allowing run_code wholesale would also expose Node APIs.
 * Accept only one `return await tools.web_search(<JSON object>)` or `tools.web_fetch(<JSON object>)` statement.
 */
export function isAllowedSearchProgram(code) {
  const source = String(code ?? '');
  if (source.length > 12000) return false;
  const match = PROGRAM_RE.exec(source);
  if (!match) return false;
  let args;
  try { args = JSON.parse(match[2]); } catch { return false; }
  if (!args || typeof args !== 'object' || Array.isArray(args)) return false;
  if (match[1] === 'web_search') return Array.isArray(args.queries) && args.queries.length > 0 && args.queries.every(q => typeof q === 'string');
  return typeof args.url === 'string' && args.url.length > 0;
}

/** Return undefined when this exact tool call/name should be permitted during a call, else a model-readable denial. */
export function checkCallTool({ name, args, allowSearch, fileAccess } = {}) {
  const searchAllowed = allowSearch === true;
  const fileMode = fileAccess ? (fileAccess.mode === undefined ? 'workspace' : fileAccess.mode) : 'deny';
  const readAllowed = Boolean(fileAccess) && fileReadAvailable(fileMode);
  if (name === FILE_READ_TOOL) {
    if (!fileAccess || !readAllowed) return 'During this live voice call, reading files is disabled by the user. Do not try to read files through any other tool.';
    const verdict = checkFileReadAccess({ mode: fileMode, folder: fileAccess.folder || '', workspaceRoot: fileAccess.workspaceRoot || '', filePath: args && args.file_path, cwd: fileAccess.cwd || fileAccess.workspaceRoot || '' });
    return verdict.allowed ? undefined : verdict.message;
  }
  if (name === LIST_DIR_TOOL) {
    if (!fileAccess || !readAllowed) return 'During this live voice call, listing files is disabled by the user. Do not try to list directories through any other tool.';
    const requested = args && typeof args.path === 'string' && args.path.trim() ? args.path : (fileMode === 'folder' ? (fileAccess.folder || '') : (fileAccess.workspaceRoot || fileAccess.cwd || fileAccess.folder || ''));
    if (!requested) return 'list_dir needs a path because the allowed location is not configured.';
    const verdict = checkFileReadAccess({ mode: fileMode, folder: fileAccess.folder || '', workspaceRoot: fileAccess.workspaceRoot || '', filePath: requested, cwd: fileAccess.cwd || fileAccess.workspaceRoot || '' });
    return verdict.allowed ? undefined : verdict.message;
  }
  if (name === 'web_search' || name === 'web_fetch') {
    return searchAllowed ? undefined : 'During this live voice call, web lookup is disabled by the user. Do not call web_search or web_fetch.';
  }
  if (name === 'run_code') {
    if (!searchAllowed) return 'During this live voice call, run_code is disabled by the user. Do not call any tool to bypass the read-only file rule.';
    if (isAllowedSearchProgram(args?.code)) return undefined;
    return 'During this live voice call only one search/fetch expression is allowed inside run_code: return await tools.web_search({ "queries": ["..."] }) or return await tools.web_fetch({ "url": "https://..." }). Other programs, imports and tool calls are blocked.';
  }
  if (searchAllowed && readAllowed) return 'During this live voice call only read and list_dir (read-only file access), web_search and web_fetch (or one safe search/fetch run_code expression) are allowed. All other tools and any file modification are blocked.';
  if (searchAllowed) return 'During this live voice call only web_search and web_fetch (or one safe search/fetch run_code expression) are allowed. All other tools are blocked.';
  if (readAllowed) return 'During this live voice call only the read and list_dir tools (read-only file access) are allowed. Web lookup, file modification and all other tools are blocked.';
  return 'During this live voice call, ALL tools are disabled by the user. Answer from the conversation only.';
}

/** Choose the tools.restrict allow list from tools actually registered. */
export function visibleToolAllowList(isRegistered, { includeRead = true, includeSearch = true } = {}) {
  const names = [];
  if (includeRead) names.push(...READ_TOOL_NAMES);
  if (includeSearch) names.push(...SEARCH_TOOL_NAMES);
  return names.filter(name => { try { return !!isRegistered(name); } catch { return false; } });
}

/** Search-only registration probe; file reading readiness is tracked separately. */
export function visibleSearchAllowList(isRegistered) {
  return SEARCH_TOOL_NAMES.filter(name => { try { return !!isRegistered(name); } catch { return false; } });
}
