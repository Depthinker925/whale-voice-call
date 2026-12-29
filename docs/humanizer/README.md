# 去 AI 味技能来源

本插件把以下两个 MIT 许可的技能包提炼为适合日常聊天与电话短回复的约束，写入 `src/voice-style.js` 并随系统提示生效。完整原文与许可证保留在此目录，便于核对来源与后续更新。

| 技能 | 版本/修订 | 作者 | 版权 | 许可 | 原文 |
| --- | --- | --- | --- | --- | --- |
| Humanizer-zh | 2026-09-23 修订 | 歸藏 | Copyright (c) 2026 歸藏 | MIT | [Humanizer-zh-SKILL.md](Humanizer-zh-SKILL.md) |
| Humanizer | 5.0.2 | Siqi Chen | Copyright (c) 2025 Siqi Chen | MIT | [Humanizer-5.0.2-SKILL.md](Humanizer-5.0.2-SKILL.md) |

## 接入方式

- 不把两篇完整技能原文（合计 4 万余字符）塞进每次请求的系统提示；只保留与“口语化短回复、不写报告、不客服腔”直接相关的检查点。
- 完整原文仅作来源与维护参考；运行时规则集中在 `src/voice-style.js`。
- 规则优先级低于角色、人设、记忆和锁定语言；它们是风格检查线索，不是词语黑名单，也不能用来编造事实或抹掉角色口吻。
