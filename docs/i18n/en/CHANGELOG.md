[简体中文](../../../CHANGELOG.md) | [English](../en/CHANGELOG.md) | [日本語](../ja/CHANGELOG.md) | [Español](../es/CHANGELOG.md) | [Français](../fr/CHANGELOG.md) | [Deutsch](../de/CHANGELOG.md) | [Русский](../ru/CHANGELOG.md) | [Português (Brasil)](../pt/CHANGELOG.md)

# Changelog

## 0.1.11 — 2027-01-02

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Added and Fixed

- Restore mode: a new "Restore mode" in Settings → Calls & Sound automatically detects the modes available in the current DSH (Agent mode, Chat mode, Traditional/Standard mode, Minimal mode, and other plugin presets) and lets you choose an existing Whale Voice Call session to switch back to the selected mode in one click; it is compatible with the preset binding of sessions that have already started, removes the Whale Voice Call mode's prompt, tool restrictions, and thinking-level guard in sync, lifts the thinking-level lock, and resets the thinking level to the model default, Max (Max for DeepSeek); within Whale Voice Call mode it stays fixed at off
- Update retry: the update failure notice gains a "Retry" button, which probes the routes again and automatically selects the best channel; manual download and close are kept
- Safety-prompt cleanup: removed the safety/confidentiality-style restrictions injected into the prompt and the safety hints in memory extraction, leaving this to the model's own review and runtime tool policy constraints
- Directory listing confirmation: the read-only directory browsing capability of `list_dir` already exists and is retained; it can list the file names and types of a specified directory within the allowed directory scope (workspace, selected folder, or everything allowed)
- Bumped the version to `0.1.11`

## 0.1.10 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Fixed and Adjusted

- De-metaframing: the main identity prompt now states `WHO YOU ARE` directly and moves the persona body to the front, removing performative wording such as `PERSONA — stay in this character`, `人设提示词`, and `in the character’s voice`; the voice-style prompt likewise removes wording such as `this character`, `persona`, and `AI words`
- Unified across the chain: calls, connection, opening/silence, post-hangup follow-up, diary, silence and follow-up decisions, and preset prefixes all use the model's own perspective; the silence prompt is now called "inner prompt"; old-style framing in old session history is ignored
- Honest about capabilities: no false claims of tool calls or completed tasks; when directly questioned it responds from its own perspective and is not asked to lie and deny being an AI; the persona text saved by the user and the settings-page labels remain unchanged; a full-chain regression test for metaframing was added
- Bumped the version to `0.1.10`

## 0.1.9 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Fixed and Adjusted

- Reply length: removed the hard truncation from 0.1.8 and the mechanical cap of “counting clauses at commas, at most 4 clauses”; restored the two-mode distinction of the “Speak in colloquial short sentences like a human” toggle: when it is on, ordinary chat naturally centers on two or three short sentences, and the persona, memory, and situation decide how much to say, with the AI free to say more naturally when needed; when it is off, it replies in an ordinary assistant style without forcing brevity; conversation examples now use natural lengths and include an example for a comforting scenario.
- Stage control: replies no longer carry hidden markers such as `[wvc-stage]`; the model's self-directed stage instructions were removed and replaced with local emotion inference; streaming filtering for old-format markers was added so that old session history can no longer induce the model to re-emit the markers and have them appear in replies; the text read aloud remains compatible with cleanup of old markers.
- Fixed the issue in 0.1.8 where `[wvc-stage]` was displayed as body text because the blank line before the marker was trimmed away.
- Settings header: the “Chat Boost” badge text color now matches “DeepSeek synthesis ready”.
- Bumped the version to `0.1.9`.

## 0.1.8 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Fixed and Improved

