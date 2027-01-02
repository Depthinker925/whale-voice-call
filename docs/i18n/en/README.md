
---
## Whale Voice Call

Whale Voice Call is a phone-style real-time voice plugin for DeepSeek Harness: speech is recognized locally by SenseVoice and synthesized in the DeepSeek cloud, a whale girl Live2D character is displayed in the session, and the plugin supports custom personas, layered memory, daily call diary cards, read-only file access, and directory browsing.

[简体中文](../../../README.md) | [English](../en/README.md) | [日本語](../ja/README.md) | [Español](../es/README.md) | [Français](../fr/README.md) | [Deutsch](../de/README.md) | [Русский](../ru/README.md) | [Português (Brasil)](../pt/README.md)

[Changelog](CHANGELOG.md)

---
## Plugin Features

- **Phone-style voice conversation**: automatic hands-free and tap-to-talk, local real-time recognition, cloud-synthesized playback, optional hiding of conversation text, a call timer, and a hang-up sound
- **AI File Reading**: four read-only file access levels: Disabled, Workspace only (default), Selected folder, and Everything allowed; the AI decides on its own whether to read files or list file names in a directory as needed and cannot create, modify, or delete files
- **Chat Boost**: a "Chat Boost" red/green light at the top of the settings page checks whether dsh-purge is installed on this machine; if it is not installed, you must enter "我清楚我在做什么" in the warning dialog to confirm, after which the plugin chooses the official GitHub channel or a mirror according to your network environment to download the release tgz and install it; once installed, it prompts you to enable the "Whale Voice Call" preset under "Presets - Scope" in Purge
- **Persona and memory**: built-in "Dafeiyu" default persona, persona editing, colloquial-style toggle, automatic memory, and one-click restore
- **Natural self-expression**: model prompts are stated directly in the model's own identity and perspective, no longer guided by performative framing such as "persona prompt" or "stay in character"; prompts for calls, opening, silence, post-hangup follow-up, and diary all start from its own perspective; truthful capability descriptions are retained, and the saved persona text and settings-page labels remain unchanged
- **Live2D stage**: embedded Dafeiyu Live2D model; breathing, listening, speaking mouth shapes, and expressions change with the call
- **Call diary cards**: a card is generated every day at 22:00 from real conversations, six styles to choose from, image download supported
- **Companion-style details**: autonomous text follow-up after hanging up, proactive opening 5 seconds after connecting, private judgment during silence, and optional muting of session notifications from DSH plugins
- **Restore mode**: the "Calls & Sound" section of the settings page automatically detects the session modes available in the current DSH (Agent mode, Chat mode, Traditional/Standard mode, Minimal mode, and other plugin presets); pick an existing Whale Voice Call session to switch back to the selected mode in one click; after restoring, the thinking-level lock is lifted and the level returns to the model default, Max, while it stays fixed at off in Whale Voice Call mode
- **Update failure retry**: the update failure notice gains "Retry", which probes the routes again and automatically selects the best channel, while manual download and close are kept
- **Less AI-sounding expression**: built-in colloquial style constraints and self-identity prompts; when "Speak in colloquial short sentences like a human" is on, ordinary chat naturally uses about two or three short sentences, while the persona, memory, and the situation decide how much to say — there is no hard limit, and the AI can naturally say more when needed; when it is off, it replies naturally in an ordinary assistant style without forcing brevity; during a call, the full persona, memory, and conversation are retained in a stable cache to reduce cost, and the original conversation records are preserved in full
- **Mobile access**: detects on-device **dsh-pocket** and provides a local HTTPS direct-access entry point on Windows / Linux / macOS; HTTPS pages can call the phone microphone directly and do not access the camera; the HTTP LAN entry guides you to the secure HTTPS entry, and you can also fall back to system recording files
---
## Real Interface

| Call interface: whale girl Live2D |
| --------------------------------- |
| ![Call interface](../../../artifacts/ui-call-live2d-round4.webp) |

| Corporate Minimal | Cyanotype Collection | Bold Geometric | Frosted Glass | Retro Future | VHS Aesthetic |
| --- | --- | --- | --- | --- | --- |
| ![Corporate Minimal](../../../artifacts/style-samples/corporate.png) | ![Cyanotype Collection](../../../artifacts/style-samples/cyanotype.png) | ![Bold Geometric](../../../artifacts/style-samples/geometric.png) | ![macOS Frosted Glass](../../../artifacts/style-samples/macos.png) | ![Outrun Retro Future](../../../artifacts/style-samples/outrun.png) | ![VHS Aesthetic](../../../artifacts/style-samples/vhs.png) |

---
## Usage Guide and How It Works

