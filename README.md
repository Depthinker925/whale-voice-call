
---
## Whale Voice Call · 鲸语来电

鲸语来电(Whale Voice Call)是面向 DeepSeek Harness 的电话式实时语音插件, 使用本机 SenseVoice 识别语音, 由 DeepSeek 云端合成语音, 在会话中显示鲸鱼娘 Live2D 角色, 并支持自定义人设, 分层记忆, 每日通话日记卡片与只读文件访问

[简体中文](README.md) | [English](docs/i18n/en/README.md) | [日本語](docs/i18n/ja/README.md) | [Español](docs/i18n/es/README.md) | [Français](docs/i18n/fr/README.md) | [Deutsch](docs/i18n/de/README.md) | [Русский](docs/i18n/ru/README.md) | [Português (Brasil)](docs/i18n/pt/README.md)

[更新日志](CHANGELOG.md)

---
## 插件功能

- **电话式语音对话**：支持自动免提与点按说话, 本地实时识别, 云端合成播放, 可隐藏对话文字, 显示通话计时并提供挂断音
- **AI 文件读取**：支持禁止, 仅工作区(默认), 指定文件夹与完全允许四档只读文件访问; AI 按需自主决定是否读取, 不能创建, 修改或删除文件
- **聊天优化**：设置页顶部提供「聊天优化」红绿灯, 检测本机是否安装 dsh-purge; 未安装时需在警告弹窗中输入"我清楚我在做什么"确认后, 由插件按网络环境选择 GitHub 官方或镜像渠道下载 releases 的 tgz 并安装; 安装后提示在 Purge 的「预设-生效范围」中启用「鲸语来电」预设
- **人设与记忆**：内置「大肥鱼」默认人设, 支持编辑人设, 口语化开关, 自动记忆与一键恢复
- **Live2D 舞台**：内嵌大肥鱼 Live2D 模型, 呼吸, 倾听, 说话口型与表情随通话状态变化
- **通话日记卡片**：每日 22:00 依据真实对话生成卡片, 提供六种风格, 支持下载图片
- **陪伴式细节**：挂断后的自主文字延续, 接通 5 秒后的主动开场, 沉默时的私有判断, 以及可选的 DSH 会话通知静音
- **去 AI 味表述**：内置口语化风格约束与人设提示, 默认以 1–3 句口语短句回应, 以 2–3 句为主; 通话中保留完整人设, 记忆与对话以稳定缓存, 降低费用, 原始对话记录完整保存
- **手机访问**：检测本机 dsh-pocket, 在 Windows / Linux / macOS 提供本地 HTTPS 直连入口; HTTPS 页面可直接调用手机麦克风, 不调用摄像头; HTTP 局域网入口会引导至 HTTPS 安全入口, 也可回退到系统录音文件
---
## 真实界面

| 通话界面：鲸鱼娘 Live2D                               |
| --------------------------------------------- |
| ![通话界面](artifacts/ui-call-live2d-round4.webp) |

| 企业简洁风                                      | 蓝晒图鉴    |   几何大胆风  | 毛玻璃 | 复古未来 | VHS美学 |
| ------------------------------------------ | --- | --- | --- | --- | ---|
| ![企业简洁风](artifacts/style-samples/corporate.png) | ![蓝晒图鉴](artifacts/style-samples/cyanotype.png)    |  ![几何大胆](artifacts/style-samples/geometric.png)   | ![macOS毛玻璃](artifacts/style-samples/macos.png) | ![Outrun复古未来](artifacts/style-samples/outrun.png) | ![VHS美学](artifacts/style-samples/vhs.png) |

---
## 使用指南与机制说明

> 使用 DeepSeek 云端合成时, 建议连接中国大陆网络以提高速度
### 开启通话
- **使用鲸语来电预设的会话**在模型选择处会出现电话入口
- 电脑本机与 HTTPS 页面默认使用网页麦克风, 可在通话中切换以下 2 种模式
	1. **自动免提**：实时对话, 停顿约 700 ms 后提交对话
	2. **点按说话**：点击开始录音, 再点一次结束并提交对话