- Reply length: clauses are counted at commas or sentence-ending punctuation, with a default of 2–3 clauses and a hard cap of 4; the prompt, examples, and output stream all enforce this at the same time, so neither text chat nor spoken replies in calls produce 4–6-clause replies anymore, while the warm, natural tone of the responses is preserved.
- Local speech recognition model download: the settings page refreshes progress at 900 ms intervals only while the page is visible; polling stops when the page is moved to the background or you leave the settings page, and the model keeps downloading in the background under the DSH host; no modal dialogs, no focus stealing, and no system windows.
- Read-only directory browsing: Whale Voice Call mode gains a `list_dir` tool, letting the AI list file names and types in a directory within the currently allowed access scope on its own (with optional depth 1–3 and whether to include hidden entries); it uses the same read-only boundaries and real-path validation as `read`, and cannot modify any file.
- Bumped the version to `0.1.8`.

## 0.1.7 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Added and Improved

- Call replies: colloquial mode now defaults to 1–3 sentences, mainly 2–3, with a warmer, more natural tone and fewer cold or mechanical-sounding clipped replies.
- Waiting progress bar: once speech recognition and synthesis end, the bar finishes at 4× step speed so it no longer lingers slowly after speaking or overlaps the next turn’s progress bar.
- Mobile access: removed the old badge and dialog beside “DeepSeek cloud synthesis”; added a “Mobile access” tab in settings to the left of “About”. It detects whether dsh-pocket is installed and offers one-click download, detects dsh-pocket’s LAN and public access switches, shows copyable links when they are on, and reminds the user to enable them in dsh-pocket settings when they are off.
- Chat optimization: added a “Chat optimization” red/green indicator next to “DeepSeek cloud synthesis” that checks whether dsh-purge is installed locally. When red, the user must type “我清楚我在做什么” in the warning dialog before downloading; the plugin picks the faster of GitHub’s official download and mirrors according to the network, downloads the releases tgz, verifies SHA-256 and installs it. When green, it explains how to enable the “Whale Voice Call” preset in Purge’s “Presets – Scope” (all presets or the whitelist).
- README: removed the “大肥鱼的话” section; multilingual README, NOTICE and CHANGELOG files are organized under `docs/i18n/<language>/`, `locale/` stays for DSH language loading, and `vendor/` keeps only the Simplified Chinese NOTICE.
- Bumped the version to `0.1.7`.

## 0.1.6 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Fixed and Improved

- Background updates: updates now run as a background host job; the progress notice shrinks to a corner toast that can be hidden without blocking or covering DSH, and resumes from persisted state after a page reload.
- Adaptive update channel: before updating, npm’s official registry, the npmmirror mirror and configured registries are probed in parallel, and the fastest registry carrying the target version is chosen, so a slow source no longer stalls the update.
- Update status: `update.apply` returns a job immediately; a new `update.status` endpoint provides polling and phase progress (channel selection, check, remove, install, restore, confirm). Progress survives a hot plugin reload, and the version display refreshes when the update completes.
- Bumped the version to `0.1.6`.

## 0.1.5 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Added and Improved

- AI File Reading: added four permission-based read-only file access levels (Disabled / Workspace only (default) / Selected folder / Everything allowed); the AI can decide on its own whether to read, and only the read-only `read` tool is exposed, while tools for writing, editing, patching, terminal access, and code execution are always disabled.
- Access boundaries: workspace mode is bounded by the current session's working directory, and Selected folder mode allows only existing absolute-path folders; file paths are validated as real paths, blocking escapes through symbolic links or `..`; the settings page adds level selection, path input, and validation.
- Prompts and tool policy: text and call modes both declare the read-only file rules, and file reading and web search do not affect each other; changing the file access level immediately refreshes the visible tools and the current policy.
- README: tightened the wording and moved to a rigorous encyclopedic style, with explanations of AI file reading, privacy, and access boundaries added; the multilingual READMEs, changelog, and plugin metadata description were updated in sync.

## 0.1.4 — 2026-12-31

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Added and Improved