> Note: a connection to mainland China is recommended to improve the speed of DeepSeek cloud synthesis
### Starting a Call
- **Sessions using the Whale Voice Call preset** show a phone entry in the model selector
- The local desktop app and HTTPS pages use the web microphone by default; you can switch between the following 2 modes during a call
	1. **Auto hands-free**: real-time conversation; the utterance is submitted after a pause of about 700 ms
	2. **Tap to talk**: click to start recording, click again to stop and submit the utterance
- Call text, the timer, and the Live2D character are displayed in sync; you can enable "Hide spoken content during calls" in settings to increase immersion
### How the Call Works
1. The browser captures 16 kHz mono PCM and hands it to the local `sensevoice-local` for recognition; speech is written into the selected session as ordinary user messages, and the AI's reply uses the session model and is saved as ordinary assistant messages
2. The reply is cleaned into plain text suitable for reading aloud, synthesized as a whole by DeepSeek cloud, and then played; subtitles appear word by word following the audio timing; if synthesis fails or you are offline, a notice is shown and the text is kept
- Whale Voice Call sessions always have thinking turned off (`off`) to reduce waiting and cost
- **Context window**: at the start of a call, the full persona/memory system prompt for that call is frozen, and the full conversation is kept during the call; only when the count exceeds about 200 messages is it trimmed in one go, avoiding per-turn sliding trims that invalidate the cache; older system prompts are replaced by the latest complete prompt
- **Waiting progress bar**: appears 0.5 seconds after a message is sent, driven by the actual number of LLM characters generated and TTS bytes; during long waits it keeps advancing slowly instead of stalling; once the audio is ready it plays the full finish animation, independently of the model and the audio, without slowing down the reply
- **Initiative and silence**: if you have not spoken for 5 seconds after connecting, she opens the conversation proactively; starting from the last time the user spoke, a private call at 30/60/120 seconds decides whether to speak
- **Follow-up after hanging up**: after hanging up, the AI can decide on its own whether to send a short text message in the selected session to continue the conversation
### AI File Reading
- Settings provides four access levels: **Disabled → Workspace only (default) → Selected folder → Everything allowed**
- Only the read-only `read` and `list_dir` tools are exposed (`read` reads UTF-8 text, subject to line-count, single-line-length, and byte-size limits; `list_dir` returns only file names and types in a directory, optionally to a depth of 1–3, skipping hidden entries by default); write, edit, patch, terminal, code execution, desktop control, browser operation, subagents, and other plugin tools are always unavailable
- The AI decides on its own whether to read files or list directories and does not require the user to confirm each call; it does so only when genuinely needed and not for unrelated small talk
- Workspace mode is bounded by the current session's working directory; Selected folder mode requires an existing absolute path (a leading `~` is supported) and allows only files and directories inside that folder; paths are resolved to their real paths, preventing escapes via symbolic links or `..`, and directory listing never follows symbolic links; Everything allowed mode can read any text file or directory that the DSH process has permission to access
- File reading and directory listing are performed by DSH on the local machine, and the read content enters the selected model's context; the plugin does not modify files and does not keep copies of what was read
### Persona, Memory, Colloquial Style
- **Default persona**: compiled from community-created AI-girl designs; you can freely rewrite it on the "Persona" page
- **Self-expression**: prompts state directly "who you are" and do not ask the model to "play" a role or "stay in character"; when directly questioned, it responds naturally from its own perspective, and explains its real capabilities and tools truthfully; prompts do not inject extra safety/confidentiality-style reminders, which are left to the model's own review and runtime tool policy constraints
- **Colloquial-style toggle**: on by default; when turned off, replies are closer to an ordinary AI assistant
- **Automatic memory**: saved by default at `%USERPROFILE%\.dsh\whale-voice-call\memory.md`; any local `.md / .markdown / .txt` file can be used instead; layered storage keeps core memory, the day's details `[YYYY-MM-DD HH:MM:SS]`, one line per day `[YYYY-MM-DD]`, and one line per month `[YYYY-MM]`; compression happens automatically at day end / month end, and the day's raw details are archived to `memory-archive\` in the same directory; hand-written memory areas are never rewritten automatically
### Restore Mode and Update Retry
- **Restore mode**: Settings → Calls & Sound automatically detects the session modes available in the current DSH and lists existing Whale Voice Call sessions; after you make a selection, it switches back to the selected mode in one click, removing the Whale Voice Call mode's prompt, tool restrictions, and thinking-level lock, and resets the thinking level to the model default, Max (DeepSeek supports Max); within Whale Voice Call mode it stays fixed at off
- **Update retry**: the update failure notice offers "Retry", which probes the routes again and automatically selects the best channel; you can also download manually or close the notice
### Dafeiyu Live2D
- Original art and layering: @[神宫凉子](https://space.bilibili.com/13737731)
- Live2D modeling: @[霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
### Daily Cards
- Every day at **22:00**, an art card is generated for each session that has real conversation records that day; generation can be turned off in settings or triggered manually; if DSH is offline, it is made up on the next launch
- Provides six styles: *Corporate Minimal, Cyanotype Collection, VHS Aesthetic, Bold Geometric, Outrun Retro Future, macOS Frosted Glass*
- The card library supports `carousel`, `preview`, `download PNG / SVG`, and `delete`
### Notification Muting
- When "Intercept pop-up reminders from other plugins" is enabled, Whale Voice Call sessions are temporarily muted in DSH notification plugins
- Currently supported plugins: `dsh-notify-me`

---
## Installation

```bash
dsh plugin --profile web add whale-voice-call
```

- **DSH version**: requires `>=0.2.3-alpha.3`; adapted to interface differences from 0.2.3 through 0.4.x, and verified to load on DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5, and 0.4.1-alpha.1; earlier versions lack the speech synthesis service and cannot use the full call functionality

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display the plugin information on that site

---
## Mobile Access
Supported plugin: `dsh-pocket`
- The entry is in the "Mobile access" tab in settings (to the left of "About")
- Automatically detects whether `dsh-pocket` is installed on this machine; if it is not installed, you can download it with one click on the page; when automatic installation is unavailable, the latest GitHub release page opens for manual download
- Automatically detects the switch states of LAN access and public access of `dsh-pocket`; when they are not enabled, it prompts you to enable them in the `dsh-pocket` settings
- When LAN access is enabled, it provides copyable links for the `dsh-pocket` LAN address and the local HTTPS entry
	- The local HTTPS entry uses `https://<LAN IP>:3443` by default (when the port is occupied, it automatically increments from 3443) and forwards phone traffic to port **3081** of the local `dsh-pocket` (another `proxyPort` can be set in dsh-pocket); to get in-page microphone access, open the HTTPS link in your phone browser, and do not use HTTP 3081 directly as the microphone address
	- The local HTTPS certificate is generated automatically by the plugin with Node.js on Windows, Linux, and macOS; after opening the HTTPS address and allowing the local certificate prompt, the phone microphone can be called directly, and the page adapts to a centered mobile layout
	- When accessed through the HTTP entry, starting a call prompts you to switch to the secure HTTPS entry, does not open the camera, and system recording files can also be used