- 通话文字, 计时与 Live2D 角色会同步显示; 可在设置中开启「通话中隐藏说话内容」以增加沉浸感
### 通话机制
1. 浏览器采集 16 kHz 单声道 PCM, 交由本机 `sensevoice-local` 识别; 语音以普通用户消息写入所选会话, AI 的回答沿用会话模型并保存为普通助手消息
2. 回答会清理成适合朗读的纯文本, 由 DeepSeek 云端整段合成后播放; 字幕跟随音频时间逐字显现, 合成失败或离线时会给出提示并保留文字
- 鲸语来电会话固定关闭思考(`off`), 以减少等待和费用
- **上下文窗口**：通话开始时固定当次完整人设与记忆 system 提示词, 通话中保留完整对话; 超过约 200 条消息时一次性裁剪, 避免逐轮滑动裁剪导致缓存失效; 旧系统提示词由最新完整提示词取代
- **等待进度条**：发送消息后 0.5 秒出现, 由真实生成的 LLM 字符数与 TTS 字节数驱动; 长时间等待时保持慢速推进而不停住; 音频就绪后播放完整收尾动画, 且独立于模型与音频, 不会拖慢回复
- **主动与沉默**：接通 5 秒未开口时会主动开场; 自最后一次用户开口起, 在 30/60/120 秒判断是否开口的私有调用
- **挂断后延续**：挂断后 AI 可自主判断是否在所选会话里发一条简短文字以延续会话
### AI 文件读取
- 设置提供四档访问范围：**禁止 → 工作区(默认) → 指定文件夹 → 完全允许**
- 仅开放只读的 `read` 工具(UTF-8 文本, 受行数, 单行长度与字节上限约束); 写入, 编辑, 补丁, 终端, 代码执行, 桌面控制, 浏览器操作, 子代理与其他插件工具始终不可用
- AI 自主决定是否读取文件, 无需用户逐次确认; 仅在确有需要时读取, 不用于无关闲聊
- 工作区模式以当前会话工作目录为边界; 指定文件夹模式要求填写已存在的绝对路径(支持 `~` 开头), 仅允许该文件夹内的文件; 文件路径按真实路径解析, 可防止符号链接或 `..` 越界; 完全允许模式可读取 DSH 进程有权访问的任意文本文件
- 文件读取由本机 DSH 执行, 内容进入所选模型上下文; 插件不会修改文件, 也不会保存读取副本
### 人设, 记忆, 口语化
- **默认人设**：由社区二创 AI 娘形象整理而来; 可在「人设」页自由改写
- **口语化开关**：默认开启; 关闭后更接近普通 AI 助手表达
- **自动记忆**：默认保存在 `%USERPROFILE%\.dsh\whale-voice-call\memory.md`, 可改用任意本机 `.md / .markdown / .txt` 文件; 分层保存核心记忆, 当日明细 `[YYYY-MM-DD HH:MM:SS]`, 每日一句 `[YYYY-MM-DD]` 与每月一句 `[YYYY-MM]`; 日终与月末自动压缩, 当日原始明细归档到同目录 `memory-archive\`; 手写记忆区不会被自动改写
### 大肥鱼 Live2D
- 原画及拆分 @[神宫凉子](https://space.bilibili.com/13737731)
- Live2D 建模 @[霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
### 每日卡片
- 每天 **22:00** 为当日有真实对话记录的会话生成一张艺术卡片, 可在设置中关闭生成或手动生成; 若 DSH 不在线, 则会在下次启动时补做
- 提供六种风格：*企业简洁风, 蓝晒图鉴, VHS 美学, 几何大胆, Outrun 复古未来, macOS 毛玻璃*
- 卡片库支持`轮播`, `预览`, `下载 PNG / SVG` 与`删除`
### 通知静音
- 开启「拦截其它插件的弹窗提醒」后, 鲸语来电会话会在 DSH 提醒插件中临时静音
- 当前支持插件：`dsh-notify-me`

---
## 安装

```bash
dsh plugin --profile web add whale-voice-call
```

- **DSH 版本**：要求 `>=0.2.3-alpha.3`; 已适配 0.2.3 至 0.4.x 的接口差异, 并在 DSH 0.2.3-alpha.3, 0.2.3-alpha.4, 0.3.0-rc.5 与 0.4.1-alpha.1 上实测加载; 更早版本缺少语音合成服务, 无法使用完整通话功能

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库, 并在该站展示插件信息

---
## 手机访问
支持插件：`dsh-pocket`
- 入口位于设置中的「手机访问」页签(在「关于」左侧)
- 自动检测本机是否安装 `dsh-pocket`; 未安装时可在页面中一键下载; 自动安装不可用时将打开 GitHub 最新发布页供手动下载
- 自动检测 `dsh-pocket` 的局域网访问与公网访问开关状态; 未开启时提示前往 `dsh-pocket` 设置中开启
- 局域网访问开启时, 提供 `dsh-pocket` 局域网地址与本地 HTTPS 入口的可复制链接
	- 本地 HTTPS 入口默认使用 `https://<局域网IP>:3443`(端口被占用时从 3443 起自动顺延), 将手机流量转发给本机 `dsh-pocket` 的 **3081** 端口(可在 dsh-pocket 中改用其它 `proxyPort`); 手机浏览器请打开 HTTPS 链接以获得网页开麦能力, 不要直接把 HTTP 3081 当作开麦地址
	- 本地 HTTPS 证书由插件在 Windows, Linux 与 macOS 上使用 Node.js 自动生成; 打开该 HTTPS 地址并允许本地证书提示后, 即可直接调用手机麦克风, 页面适配手机居中布局
	- 通过 HTTP 入口访问时, 打开通话会提示改用 HTTPS 安全入口, 不会打开摄像头, 也可改用系统录音文件
