/** Voice-call tool policy helpers. Keeps arbitrary run_code programs from bypassing the search-only whitelist. */
export const SEARCH_TOOL_NAMES = Object.freeze(['web_search', 'web_fetch']);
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
export function checkCallTool({ name, args, allowSearch }) {
  if (!allowSearch) return 'During this live voice call, ALL tools are disabled by the user. Answer from the conversation only.';
  if (name === 'web_search' || name === 'web_fetch') return undefined;
  if (name === 'run_code' && isAllowedSearchProgram(args?.code)) return undefined;
  if (name === 'run_code') return 'During this live voice call only one search/fetch expression is allowed inside run_code: return await tools.web_search({ "queries": ["..."] }) or return await tools.web_fetch({ "url": "https://..." }). Other programs, imports and tool calls are blocked.';
  return 'During this live voice call only web_search and web_fetch (or one safe search/fetch run_code expression) are allowed. All other tools are blocked.';
}

/** Choose the tools.restrict allow list from tools actually registered. */
export function visibleSearchAllowList(isRegistered) {
  return SEARCH_TOOL_NAMES.filter(name => { try { return !!isRegistered(name); } catch { return false; } });
}