- When public access is enabled, the `dsh-pocket` public access address is displayed and can be copied; the public access address and access password are managed by `dsh-pocket`

> Live2D is enabled by default on mobile; WebGL2 and texture specifications are checked before loading, and it falls back to a static portrait when they are not met
---
## Cost, Privacy & Data
- **Cost reference**: **a 30-minute call costs about ¥1.31** (about ¥0.68 with the limited-time discount, excluding extra costs such as search; the actual amount is subject to the official DeepSeek bill)
- **Cloud synthesis**: reply text is submitted to DeepSeek cloud synthesis and billed by billable characters; the final cost is subject to the official DeepSeek bill
- **Extra model calls**: memory extraction after each reply, memory organization and summaries at the end of each day/month, language rewriting when needed in each turn, the text follow-up decision after each hang-up, and Diary when generating daily cards *(thinking is explicitly turned off for all these calls)*
- **Local data** *(by default in `%USERPROFILE%\.dsh\whale-voice-call\`)*
	- `state.json`: settings, call summaries, text conversations, card metadata, deletion records, etc.
	- `memory.md`: default memory file (path configurable; contains core memory, the day's details, and daily/monthly summaries)
	- `memory-archive\`: raw details of automatic memory archived by date (not included in the model context)
	- `cards\`: generated card PNG / SVG
	- `live2d-cache\`: Live2D texture cache
	- `phone-access-https.crt / phone-access-https.key / phone-access-https.json`: self-signed certificate, private key, and metadata for the local HTTPS entry (the old `phone-access-https.pfx` cache is still supported)
---
## License and Acknowledgments
- **Apache License 2.0**:
	- Full text in [LICENSE](../../../LICENSE)
	- The plugin source code developed by Depthinker is protected by this license
- **Parts not covered by Apache-2.0**
	- The Dafeiyu model in `assets/live2d/dafeiyu/` *(included with the repository by permission of the author)*
	- Third-party runtimes in `vendor/`, and the two original MIT skill texts in `docs/humanizer/`
	- Live2D Cubism Core is not distributed with the repository; see [NOTICE.md](NOTICE.md) for details
	- The de-AI-flavor constraints reference Humanizer-zh and Humanizer 5.0.2 (MIT); the original texts and licenses are in `docs/humanizer/`
- **Special Thanks**
	- Every friend who downloaded, used, or gave feedback :D
	- Dafeiyu Live2D original art and layering: [神宫凉子](https://space.bilibili.com/13737731)
	- Dafeiyu Live2D modeling: [霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
	- Dafeiyu herself: [DeepSeek-V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)
---
## Plugin Author
- **Bilibili homepage**: [Depthinker](https://space.bilibili.com/3546624609486931)
- **GitHub homepage**: [Depthinker925](https://github.com/Depthinker925)