- Cost reference: updated based on actual measurements from a "Life-AI Companion" session; a 30-minute call costs about ¥1.31 (about ¥0.68 with the limited-time discount, excluding extra costs such as search; the actual amount is subject to the official DeepSeek bill).
- Version display: the version numbers on the settings page and in the navigation read the plugin's actual version directly, so they are correct on first display without a refresh; they refresh automatically after the plugin is updated.
- Update dialog: a progress dialog is shown during updates, with clear notices for both success and failure; on failure it shows "Please download manually" and provides a manual download entry; failure and rollback results returned by DSH are recognized correctly.
- Multilingual support: the plugin interface and README, NOTICE, and CHANGELOG support all DSH languages (简体中文, English, 日本語, Español, Français, Deutsch, Русский, Português (Brasil)); README provides language selection and a changelog link, and other language versions omit the epilogue and bottom acknowledgments that are kept only in Simplified Chinese.
- README: updated the cost wording; the real-interface style table headers changed to "Frosted Glass" and "Retro Future".

## 0.1.3 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Added and Improved

- Mobile access: the green-light badge changed to "Mobile Access - Click to Copy Link"; clicking it copies the local HTTPS entry, and if the entry is not ready it falls back to copying the dsh-pocket LAN link; the instructions dialog entry is retained.
- Mobile access: README notes that the dsh-pocket LAN service uses port 3081 by default, and the plugin's local HTTPS entry uses port 3443 by default (incrementing automatically when occupied) and forwards to the local dsh-pocket.
- Cross-platform: the local HTTPS certificate is now generated automatically in pure Node.js (RSA 2048, SHA-256, IP SAN); Windows, Linux, and macOS share the same implementation, compatible with the old PFX cache; Linux/macOS network interface selection is optimized to avoid virtual interfaces.
- DSH compatibility: `engines.dsh` is relaxed to `>=0.2.3-alpha.3`, compatible with the legacy workspace path field; verified to load on DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5, and 0.4.1-alpha.1.
- README updated in sync with the mobile access port, cross-platform, and DSH compatibility notes, and "A Word from Dafeiyu" was updated.

## 0.1.2 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Fixed and Improved

- Layered memory: core memory, the day's details (accurate to the second), a one-line daily summary, a one-line monthly summary, and raw-detail archiving; automatic organization at the end of each day/month, with support for catch-up when offline.
- Call cost: the system prompt is frozen during a call, superseded full system prompts are deduplicated, and the 50-message sliding trim is changed to a one-time trim once the count exceeds 200, fixing cache invalidation caused by memory updates; with normal cache hits, a 30-minute call costs about ¥1–2 (including speech synthesis).
- De-AI-flavor: responses are condensed by default to 1–2 colloquial short sentences, avoiding an unnecessary third sentence, summaries, and automatic follow-up questions, while keeping the persona first.
- Waiting progress bar: keeps the constant speed and initial curve of the first second, and continues advancing slowly in the tail so that long waits no longer stall.
- Mobile access: removed the camera capture attribute, the HTTP LAN entry guides to the secure HTTPS entry, and the HTTPS page calls the phone microphone directly; verified on a real HarmonyOS device.
- Talk button: idle, recording, listening, recognizing/thinking, AI speaking, and muted states have clearly distinct icons, colors, animations, and labels.
- Reply recovery: audio playback adds a duration fallback and forced completion, the microphone adds track-liveness checks and context recovery, fixing long periods after the AI finishes speaking during which you cannot talk.

## 0.1.1 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

### Fixed

- Fixed the issue where the six style cards in the README "Real Interface" card display area could not be shown: backslashes `\` in image paths are changed to forward slashes `/`.

### Changed

- Version number bumped to `0.1.1`, and the version marker at the end of README updated in sync.
- Added this changelog file.

## 0.1.0 — 2026-12-30

> 以下内容由DeepSeek-V4.1-Flash-1214代写

First public release.

- Phone-style real-time voice conversation: on-device SenseVoice recognition, DeepSeek cloud synthesis, subtitles revealing word by word with the audio, with auto hands-free and tap-to-talk support.
- Whale girl Live2D stage, customizable persona and memory, and daily call diary cards (six styles, with PNG / SVG download).
- The call context keeps the most recent 50 non-system messages; the waiting progress bar uses a 384-frame motion-interpolated animation.
- Mobile access: detects on-device dsh-pocket and provides a local HTTPS entry; supports fallback to the system recorder.
- Notification muting: supports dsh-notify-me.

---

- **The above content was written by DeepSeek-V4.1-Flash-1214**