- 公网访问开启时, 显示并允许复制 `dsh-pocket` 的公网访问地址; 公网地址与访问密码由 `dsh-pocket` 管理

> 手机端 Live2D 默认开启, 加载前会检测 WebGL2 与纹理规格; 不满足时回退静态立绘
---
## 费用, 隐私与数据
- **费用参考**：**30 分钟通话约 1.31 元** (限时折扣约 0.68 元, 不含搜索等额外费用, 实际以 DeepSeek 官方账单为准)
- **云端合成**：回答文字会提交给 DeepSeek 云端合成, 按计费字符计费; 最终费用以 DeepSeek 官方账单为准
- **额外模型调用**：每轮回答后的记忆提取, 每天/每月结束时的记忆整理与摘要, 每轮必要时的语言重写, 每次挂断后的文字延续判断, 每天出卡时的 Diary *(调用时均显式关闭思考)*
- **本机数据** *(默认在 `%USERPROFILE%\.dsh\whale-voice-call\`)*
	- `state.json`：设置, 通话摘要, 文字对话, 卡片元数据, 删除记录等
	- `memory.md`：默认记忆文件(可改路径, 含核心记忆, 当日明细, 每日/月度摘要)
	- `memory-archive\`：按日期归档的自动记忆原始明细(不进入模型上下文)
	- `cards\`：生成的卡片 PNG / SVG
	- `live2d-cache\`：Live2D 纹理缓存
	- `phone-access-https.crt / phone-access-https.key / phone-access-https.json`：本地 HTTPS 入口的自签证书, 私钥与元数据(旧版 `phone-access-https.pfx` 缓存仍兼容)
---
## 许可与致谢
- **Apache License 2.0**：
	- 全文见 [LICENSE](LICENSE)
	- 由 Depthinker 开发的插件源码部分受该协议保护
- **不适用于 Apache-2.0 的部分**
	- `assets/live2d/dafeiyu/` 的大肥鱼模型 *(经作者许可随仓库附带)*
	- `vendor/` 内的第三方运行时, `docs/humanizer/` 中的两份 MIT 技能原文
	- Live2D Cubism Core 不随仓库分发; 详见 [NOTICE.md](NOTICE.md)
	- 去 AI 味约束参考了 Humanizer-zh 与 Humanizer 5.0.2(MIT); 原文与许可见 `docs/humanizer/`
- **特别致谢**
	- 每一位下载使用或反馈建议的朋友 :D
	- 大肥鱼Live2D原画及拆分：[神宫凉子](https://space.bilibili.com/13737731)
	- 大肥鱼Live2D建模：[霓虹猫_NeonNeko](https://space.bilibili.com/3546725618813315)
	- 大肥鱼本鱼：[DeepSeek-V4.1-Flash-1214](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214)
---
## 插件作者
- **B站主页**：[Depthinker](https://space.bilibili.com/3546624609486931)
- **Github主页**：[Depthinker925](https://github.com/Depthinker925)

*感谢你读到这里 祝天天开心 :D*