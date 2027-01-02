/** Whale Voice Call browser half. Plain JS; React and ReactDOM come from the DSH module table. */
window.__ModuleLoader__.load({
  id: 'whale-voice-call',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } = React;
    const createPortal = ReactDOM.createPortal;
    const LOCALE_NS = 'whale-voice-call';
    const UI_LOCALES = {"zh":{" · 运行中":" · 运行中"," · Core 将在首次加载时获取":" · Core 将在首次加载时获取"," · Core 已缓存":" · Core 已缓存"," · Diary 待补":" · Diary 待补","— 请选择要通话的会话 —":"— 请选择要通话的会话 —","（原会话已不在列表中）":"（原会话已不在列表中）","{calls} · {count} 条消息{diary}":"{calls} · {count} 条消息{diary}","{count} 通电话":"{count} 通电话","{date} 艺术卡片":"{date} 艺术卡片","{style} 样例预览":"{style} 样例预览","「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘":"「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘","阿拉伯语":"阿拉伯语","安装步骤":"安装步骤","安装失败":"安装失败","把默认人设填入编辑框，保存后才生效":"把默认人设填入编辑框，保存后才生效","把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效":"把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效","保存记忆":"保存记忆","保存卡片设置":"保存卡片设置","保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。":"保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。","保存人设":"保存人设","保存通话设置":"保存通话设置","保存中…":"保存中…","本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。":"本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。","本地语音模型":"本地语音模型","本地语音模型部署":"本地语音模型部署","本地语音模型部署进度":"本地语音模型部署进度","本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。":"本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。","本地语音模型已就绪":"本地语音模型已就绪","本地语音识别不可用":"本地语音识别不可用","本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。":"本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。","本机未检测到 dsh-pocket，点击下载最新版":"本机未检测到 dsh-pocket，点击下载最新版","本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}":"本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}","编辑记忆":"编辑记忆","玻璃风铃":"玻璃风铃","玻璃风铃下行散开，清透轻亮。":"玻璃风铃下行散开，清透轻亮。","部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。":"部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。","部署没有开始，请重试。":"部署没有开始，请重试。","部署已取消":"部署已取消","部署已取消，可以重新部署。":"部署已取消，可以重新部署。","仓库内模型文件缺失。":"仓库内模型文件缺失。","操作失败":"操作失败","插件作者：Depthinker":"插件作者：Depthinker","查看 DeepSeek 云端合成未就绪的原因":"查看 DeepSeek 云端合成未就绪的原因","查看手机访问说明":"查看手机访问说明","超时":"超时","撤销最近自动更新":"撤销最近自动更新","纯文字":"纯文字","打开 HTTPS 安全入口":"打开 HTTPS 安全入口","待开始":"待开始","当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。":"当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。","当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。":"当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。","当前版本":"当前版本","当前保存的会话不在最新列表中，请重新选择一个会话后再保存。":"当前保存的会话不在最新列表中，请重新选择一个会话后再保存。","当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。":"当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。","当前环境不能播放音频。":"当前环境不能播放音频。","当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。":"当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。","当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。":"当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。","当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。":"当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。","当前页面不允许使用麦克风。":"当前页面不允许使用麦克风。","当前预览风格：":"当前预览风格：","等待回应":"等待回应","等待回应进度":"等待回应进度","点 Star 支持作者":"点 Star 支持作者","点按说话":"点按说话","点击部署本地 SenseVoice 模型":"点击部署本地 SenseVoice 模型","点击选择会话工作区位置":"点击选择会话工作区位置","点一下说话":"点一下说话","读取部署进度失败":"读取部署进度失败","读取设置失败：{reason}":"读取设置失败：{reason}","读取文件":"读取文件","读取中…":"读取中…","对话会话":"对话会话","风格预览加载失败：{reason}":"风格预览加载失败：{reason}","复制链接":"复制链接","复制失败，请手动复制下面的手机访问链接":"复制失败，请手动复制下面的手机访问链接","感谢下载 :D    ——Depthinker":"感谢下载 :D    ——Depthinker","更新成功":"更新成功","更新没有完成。":"更新没有完成。","更新失败":"更新失败","更新提示":"更新提示","更新中…":"更新中…","工作区：{title}":"工作区：{title}","固定 off":"固定 off","挂断":"挂断","挂断电话":"挂断电话","挂断音":"挂断音","挂断中…":"挂断中…","关闭":"关闭","关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。":"关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。","关闭语音通话":"关闭语音通话","关于":"关于","还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。":"还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。","还没有可用工作区，请先在 DSH 中添加工作区。":"还没有可用工作区，请先在 DSH 中添加工作区。","韩语":"韩语","合成输出的语言":"合成输出的语言","恢复默认":"恢复默认","恢复默认记忆？":"恢复默认记忆？","恢复前请确认":"恢复前请确认","恢复修改":"恢复修改","回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。":"回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。","回应进度收尾":"回应进度收尾","会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。":"会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。","会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。":"会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。","几何大胆":"几何大胆","记得在最下方保存通话设置":"记得在最下方保存通话设置","记忆":"记忆","记忆文件":"记忆文件","记忆文件内容":"记忆文件内容","记忆已保存":"记忆已保存","记忆已恢复默认":"记忆已恢复默认","继续用系统录音":"继续用系统录音","加载本地识别模型":"加载本地识别模型","加载本地识别模型时失败，请重启 DSH 或重新部署。":"加载本地识别模型时失败，请重启 DSH 或重新部署。","检查本地运行环境":"检查本地运行环境","检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。":"检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。","检查麦克风权限后可以再试":"检查麦克风权限后可以再试","角色载入中":"角色载入中","接通中…":"接通中…","今日卡片已生成":"今日卡片已生成","仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me":"仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me","进行中":"进行中","鲸语来电":"鲸语来电","鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。":"鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。","鲸语来电设置":"鲸语来电设置","旧版本可能已经卸载，正在等待新版本或回滚完成。":"旧版本可能已经卸载，正在等待新版本或回滚完成。","局域网模式：点“说话”打开手机录音器。":"局域网模式：点“说话”打开手机录音器。","卡片":"卡片","卡片风格":"卡片风格","卡片库":"卡片库","卡片浏览":"卡片浏览","卡片设置已保存":"卡片设置已保存","卡片生成":"卡片生成","卡片已删除":"卡片已删除","开启后，为有对话的日期生成艺术卡片。":"开启后，为有对话的日期生成艺术卡片。","开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。":"开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。","开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。":"开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。","开启卡片生成":"开启卡片生成","可更新":"可更新","可更新 → {version}":"可更新 → {version}","可更新（需市场安装）":"可更新（需市场安装）","可以选任意本机 .md / .markdown / .txt 文件":"可以选任意本机 .md / .markdown / .txt 文件","拦截其它插件的弹窗提醒":"拦截其它插件的弹窗提醒","蓝晒图鉴":"蓝晒图鉴","例如 C:\\Users\\你\\Documents\\记忆.md":"例如 C:\\Users\\你\\Documents\\记忆.md","连接 DSH 主机失败：":"连接 DSH 主机失败：","两下温暖的木质轻扣，干脆低调。":"两下温暖的木质轻扣，干脆低调。","浏览器无法解码这段录音：":"浏览器无法解码这段录音：","留空时提示用“对方”":"留空时提示用“对方”","六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。":"六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。","录音太短了，没听清。":"录音太短了，没听清。","录音太长，请控制在一分半钟以内。":"录音太长，请控制在一分半钟以内。","马来语":"马来语","麦克风正被其他程序占用，或者暂时无法读取。":"麦克风正被其他程序占用，或者暂时无法读取。","没能接通这通电话":"没能接通这通电话","没听清，请再说一次。":"没听清，请再说一次。","没有可恢复的上一版，或本次恢复已经用过了":"没有可恢复的上一版，或本次恢复已经用过了","没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。":"没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。","没有找到本地语音识别服务":"没有找到本地语音识别服务","没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。":"没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。","没有找到可用的麦克风。":"没有找到可用的麦克风。","每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。":"每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。","模型「大肥鱼」已就绪{core}":"模型「大肥鱼」已就绪{core}","模型不可用：{reason}":"模型不可用：{reason}","模型服务器返回了错误{status}，请稍后再试。":"模型服务器返回了错误{status}，请稍后再试。","模型请在所选会话中更换":"模型请在所选会话中更换","默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。":"默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。","默认说话方式":"默认说话方式","霓虹猫_NeonNeko":"霓虹猫_NeonNeko","霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。":"霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。","你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。":"你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。","暖木轻扣（默认）":"暖木轻扣（默认）","普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。":"普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。","普通话":"普通话","企业简洁风":"企业简洁风","启用 Live2D 动画":"启用 Live2D 动画","强烈色块、几何形状与动态构图的展览海报。":"强烈色块、几何形状与动态构图的展览海报。","切换到这里时会自动读取":"切换到这里时会自动读取","切换说话方式":"切换说话方式","切换说话方式：{mode}":"切换说话方式：{mode}","请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。":"请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。","请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。":"请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。","请稍后重试。":"请稍后重试。","请手动下载最新版本":"请手动下载最新版本","取消":"取消","确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。":"确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。","确认恢复":"确认恢复","确认恢复默认记忆":"确认恢复默认记忆","确认删除":"确认删除","确认删除卡片":"确认删除卡片","确认新建":"确认新建","确认新建会话":"确认新建会话","人设":"人设","人设提示词":"人设提示词","人设已保存，将在下一次通话生效":"人设已保存，将在下一次通话生效","日本語":"日本語","日语":"日语","若单独选定其中一种语言，则AI仅能回答该限定语言。":"若单独选定其中一种语言，则AI仅能回答该限定语言。","扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。":"扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。","删除":"删除","删除 {date} 的卡片":"删除 {date} 的卡片","删除 {date} 的卡片？":"删除 {date} 的卡片？","删除前请确认":"删除前请确认","上善无形":"上善无形","上一张":"上一张","上一张（更早）":"上一张（更早）","尚未部署":"尚未部署","尚未刷新":"尚未刷新","稍后再说":"稍后再说","设置还在读取，请稍候。":"设置还在读取，请稍候。","设置已保存":"设置已保存","深色毛玻璃、多层灰面板与克制的系统蓝点缀。":"深色毛玻璃、多层灰面板与克制的系统蓝点缀。","神宫凉子":"神宫凉子","生成或刷新今日卡片":"生成或刷新今日卡片","声音与语言":"声音与语言","失败":"失败","识别词表":"识别词表","识别中…":"识别中…","试听":"试听","手动下载":"手动下载","手机 HTTPS 入口还在准备，请稍后再试":"手机 HTTPS 入口还在准备，请稍后再试","手机访问":"手机访问","手机访问-点击复制链接":"手机访问-点击复制链接","手机访问未就绪，点击下载最新版 dsh-pocket":"手机访问未就绪，点击下载最新版 dsh-pocket","手机开麦需要安全页面":"手机开麦需要安全页面","手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。":"手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。","手机上允许 Live2D":"手机上允许 Live2D","刷新会话列表":"刷新会话列表","刷新页面":"刷新页面","刷新中…":"刷新中…","思考档位固定为关闭（off）":"思考档位固定为关闭（off）","思考中…":"思考中…","泰语":"泰语","贴图预加载":"贴图预加载","通过 DSH 更新到 {version}":"通过 DSH 更新到 {version}","通话计时":"通话计时","通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。":"通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。","通话能力":"通话能力","通话设置已保存":"通话设置已保存","通话文字":"通话文字","通话已结束":"通话已结束","通话已经结束，请重新拨打。":"通话已经结束，请重新拨打。","通话与声音":"通话与声音","通话中隐藏说话内容":"通话中隐藏说话内容","网络连接中断了，请检查网络后重试。":"网络连接中断了，请检查网络后重试。","未命名会话":"未命名会话","未知错误":"未知错误","未知模型":"未知模型","文件路径":"文件路径","文件已存在":"文件已存在","纹理预热":"纹理预热","我在听…":"我在听…","无法解析模型下载地址，请检查 DNS 或网络设置后重试。":"无法解析模型下载地址，请检查 DNS 或网络设置后重试。","无法启动本地语音模型部署":"无法启动本地语音模型部署","系统录音":"系统录音","下一张":"下一张","下一张（更新）":"下一张（更新）","下载 dsh-pocket 失败：{reason}":"下载 dsh-pocket 失败：{reason}","下载 PNG":"下载 PNG","下载 SVG":"下载 SVG","下载「{label}」失败：{reason}":"下载「{label}」失败：{reason}","下载超时了，请检查网络后重试。":"下载超时了，请检查网络后重试。","下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。":"下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。","下载的模型文件校验失败，可能没有下载完整，请重试。":"下载的模型文件校验失败，可能没有下载完整，请重试。","下载模型时发生未知错误，请检查网络后再试。":"下载模型时发生未知错误，请检查网络后再试。","向右滑或按 ‹ 查看更早的卡片":"向右滑或按 ‹ 查看更早的卡片","像人类一样说口语化的短句":"像人类一样说口语化的短句","校验本地模型资源时失败，请重试。":"校验本地模型资源时失败，请重试。","校验识别资源":"校验识别资源","写下你希望 TA 在通话里保持的身份、性格与说话方式。":"写下你希望 TA 在通话里保持的身份、性格与说话方式。","新建会话":"新建会话","新建鲸语来电会话":"新建鲸语来电会话","新文件：保存后创建":"新文件：保存后创建","需要重新选择":"需要重新选择","选择录音文件":"选择录音文件","选择通话会话":"选择通话会话","已安装 {version}。请刷新页面以加载新版本。":"已安装 {version}。请刷新页面以加载新版本。","已撤销最近一次自动记忆更新":"已撤销最近一次自动记忆更新","已打开 dsh-pocket 最新版下载页":"已打开 dsh-pocket 最新版下载页","已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）":"已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）","已复制手机访问 HTTPS 链接":"已复制手机访问 HTTPS 链接","已挂断":"已挂断","已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。":"已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。","已静音":"已静音","已取消":"已取消","已填入默认人设，点“保存人设”后生效":"已填入默认人设，点“保存人设”后生效","已填入上一版人设，点“保存人设”后生效":"已填入上一版人设，点“保存人设”后生效","已完成":"已完成","已下载 {done}{total}":"已下载 {done}{total}","已新建鲸语来电会话":"已新建鲸语来电会话","已新建鲸语来电会话并发送 Hi":"已新建鲸语来电会话并发送 Hi","已用时 {seconds} 秒":"已用时 {seconds} 秒","已重新检查，仍未检测到可用的 DeepSeek 云端凭据。":"已重新检查，仍未检测到可用的 DeepSeek 云端凭据。","印尼语":"印尼语","英语":"英语","用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。":"用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。","用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。":"用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。","有可用更新":"有可用更新","语音检测模型":"语音检测模型","语音通话":"语音通话","粤语":"粤语","越南语":"越南语","粵語":"粵語","允许联网搜索并打开结果网页":"允许联网搜索并打开结果网页","在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。":"在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。","这个浏览器不支持音频解码，请改用文字输入。":"这个浏览器不支持音频解码，请改用文字输入。","正在读取工作区列表…":"正在读取工作区列表…","正在读取记忆文件…":"正在读取记忆文件…","正在读取鲸语来电设置…":"正在读取鲸语来电设置…","正在更新鲸语来电":"正在更新鲸语来电","正在挂断…":"正在挂断…","正在恢复…":"正在恢复…","正在加载本地识别模型…":"正在加载本地识别模型…","正在检查本地运行环境…":"正在检查本地运行环境…","正在接通…":"正在接通…","正在启动部署…":"正在启动部署…","正在取消部署…":"正在取消部署…","正在确认更新结果…":"正在确认更新结果…","正在删除…":"正在删除…","正在生成风格预览…":"正在生成风格预览…","正在说话…":"正在说话…","正在听 · 点按结束":"正在听 · 点按结束","正在听，再点一下结束":"正在听，再点一下结束","正在听…":"正在听…","正在听懂你的话…":"正在听懂你的话…","正在下载「{name}」…":"正在下载「{name}」…","正在下载本地语音模型…":"正在下载本地语音模型…","正在写 Diary…":"正在写 Diary…","正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。":"正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。","正在新建…":"正在新建…","正在准备本地语音模型…":"正在准备本地语音模型…","知道了":"知道了","只给 TA 的人设":"只给 TA 的人设","重试":"重试","重试部署":"重试部署","重新检查":"重新检查","重新检查失败：{reason}":"重新检查失败：{reason}","重新载入":"重新载入","主机返回了无法解析的响应":"主机返回了无法解析的响应","专业、清晰、可信赖的企业报告版式。":"专业、清晰、可信赖的企业报告版式。","准备 SenseVoice 模型":"准备 SenseVoice 模型","准备本地识别资源":"准备本地识别资源","准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。":"准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。","准备语音检测模型":"准备语音检测模型","自动（跟随对话）":"自动（跟随对话）","自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。":"自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。","自动免提":"自动免提","自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。":"自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。","最近刷新：{time}":"最近刷新：{time}","左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。":"左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。","AI 说话中":"AI 说话中","AI娘形象来源":"AI娘形象来源","B站主页":"B站主页","DeepSeek 合成 就绪":"DeepSeek 合成 就绪","DeepSeek 合成 未就绪 | 查看原因":"DeepSeek 合成 未就绪 | 查看原因","DeepSeek 合成目前提供两种音色":"DeepSeek 合成目前提供两种音色","DeepSeek 云端合成还没有就绪":"DeepSeek 云端合成还没有就绪","DeepSeek 云端合成已就绪":"DeepSeek 云端合成已就绪","DSH 主机返回 HTTP ":"DSH 主机返回 HTTP ","dsh-pocket 已安装":"dsh-pocket 已安装","dsh-pocket 已下载，手机访问已就绪":"dsh-pocket 已下载，手机访问已就绪","dsh-pocket 已下载，重启 DSH 后生效":"dsh-pocket 已下载，重启 DSH 后生效","HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。":"HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。","Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。":"Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。","Live2D 角色":"Live2D 角色","Live2D 贴图加载失败":"Live2D 贴图加载失败","Live2D 未能加载：":"Live2D 未能加载：","Live2D 渲染组件不完整":"Live2D 渲染组件不完整","Live2D 渲染组件未就绪":"Live2D 渲染组件未就绪","Live2D 资源返回 HTTP ":"Live2D 资源返回 HTTP ","Live2D 组件加载超时":"Live2D 组件加载超时","Live2D 组件加载失败":"Live2D 组件加载失败","Live2D Core 未就绪":"Live2D Core 未就绪","Live2D模型作者":"Live2D模型作者","macOS 毛玻璃":"macOS 毛玻璃","Outrun 复古未来":"Outrun 复古未来","SenseVoice 本地模型部署":"SenseVoice 本地模型部署","SenseVoice 就绪":"SenseVoice 就绪","SenseVoice 未就绪 | 点击部署":"SenseVoice 未就绪 | 点击部署","SenseVoice 语音识别模型":"SenseVoice 语音识别模型","SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。":"SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。","SenseVoice 准备中…":"SenseVoice 准备中…","Stella · 女声（默认）":"Stella · 女声（默认）","TA 的声音":"TA 的声音","TA 怎么称呼你":"TA 怎么称呼你","Tide · 男声":"Tide · 男声","VHS 美学":"VHS 美学","AI 文件读取":"AI 文件读取","允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。":"允许 AI 在需要时自主调用只读工具查看文本或列出目录中的文件名；不能创建、修改或删除任何文件。默认仅可访问当前会话的工作区。","禁止":"禁止","仅工作区":"仅工作区","指定文件夹":"指定文件夹","完全允许":"完全允许","指定文件夹路径":"指定文件夹路径","例如 D:\\Documents\\资料":"例如 D:\\Documents\\资料","仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。":"仅可读取或列出该文件夹内的文件与目录，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。","选择“指定文件夹”时，请填写文件夹路径":"选择“指定文件夹”时，请填写文件夹路径","通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。":"通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。","正在选择更新渠道…":"正在选择更新渠道…","正在检查更新…":"正在检查更新…","正在卸载旧版本…":"正在卸载旧版本…","正在安装新版本…":"正在安装新版本…","更新失败，正在恢复旧版本…":"更新失败，正在恢复旧版本…","npm 官方源":"npm 官方源","npmmirror 镜像":"npmmirror 镜像","正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。":"正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。","后台更新中，可以继续操作；隐藏提示不会中断更新。":"后台更新中，可以继续操作；隐藏提示不会中断更新。","更新渠道：{channel}":"更新渠道：{channel}","隐藏":"隐藏","更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。":"更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。","已复制链接":"已复制链接","安装成功":"安装成功","安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。":"安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。","已开启":"已开启","正在开启…":"正在开启…","未开启":"未开启","检测本机是否已安装 dsh-pocket，未安装时可一键下载。":"检测本机是否已安装 dsh-pocket，未安装时可一键下载。","未检测到 dsh-pocket":"未检测到 dsh-pocket","正在下载…":"正在下载…","一键下载":"一键下载","重新检测":"重新检测","局域网与公网访问":"局域网与公网访问","请先安装并启用 dsh-pocket。":"请先安装并启用 dsh-pocket。","局域网访问":"局域网访问","dsh-pocket 局域网地址":"dsh-pocket 局域网地址","本地 HTTPS 入口":"本地 HTTPS 入口","局域网访问已开启":"局域网访问已开启","请在 dsh-pocket 设置中开启局域网访问。":"请在 dsh-pocket 设置中开启局域网访问。","公网访问":"公网访问","公网访问地址":"公网访问地址","公网访问已开启":"公网访问已开启","公网访问正在开启，请稍候。":"公网访问正在开启，请稍候。","请在 dsh-pocket 设置中开启公网访问。":"请在 dsh-pocket 设置中开启公网访问。","正在下载 dsh-purge…":"正在下载 dsh-purge…","正在安装 dsh-purge…":"正在安装 dsh-purge…","正在获取 dsh-purge 版本信息…":"正在获取 dsh-purge 版本信息…","聊天优化":"聊天优化","安装 dsh-purge":"安装 dsh-purge","检测到本机已安装\"dsh-purge Community\"":"检测到本机已安装\"dsh-purge Community\"","请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设":"请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设","若需继续，请在下方输入“我清楚我在做什么”。":"若需继续，请在下方输入“我清楚我在做什么”。","来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险":"来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险","我清楚我在做什么":"我清楚我在做什么","安装中…":"安装中…","确认并下载":"确认并下载","恢复模式":"恢复模式","把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。":"把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。","鲸语来电会话":"鲸语来电会话","— 请选择鲸语来电会话 —":"— 请选择鲸语来电会话 —","恢复到":"恢复到","恢复中…":"恢复中…","未找到鲸语来电会话":"未找到鲸语来电会话","当前 DSH 没有可恢复的会话模式":"当前 DSH 没有可恢复的会话模式","已恢复为 {mode}，思考等级已解除锁定并调回 {effort}":"已恢复为 {mode}，思考等级已解除锁定并调回 {effort}","已恢复为 {mode}，思考等级已解除锁定":"已恢复为 {mode}，思考等级已解除锁定","传统模式":"传统模式","聊天模式":"聊天模式","智能体模式":"智能体模式","极简模式":"极简模式"},"en":{" · 运行中":" · Running"," · Core 将在首次加载时获取":" · Core will be fetched on first load"," · Core 已缓存":" · Core cached"," · Diary 待补":" · Diary pending","— 请选择要通话的会话 —":"— Select a session to call —","（原会话已不在列表中）":"(The original session is no longer in the list)","{calls} · {count} 条消息{diary}":"{calls} · {count} messages{diary}","{count} 通电话":"{count} calls","{date} 艺术卡片":"{date} art card","{style} 样例预览":"{style} sample preview","「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘":"“Big Fat Fish” is temporarily unavailable: WebGL2 is not ready, so a static illustration is shown","阿拉伯语":"Arabic","安装步骤":"Installation steps","安装失败":"Installation failed","把默认人设填入编辑框，保存后才生效":"Fill the edit box with the default persona; it takes effect only after saving","把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效":"Fill the edit box with the previously saved persona; the button will be disabled after this fill, and it takes effect only after saving","保存记忆":"Save memory","保存卡片设置":"Save card settings","保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。":"Failed to write the model to disk while saving. Please check disk space and directory permissions and try again.","保存人设":"Save persona","保存通话设置":"Save call settings","保存中…":"Saving…","本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。":"The local HTTPS entry uses port 3443 by default (automatically incrementing if in use) and forwards to the local dsh-pocket port {port}.","本地语音模型":"Local speech model","本地语音模型部署":"Local speech model deployment","本地语音模型部署进度":"Local speech model deployment progress","本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。":"Local speech model deployment did not complete. Please check your network connection and disk space and try again.","本地语音模型已就绪":"Local speech model is ready","本地语音识别不可用":"Local speech recognition unavailable","本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。":"Local speech recognition is currently unavailable. Please confirm that the DSH speech input component is enabled.","本机未检测到 dsh-pocket，点击下载最新版":"dsh-pocket not detected on this device; click to download the latest version","本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}":"dsh-pocket{version} is installed on this device; click to copy the mobile access link{link}","编辑记忆":"Edit memory","玻璃风铃":"Glass Wind Chime","玻璃风铃下行散开，清透轻亮。":"Glass wind chimes cascade downward, clear and bright.","部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。":"Deployment did not start; the DSH speech input component may not be responding. Please try again.","部署没有开始，请重试。":"Deployment did not start. Please try again.","部署已取消":"Deployment cancelled","部署已取消，可以重新部署。":"Deployment cancelled; you can deploy again.","仓库内模型文件缺失。":"Model files are missing from the repository.","操作失败":"Operation failed","插件作者：Depthinker":"Plugin author: Depthinker","查看 DeepSeek 云端合成未就绪的原因":"View why DeepSeek cloud synthesis is not ready","查看手机访问说明":"View mobile access instructions","超时":"Timed out","撤销最近自动更新":"Undo last auto-update","纯文字":"Text only","打开 HTTPS 安全入口":"Open HTTPS secure entry","待开始":"Not started","当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。":"The current HTTP page cannot directly access the phone microphone. Please use the HTTPS secure entry instead.","当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。":"The browser does not recognize the current HTTPS page as a secure context; the local certificate may not be trusted yet. Please first trust/continue to the certificate in your phone browser and then refresh the page; you can also use the dsh-pocket HTTPS entry.","当前版本":"Current version","当前保存的会话不在最新列表中，请重新选择一个会话后再保存。":"The currently saved session is not in the latest list. Please select a session again before saving.","当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。":"This is not an HTTPS secure page, so the browser does not allow direct microphone access on the page; tap “Speak” to use the phone recorder, or open the page over HTTPS for direct real-time microphone access.","当前环境不能播放音频。":"Audio playback is not available in the current environment.","当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。":"The current browser does not support real-time microphone processing. Please use a page that supports microphone access.","当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。":"This is an HTTP LAN page, so the browser does not allow direct phone microphone access. Please open the plugin’s HTTPS secure entry; once on the secure page you can use the microphone directly, no camera will open, and no video recording is needed.","当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。":"This is an HTTP page: use the HTTPS secure entry for direct microphone access, or choose a system recording file.","当前页面不允许使用麦克风。":"The current page is not allowed to use the microphone.","当前预览风格：":"Current preview style:","等待回应":"Waiting for a response","等待回应进度":"Waiting for a response progress","点 Star 支持作者":"Star the project to support the author","点按说话":"Tap to talk","点击部署本地 SenseVoice 模型":"Click to deploy the local SenseVoice model","点击选择会话工作区位置":"Click to select the session workspace location","点一下说话":"Tap to speak","读取部署进度失败":"Failed to read deployment progress","读取设置失败：{reason}":"Failed to read settings: {reason}","读取文件":"Read file","读取中…":"Loading…","对话会话":"Conversation session","风格预览加载失败：{reason}":"Failed to load style preview: {reason}","复制链接":"Copy link","复制失败，请手动复制下面的手机访问链接":"Copy failed; please copy the mobile access link below manually","感谢下载 :D    ——Depthinker":"Thanks for downloading :D    — Depthinker","更新成功":"Update successful","更新没有完成。":"The update did not complete.","更新失败":"Update failed","更新提示":"Update notice","更新中…":"Updating…","工作区：{title}":"Workspace: {title}","固定 off":"Fixed off","挂断":"Hang up","挂断电话":"Hang up the call","挂断音":"Hang-up sound","挂断中…":"Hanging up…","关闭":"Close","关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。":"Shows a static illustration when closed or if loading fails, without affecting the call. Desktop uses a 2048-tier texture cache.","关闭语音通话":"Close voice call","关于":"About","还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。":"No cards yet. After a day has real conversation, the first card is generated automatically at 22:00; you can also click “Generate or refresh today’s card” above.","还没有可用工作区，请先在 DSH 中添加工作区。":"No workspace is available yet. Please add a workspace in DSH first.","韩语":"Korean","合成输出的语言":"Synthesis output language","恢复默认":"Restore defaults","恢复默认记忆？":"Restore default memory?","恢复前请确认":"Confirm before restoring","恢复修改":"Restore previous","回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。":"Replies are billed by submitted characters; the final price is subject to DeepSeek’s official billing.","回应进度收尾":"Reply progress wrapping up","会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。":"This will restore the current memory file to the initial template; manually written and automatic memory will both be cleared, and this cannot be undone.","会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。":"This will also delete the PNG and SVG files for this card, and it will not be regenerated automatically afterward; today’s card can still be restored manually by clicking “Generate or refresh today’s card”. Deletion cannot be undone.","几何大胆":"Geometric Bold","记得在最下方保存通话设置":"Remember to save the call settings at the bottom","记忆":"Memory","记忆文件":"Memory file","记忆文件内容":"Memory file content","记忆已保存":"Memory saved","记忆已恢复默认":"Memory restored to defaults","继续用系统录音":"Continue with system recording","加载本地识别模型":"Load local recognition model","加载本地识别模型时失败，请重启 DSH 或重新部署。":"Failed to load the local recognition model. Please restart DSH or redeploy.","检查本地运行环境":"Check local runtime environment","检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。":"Failed to check the local runtime environment. Please confirm that the DSH speech input component is available and try again.","检查麦克风权限后可以再试":"Check microphone permissions and try again","角色载入中":"Loading character","接通中…":"Connecting…","今日卡片已生成":"Today’s card has been generated","仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me":"Only intercepts session notifications for sessions in Whale Voice Call mode; supports interception plugin: dsh-notify-me","进行中":"In progress","鲸语来电":"Whale Voice Call","鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。":"In Whale Voice Call mode, the model always runs with thinking off to reduce response latency and a generic assistant tone. If you change the level in the model menu, the host immediately sets it back to off; the currently selected model must support off (DeepSeek accounts and the official route do).","鲸语来电设置":"Whale Voice Call settings","旧版本可能已经卸载，正在等待新版本或回滚完成。":"The old version may already be uninstalled; waiting for the new version or rollback to complete.","局域网模式：点“说话”打开手机录音器。":"LAN mode: tap “Speak” to open the phone recorder.","卡片":"Cards","卡片风格":"Card style","卡片库":"Card library","卡片浏览":"Card browser","卡片设置已保存":"Card settings saved","卡片生成":"Card generation","卡片已删除":"Card deleted","开启后，为有对话的日期生成艺术卡片。":"When enabled, generates art cards for days with conversations.","开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。":"When enabled, they will chat with you in more human-like colloquial short sentences; this applies to both text and calls and is saved with “Save persona”.","开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。":"When enabled, no conversation text is shown during calls—only the character, voice, and buttons—for a more realistic chat experience; the transcript is still written to the session. Off by default.","开启卡片生成":"Enable card generation","可更新":"Update","可更新 → {version}":"Update → {version}","可更新（需市场安装）":"Update (marketplace install required)","可以选任意本机 .md / .markdown / .txt 文件":"You can choose any local .md / .markdown / .txt file","拦截其它插件的弹窗提醒":"Intercept pop-up notifications from other plugins","蓝晒图鉴":"Cyanotype Atlas","例如 C:\\Users\\你\\Documents\\记忆.md":"e.g. C:\\Users\\you\\Documents\\memory.md","连接 DSH 主机失败：":"Failed to connect to the DSH host:","两下温暖的木质轻扣，干脆低调。":"Two warm, soft wooden knocks, crisp and understated.","浏览器无法解码这段录音：":"The browser could not decode this recording:","留空时提示用“对方”":"When left blank, the prompt uses “the other party”","六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。":"Six original styles, previewed with fixed sample data; after you choose one and save, new cards will use the selected style.","录音太短了，没听清。":"The recording is too short; I didn’t catch that.","录音太长，请控制在一分半钟以内。":"The recording is too long; please keep it under one and a half minutes.","马来语":"Malay","麦克风正被其他程序占用，或者暂时无法读取。":"The microphone is in use by another program or temporarily unavailable.","没能接通这通电话":"Could not connect this call","没听清，请再说一次。":"I didn’t catch that; please say it again.","没有可恢复的上一版，或本次恢复已经用过了":"No previous version is available to restore, or this restore has already been used","没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。":"Microphone permission was not granted. Please allow microphone access in your browser or system settings and try again.","没有找到本地语音识别服务":"Local speech recognition service not found","没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。":"Local speech recognition service not found. Please confirm that the DSH speech input component is enabled.","没有找到可用的麦克风。":"No available microphone was found.","每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。":"Generated daily at 22:00 (local computer time) for days with real conversations under the Whale Voice Call preset; if offline, it is made up at the next launch. Changing the style redraws existing card artwork; the Diary is not rewritten.","模型「大肥鱼」已就绪{core}":"Model “Big Fat Fish” is ready{core}","模型不可用：{reason}":"Model unavailable: {reason}","模型服务器返回了错误{status}，请稍后再试。":"The model server returned an error {status}. Please try again later.","模型请在所选会话中更换":"Change the model in the selected session","默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。":"Default is “Warm Wood Knocks”; you can also switch to “Glass Wind Chime”. Played when hanging up after saving.","默认说话方式":"Default speaking mode","霓虹猫_NeonNeko":"霓虹猫_NeonNeko","霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。":"An 80s future of neon sunsets, palm silhouettes, and a grid horizon.","你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。":"Your voice and theirs are written to the session as ordinary messages; the call uses the model selected for that session.","暖木轻扣（默认）":"Warm Wood Knocks (Default)","普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。":"A natural-history atlas of Prussian-blue photographic paper, botanical negatives, and italic scientific names.","普通话":"Mandarin Chinese","企业简洁风":"Corporate Clean","启用 Live2D 动画":"Enable Live2D animation","强烈色块、几何形状与动态构图的展览海报。":"An exhibition poster with bold color blocks, geometric shapes, and dynamic composition.","切换到这里时会自动读取":"Loaded automatically when you switch here","切换说话方式":"Switch speaking mode","切换说话方式：{mode}":"Switch speaking mode: {mode}","请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。":"Please sign in to your DeepSeek account or configure a valid DeepSeek API Key in DSH, then click “Recheck”.","请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。":"Please check your DeepSeek account sign-in, API Key, and account balance, then click “Recheck”.","请稍后重试。":"Please try again later.","请手动下载最新版本":"Please download the latest version manually","取消":"Cancel","确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。":"After you confirm, a new session will be created with one click and the conversation will start according to the persona. Please make sure you have finished adjusting the other settings.","确认恢复":"Confirm restore","确认恢复默认记忆":"Confirm restoring default memory","确认删除":"Confirm delete","确认删除卡片":"Confirm card deletion","确认新建":"Confirm new","确认新建会话":"Confirm new session","人设":"Persona","人设提示词":"Persona prompt","人设已保存，将在下一次通话生效":"Persona saved; it will take effect on the next call","日本語":"日本語","日语":"Japanese","若单独选定其中一种语言，则AI仅能回答该限定语言。":"If a specific language is selected, the AI will answer only in that language.","扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。":"80s/90s footage with scan lines, color shift, noise, and VHS OSD.","删除":"Delete","删除 {date} 的卡片":"Delete the card for {date}","删除 {date} 的卡片？":"Delete the card for {date}?","删除前请确认":"Confirm before deleting","上善无形":"上善无形","上一张":"Previous","上一张（更早）":"Previous (older)","尚未部署":"Not deployed yet","尚未刷新":"Not refreshed yet","稍后再说":"Maybe later","设置还在读取，请稍候。":"Settings are still loading. Please wait.","设置已保存":"Settings saved","深色毛玻璃、多层灰面板与克制的系统蓝点缀。":"Dark frosted glass, layered gray panels, and restrained system-blue accents.","神宫凉子":"神宫凉子","生成或刷新今日卡片":"Generate or refresh today’s card","声音与语言":"Voice and language","失败":"Failed","识别词表":"Recognition vocabulary","识别中…":"Recognizing…","试听":"Preview","手动下载":"Download manually","手机 HTTPS 入口还在准备，请稍后再试":"The mobile HTTPS entry is still being prepared. Please try again later","手机访问":"Mobile access","手机访问-点击复制链接":"Mobile access - click to copy link","手机访问未就绪，点击下载最新版 dsh-pocket":"Mobile access not ready; click to download the latest dsh-pocket","手机开麦需要安全页面":"Phone microphone access requires a secure page","手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。":"Phones load Live2D by default; before loading, WebGL2 and the texture limit are checked, and it falls back to a static illustration if requirements are not met. Phones use a 1024-tier texture cache.","手机上允许 Live2D":"Allow Live2D on phones","刷新会话列表":"Refresh session list","刷新页面":"Refresh page","刷新中…":"Refreshing…","思考档位固定为关闭（off）":"Thinking level is fixed to off","思考中…":"Thinking…","泰语":"Thai","贴图预加载":"Texture preload","通过 DSH 更新到 {version}":"Update to {version} via DSH","通话计时":"Call timer","通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。":"During a call, only web search and opening result pages are allowed. File read/write, terminal, desktop control, browser actions, subagents, and other plugin tools are always prohibited and cannot be enabled here; see the plugin documentation for advanced technical details.","通话能力":"Call capabilities","通话设置已保存":"Call settings saved","通话文字":"Call text","通话已结束":"Call ended","通话已经结束，请重新拨打。":"The call has already ended. Please call again.","通话与声音":"Call and sound","通话中隐藏说话内容":"Hide spoken content during calls","网络连接中断了，请检查网络后重试。":"The network connection was interrupted. Please check your network and try again.","未命名会话":"Untitled session","未知错误":"Unknown error","未知模型":"Unknown model","文件路径":"File path","文件已存在":"File already exists","纹理预热":"Texture warm-up","我在听…":"I’m listening…","无法解析模型下载地址，请检查 DNS 或网络设置后重试。":"Could not resolve the model download address. Please check your DNS or network settings and try again.","无法启动本地语音模型部署":"Could not start local speech model deployment","系统录音":"System recording","下一张":"Next","下一张（更新）":"Next (newer)","下载 dsh-pocket 失败：{reason}":"Failed to download dsh-pocket: {reason}","下载 PNG":"Download PNG","下载 SVG":"Download SVG","下载「{label}」失败：{reason}":"Failed to download “{label}”: {reason}","下载超时了，请检查网络后重试。":"The download timed out. Please check your network and try again.","下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。":"HTTPS certificate verification failed for the download address. Please check your system time, proxy, or certificate settings and try again.","下载的模型文件校验失败，可能没有下载完整，请重试。":"Verification of the downloaded model file failed; the download may be incomplete. Please try again.","下载模型时发生未知错误，请检查网络后再试。":"An unknown error occurred while downloading the model. Please check your network and try again.","向右滑或按 ‹ 查看更早的卡片":"Swipe right or press ‹ to view earlier cards","像人类一样说口语化的短句":"Speak in colloquial short sentences like a human","校验本地模型资源时失败，请重试。":"Failed to verify local model resources. Please try again.","校验识别资源":"Verify recognition resources","写下你希望 TA 在通话里保持的身份、性格与说话方式。":"Describe the identity, personality, and speaking style you want them to keep during calls.","新建会话":"New session","新建鲸语来电会话":"New Whale Voice Call session","新文件：保存后创建":"New file: created after saving","需要重新选择":"Please select again","选择录音文件":"Choose recording file","选择通话会话":"Select call session","已安装 {version}。请刷新页面以加载新版本。":"{version} is installed. Please refresh the page to load the new version.","已撤销最近一次自动记忆更新":"The most recent automatic memory update has been undone","已打开 dsh-pocket 最新版下载页":"Opened the dsh-pocket latest-version download page","已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）":"Copied the dsh-pocket LAN link (HTTP entry; use HTTPS for in-page microphone access)","已复制手机访问 HTTPS 链接":"Copied the mobile access HTTPS link","已挂断":"Call ended","已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。":"dsh-pocket was detected, but the local HTTPS entry is still being prepared. If no address appears after refreshing, please confirm that dsh-pocket is running; you can also click the badge to copy the dsh-pocket LAN link (HTTP entry), or continue using the system recorder on the LAN entry.","已静音":"Muted","已取消":"Cancelled","已填入默认人设，点“保存人设”后生效":"Default persona filled in; click “Save persona” to apply","已填入上一版人设，点“保存人设”后生效":"Previous persona filled in; click “Save persona” to apply","已完成":"Completed","已下载 {done}{total}":"Downloaded {done}{total}","已新建鲸语来电会话":"New Whale Voice Call session created","已新建鲸语来电会话并发送 Hi":"Created a new Whale Voice Call session and sent Hi","已用时 {seconds} 秒":"{seconds}s elapsed","已重新检查，仍未检测到可用的 DeepSeek 云端凭据。":"Rechecked, but no usable DeepSeek cloud credentials were detected.","印尼语":"Indonesian","英语":"English","用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。":"Open the HTTPS address below in your phone browser to use the microphone directly on the page. If the first visit warns that the local certificate is untrusted, choose “Continue/Proceed after viewing details”; no need to repeat this setup afterward.","用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。":"Used as the form of address to you in silence prompts; when left blank, prompts use “the other party”, and they can still tell from memory how to address you.","有可用更新":"Update available","语音检测模型":"Voice detection model","语音通话":"Voice call","粤语":"Cantonese","越南语":"Vietnamese","粵語":"粵語","允许联网搜索并打开结果网页":"Allow web search and opening result pages","在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。":"Shows Big Fat Fish in calls; the model comes with the plugin, while Live2D Core is not distributed with it.","这个浏览器不支持音频解码，请改用文字输入。":"This browser does not support audio decoding. Please use text input instead.","正在读取工作区列表…":"Loading workspace list…","正在读取记忆文件…":"Loading memory file…","正在读取鲸语来电设置…":"Loading Whale Voice Call settings…","正在更新鲸语来电":"Updating Whale Voice Call","正在挂断…":"Hanging up…","正在恢复…":"Restoring…","正在加载本地识别模型…":"Loading local recognition model…","正在检查本地运行环境…":"Checking local runtime environment…","正在接通…":"Connecting the call…","正在启动部署…":"Starting deployment…","正在取消部署…":"Cancelling deployment…","正在确认更新结果…":"Confirming update result…","正在删除…":"Deleting…","正在生成风格预览…":"Generating style previews…","正在说话…":"Speaking…","正在听 · 点按结束":"Listening · Tap to end","正在听，再点一下结束":"Listening; tap again to end","正在听…":"Listening…","正在听懂你的话…":"Understanding what you said…","正在下载「{name}」…":"Downloading “{name}”…","正在下载本地语音模型…":"Downloading local speech model…","正在写 Diary…":"Writing Diary…","正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。":"Uninstalling the old version and installing {target}; installation may take a while. Please do not close or refresh the page.","正在新建…":"Creating…","正在准备本地语音模型…":"Preparing local speech model…","知道了":"Got it","只给 TA 的人设":"Persona just for them","重试":"Retry","重试部署":"Retry deployment","重新检查":"Recheck","重新检查失败：{reason}":"Recheck failed: {reason}","重新载入":"Reload","主机返回了无法解析的响应":"The host returned an unparseable response","专业、清晰、可信赖的企业报告版式。":"A professional, clear, and trustworthy corporate report layout.","准备 SenseVoice 模型":"Prepare SenseVoice model","准备本地识别资源":"Prepare local recognition resources","准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。":"Failed to prepare the local speech model. Please check your network connection and disk space and try again.","准备语音检测模型":"Prepare voice detection model","自动（跟随对话）":"Auto (follow conversation)","自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。":"Automatic memory: {count} entries. If the file is auto-updated while you edit or modified elsewhere, saving will report a conflict and load the latest content.","自动免提":"Auto hands-free","自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。":"Auto hands-free submits automatically after you finish speaking; with tap-to-talk, you tap to start and end each sentence. You can switch at any time in the call interface.","最近刷新：{time}":"Last refreshed: {time}","左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。":"Swipe left or right to view earlier cards; on desktop, use the arrows below. Each card is saved locally as PNG and SVG.","AI 说话中":"AI speaking","AI娘形象来源":"AI girl avatar source","B站主页":"Bilibili profile","DeepSeek 合成 就绪":"DeepSeek synthesis ready","DeepSeek 合成 未就绪 | 查看原因":"DeepSeek synthesis not ready | View reason","DeepSeek 合成目前提供两种音色":"DeepSeek synthesis currently offers two voices","DeepSeek 云端合成还没有就绪":"DeepSeek cloud synthesis is not ready yet","DeepSeek 云端合成已就绪":"DeepSeek cloud synthesis is ready","DSH 主机返回 HTTP ":"DSH host returned HTTP ","dsh-pocket 已安装":"dsh-pocket installed","dsh-pocket 已下载，手机访问已就绪":"dsh-pocket downloaded; mobile access is ready","dsh-pocket 已下载，重启 DSH 后生效":"dsh-pocket downloaded; takes effect after restarting DSH","HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。":"The HTTP LAN entry does not allow direct microphone access: when you open a call it will prompt you to use the HTTPS secure entry and will no longer open the camera; if HTTPS is not convenient right now, you can also choose a system recording file.","Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。":"Live2D modeling: 霓虹猫_NeonNeko\nModel release: free distribution model by 神宫凉子.\nIncluded with the plugin’s open-source repository with the author’s permission.","Live2D 角色":"Live2D character","Live2D 贴图加载失败":"Failed to load Live2D textures","Live2D 未能加载：":"Live2D failed to load:","Live2D 渲染组件不完整":"Live2D renderer components are incomplete","Live2D 渲染组件未就绪":"Live2D renderer components are not ready","Live2D 资源返回 HTTP ":"Live2D resources returned HTTP ","Live2D 组件加载超时":"Live2D component load timed out","Live2D 组件加载失败":"Live2D component failed to load","Live2D Core 未就绪":"Live2D Core is not ready","Live2D模型作者":"Live2D model author","macOS 毛玻璃":"macOS Vibrancy","Outrun 复古未来":"Outrun Retro Future","SenseVoice 本地模型部署":"SenseVoice local model deployment","SenseVoice 就绪":"SenseVoice ready","SenseVoice 未就绪 | 点击部署":"SenseVoice not ready | Click to deploy","SenseVoice 语音识别模型":"SenseVoice speech recognition model","SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。":"SenseVoice understands you locally, while DeepSeek cloud gives the replies a voice.","SenseVoice 准备中…":"Preparing SenseVoice…","Stella · 女声（默认）":"Stella · Female (Default)","TA 的声音":"Their voice","TA 怎么称呼你":"What they call you","Tide · 男声":"Tide · Male","VHS 美学":"VHS Aesthetic","AI 文件读取":"AI file reading","允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。":"Let the AI call read-only tools on its own when needed to view text or list file names in a directory. It can never create, change or delete files. By default it can access only the current session workspace.","禁止":"Disabled","仅工作区":"Workspace only","指定文件夹":"Selected folder","完全允许":"Everything","指定文件夹路径":"Folder path","例如 D:\\Documents\\资料":"e.g. D:\\Documents\\files","仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。":"Only files and directories inside this folder can be read or listed. Enter an absolute path (you may start with ~). The folder is checked when you save.","选择“指定文件夹”时，请填写文件夹路径":"Choose a folder path when “Selected folder” is enabled","通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。":"In calls and text mode, only web search and opening result pages are allowed. Terminals, desktop control, browser actions, subagents and other plugin tools are always blocked; files can only be read according to the setting below and never modified.","正在选择更新渠道…":"Choosing an update channel…","正在检查更新…":"Checking for updates…","正在卸载旧版本…":"Removing the previous version…","正在安装新版本…":"Installing the new version…","更新失败，正在恢复旧版本…":"Update failed, restoring the previous version…","npm 官方源":"npm official registry","npmmirror 镜像":"npmmirror mirror","正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。":"Updating to {target} in the background. You can keep using DSH; hiding this notice will not stop the update.","后台更新中，可以继续操作；隐藏提示不会中断更新。":"Updating in the background. You can keep working; hiding this notice will not stop the update.","更新渠道：{channel}":"Update channel: {channel}","隐藏":"Hide","更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。":"The update did not finish and the previous version is still in use. Try again or download the latest version manually.","已复制链接":"Link copied","安装成功":"Installation successful","安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。":"dsh-purge was not detected after installation. Please refresh the plugin list or restart DSH.","已开启":"On","正在开启…":"Starting…","未开启":"Off","检测本机是否已安装 dsh-pocket，未安装时可一键下载。":"Checks whether dsh-pocket is installed on this machine; if it is not installed, you can download it with one click.","未检测到 dsh-pocket":"dsh-pocket not detected","正在下载…":"Downloading…","一键下载":"One-click download","重新检测":"Recheck","局域网与公网访问":"LAN and public access","请先安装并启用 dsh-pocket。":"Please install and enable dsh-pocket first.","局域网访问":"LAN access","dsh-pocket 局域网地址":"dsh-pocket LAN address","本地 HTTPS 入口":"Local HTTPS entry","局域网访问已开启":"LAN access is on","请在 dsh-pocket 设置中开启局域网访问。":"Please enable LAN access in the dsh-pocket settings.","公网访问":"Public access","公网访问地址":"Public access address","公网访问已开启":"Public access is on","公网访问正在开启，请稍候。":"Public access is starting. Please wait.","请在 dsh-pocket 设置中开启公网访问。":"Please enable public access in the dsh-pocket settings.","正在下载 dsh-purge…":"Downloading dsh-purge…","正在安装 dsh-purge…":"Installing dsh-purge…","正在获取 dsh-purge 版本信息…":"Fetching dsh-purge version information…","聊天优化":"Chat Boost","安装 dsh-purge":"Install dsh-purge","检测到本机已安装\"dsh-purge Community\"":"“dsh-purge Community” is installed on this machine","请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设":"In the Purge plugin settings, under “Presets - Scope”, select all presets, or check the “Whale Voice Call” preset in whitelist mode","若需继续，请在下方输入“我清楚我在做什么”。":"To continue, type “我清楚我在做什么” below.","来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险":"From Depthinker: after you enter the text and confirm, the external plugin “dsh-purge” will be downloaded automatically. This plugin will rewrite your DSH host itself and systematically remove the model’s confirmation prompts and restrictions; before downloading, please make sure you clearly understand what you are doing; if you do not understand what this sentence means, please choose Cancel; do not take unnecessary risks.","我清楚我在做什么":"我清楚我在做什么","安装中…":"Installing…","确认并下载":"Confirm and download","恢复模式":"Restore mode","把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。":"Switch an existing Whale Voice Call session back to another session mode. Restoring removes the reasoning-level lock and sets it back to Max by default. Whale Voice Call sessions still stay fixed at off.","鲸语来电会话":"Whale Voice Call session","— 请选择鲸语来电会话 —":"— Choose a Whale Voice Call session —","恢复到":"Restore to","恢复中…":"Restoring…","未找到鲸语来电会话":"No Whale Voice Call sessions found","当前 DSH 没有可恢复的会话模式":"No other session modes are available in this DSH","已恢复为 {mode}，思考等级已解除锁定并调回 {effort}":"Restored to {mode}. The reasoning-level lock is removed and set to {effort}.","已恢复为 {mode}，思考等级已解除锁定":"Restored to {mode}. The reasoning-level lock is removed.","传统模式":"Legacy mode","聊天模式":"Chat mode","智能体模式":"Agent mode","极简模式":"Minimal mode"},"ja":{" · 运行中":" · 実行中"," · Core 将在首次加载时获取":" · Core は初回読み込み時に取得"," · Core 已缓存":" · Core はキャッシュ済み"," · Diary 待补":" · Diary は後日作成","— 请选择要通话的会话 —":"— 通話する会話を選択してください —","（原会话已不在列表中）":"（元の会話は一覧にありません）","{calls} · {count} 条消息{diary}":"{calls} · {count} 件のメッセージ{diary}","{count} 通电话":"{count} 件の通話","{date} 艺术卡片":"{date} アートカード","{style} 样例预览":"{style} サンプルプレビュー","「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘":"「大肥鱼」は現在利用できません：WebGL2 の準備ができていないため、静止立ち絵を表示しています","阿拉伯语":"アラビア語","安装步骤":"インストール手順","安装失败":"インストールに失敗しました","把默认人设填入编辑框，保存后才生效":"デフォルトのペルソナを編集欄に入力します。保存すると反映されます","把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效":"前回保存したペルソナを編集欄に入力します。今回入力するとボタンはグレー表示になり、保存すると反映されます","保存记忆":"記憶を保存","保存卡片设置":"カード設定を保存","保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。":"モデルの保存時にディスクへの書き込みに失敗しました。ディスクの空き容量とディレクトリの権限を確認してから再試行してください。","保存人设":"ペルソナを保存","保存通话设置":"通話設定を保存","保存中…":"保存中…","本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。":"ローカル HTTPS エントリはデフォルトで 3443 ポートを使用し（使用中の場合は自動的に後続のポートへ移行）、このマシンの dsh-pocket の {port} ポートへ転送します。","本地语音模型":"ローカル音声モデル","本地语音模型部署":"ローカル音声モデルのデプロイ","本地语音模型部署进度":"ローカル音声モデルのデプロイ進捗","本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。":"ローカル音声モデルのデプロイが完了しませんでした。ネットワーク接続とディスクの空き容量を確認してから再試行してください。","本地语音模型已就绪":"ローカル音声モデルの準備ができました","本地语音识别不可用":"ローカル音声認識は利用できません","本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。":"ローカル音声認識は現在利用できません。DSH の音声入力コンポーネントが有効になっているか確認してください。","本机未检测到 dsh-pocket，点击下载最新版":"このマシンには dsh-pocket が検出されませんでした。クリックして最新版をダウンロード","本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}":"このマシンには dsh-pocket{version} がインストールされています。クリックしてスマートフォン用アクセスリンクをコピー{link}","编辑记忆":"記憶を編集","玻璃风铃":"ガラスの風鈴","玻璃风铃下行散开，清透轻亮。":"ガラスの風鈴が下へ流れて広がる、澄んで軽やかな音色。","部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。":"デプロイが開始されませんでした。DSH の音声入力コンポーネントが応答していない可能性があります。再試行してください。","部署没有开始，请重试。":"デプロイが開始されませんでした。再試行してください。","部署已取消":"デプロイをキャンセルしました","部署已取消，可以重新部署。":"デプロイをキャンセルしました。再デプロイできます。","仓库内模型文件缺失。":"リポジトリ内のモデルファイルが不足しています。","操作失败":"操作に失敗しました","插件作者：Depthinker":"プラグイン作者：Depthinker","查看 DeepSeek 云端合成未就绪的原因":"DeepSeek クラウド合成が未準備の理由を確認","查看手机访问说明":"スマートフォンからのアクセス方法を見る","超时":"タイムアウト","撤销最近自动更新":"最近の自動更新を取り消す","纯文字":"テキストのみ","打开 HTTPS 安全入口":"HTTPS セキュアエントリを開く","待开始":"開始待ち","当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。":"現在の HTTP ページではスマートフォンのマイクを直接使用できません。HTTPS セキュアエントリに切り替えてください。","当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。":"現在の HTTPS ページはブラウザに安全な環境として認識されていません。ローカル証明書がまだ信頼されていない可能性があります。まずスマートフォンのブラウザでこの証明書を信頼するか「続行」してからページを更新してください。dsh-pocket の HTTPS エントリに切り替えることもできます。","当前版本":"現在のバージョン","当前保存的会话不在最新列表中，请重新选择一个会话后再保存。":"現在保存されている会話は最新の一覧にありません。会話を選択し直してから保存してください。","当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。":"現在は HTTPS の安全なページではないため、ブラウザはウェブページからの直接のマイク使用を許可しません。「話す」をタップするとスマートフォンのレコーダーを呼び出せます。HTTPS でページを開けば、リアルタイムに直接マイクを使用できます。","当前环境不能播放音频。":"現在の環境では音声を再生できません。","当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。":"現在のブラウザはリアルタイムのマイク処理に対応していません。マイクを使用できるページに切り替えてください。","当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。":"現在は HTTP の LAN ページのため、ブラウザはウェブページからスマートフォンのマイクを直接使用することを許可しません。プラグインの HTTPS セキュアエントリを開いてください。安全なページでは直接マイクを使用でき、カメラは起動されず、動画の録画も不要です。","当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。":"現在は HTTP ページです：HTTPS セキュアエントリから直接マイクを使用するか、システムの録音ファイルを選択してください。","当前页面不允许使用麦克风。":"現在のページではマイクを使用できません。","当前预览风格：":"現在のプレビュースタイル：","等待回应":"応答待ち","等待回应进度":"応答待ちの進捗","点 Star 支持作者":"Star で作者を応援","点按说话":"タップして話す","点击部署本地 SenseVoice 模型":"クリックしてローカル SenseVoice モデルをデプロイ","点击选择会话工作区位置":"クリックして会話ワークスペースの場所を選択","点一下说话":"ワンタップで話す","读取部署进度失败":"デプロイ進捗の読み取りに失敗しました","读取设置失败：{reason}":"設定の読み込みに失敗しました：{reason}","读取文件":"ファイルを読み込む","读取中…":"読み込み中…","对话会话":"会話セッション","风格预览加载失败：{reason}":"スタイルプレビューの読み込みに失敗しました：{reason}","复制链接":"リンクをコピー","复制失败，请手动复制下面的手机访问链接":"コピーに失敗しました。下のスマートフォン用アクセスリンクを手動でコピーしてください","感谢下载 :D    ——Depthinker":"ダウンロードありがとうございます :D    ——Depthinker","更新成功":"更新に成功しました","更新没有完成。":"更新が完了しませんでした。","更新失败":"更新に失敗しました","更新提示":"更新のお知らせ","更新中…":"更新中…","工作区：{title}":"ワークスペース：{title}","固定 off":"off に固定","挂断":"終了","挂断电话":"通話を終了","挂断音":"通話終了音","挂断中…":"切断中…","关闭":"閉じる","关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。":"閉じるか読み込みに失敗した場合は静止立ち絵を表示します。通話には影響しません。デスクトップでは 2048 クラスのテクスチャキャッシュを使用します。","关闭语音通话":"音声通話を閉じる","关于":"このプラグインについて","还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。":"まだカードがありません。その日に実際の会話があると、22:00 に最初の 1 枚が自動生成されます。上の「今日のカードを生成または更新」をクリックしても生成できます。","还没有可用工作区，请先在 DSH 中添加工作区。":"利用できるワークスペースがまだありません。先に DSH でワークスペースを追加してください。","韩语":"韓国語","合成输出的语言":"合成音声の出力言語","恢复默认":"デフォルトに戻す","恢复默认记忆？":"デフォルトの記憶に戻しますか？","恢复前请确认":"復元前の確認","恢复修改":"変更を元に戻す","回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。":"回答は送信した文字数に応じて課金され、最終的な料金は DeepSeek 公式の請求金額に従います。","回应进度收尾":"応答進捗（終了）","会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。":"現在の記憶ファイルを初期テンプレートに戻します。手書きの記憶と自動記憶はすべて消去され、元に戻せません。","会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。":"このカードの PNG と SVG ファイルも削除され、今後自動で再生成されることはありません。今日のカードは「今日のカードを生成または更新」から手動で復元できます。削除後は元に戻せません。","几何大胆":"大胆な幾何学","记得在最下方保存通话设置":"一番下で通話設定を保存するのを忘れないでください","记忆":"記憶","记忆文件":"記憶ファイル","记忆文件内容":"記憶ファイルの内容","记忆已保存":"記憶を保存しました","记忆已恢复默认":"記憶をデフォルトに戻しました","继续用系统录音":"システム録音を続ける","加载本地识别模型":"ローカル認識モデルを読み込む","加载本地识别模型时失败，请重启 DSH 或重新部署。":"ローカル認識モデルの読み込みに失敗しました。DSH を再起動するか、再デプロイしてください。","检查本地运行环境":"ローカル実行環境を確認","检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。":"ローカル実行環境の確認に失敗しました。DSH の音声入力コンポーネントが利用可能であることを確認してから再試行してください。","检查麦克风权限后可以再试":"マイクの権限を確認してから再試行してください","角色载入中":"キャラクター読み込み中","接通中…":"接続中…","今日卡片已生成":"今日のカードを生成しました","仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me":"会話モードが Whale Voice Call の会話の通知のみをブロックします。対応ブロックプラグイン：dsh-notify-me","进行中":"進行中","鲸语来电":"Whale Voice Call","鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。":"Whale Voice Call モードでは、モデルは常に off 設定で動作し、応答の遅延と汎用的なアシスタント口調を抑えます。モデルメニューで設定を変更しても、ホストが即座に off に戻します。現在選択しているモデルは off に対応している必要があります（DeepSeek アカウントと公式ルートは対応しています）。","鲸语来电设置":"Whale Voice Call の設定","旧版本可能已经卸载，正在等待新版本或回滚完成。":"旧バージョンはすでにアンインストールされた可能性があります。新しいバージョンまたはロールバックの完了を待っています。","局域网模式：点“说话”打开手机录音器。":"LAN モード：「話す」をタップするとスマートフォンのレコーダーが開きます。","卡片":"カード","卡片风格":"カードのスタイル","卡片库":"カードライブラリ","卡片浏览":"カード一覧","卡片设置已保存":"カード設定を保存しました","卡片生成":"カード生成","卡片已删除":"カードを削除しました","开启后，为有对话的日期生成艺术卡片。":"オンにすると、会話のある日付にアートカードを生成します。","开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。":"オンにすると、TA はより人間に近い口語の短い文であなたと話します。テキストと通話の両方で有効になり、「ペルソナを保存」と一緒に保存されます。","开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。":"オンにすると、通話中に会話のテキストを一切表示せず、キャラクター、音声、ボタンのみを表示します。より実際のチャットに近い体験になります。記録は会話に書き込まれます。デフォルトはオフです。","开启卡片生成":"カード生成をオンにする","可更新":"更新可能","可更新 → {version}":"更新可能 → {version}","可更新（需市场安装）":"更新可能（マーケットプレイスからのインストールが必要）","可以选任意本机 .md / .markdown / .txt 文件":"このマシン上の任意の .md / .markdown / .txt ファイルを選択できます","拦截其它插件的弹窗提醒":"他のプラグインのポップアップ通知をブロック","蓝晒图鉴":"シアノタイプ図鑑","例如 C:\\Users\\你\\Documents\\记忆.md":"例：C:\\Users\\あなた\\Documents\\記憶.md","连接 DSH 主机失败：":"DSH ホストへの接続に失敗しました：","两下温暖的木质轻扣，干脆低调。":"温かみのある木を軽く 2 回ノックする、乾いた控えめな音。","浏览器无法解码这段录音：":"ブラウザがこの録音をデコードできません：","留空时提示用“对方”":"未入力時は「相手」と表示","六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。":"6 種類のオリジナルスタイルを固定サンプルデータでプレビューできます。選択して保存すると、新しいカードに選んだスタイルが適用されます。","录音太短了，没听清。":"録音が短すぎて聞き取れませんでした。","录音太长，请控制在一分半钟以内。":"録音が長すぎます。1 分 30 秒以内にしてください。","马来语":"マレー語","麦克风正被其他程序占用，或者暂时无法读取。":"マイクが他のプログラムで使用中か、一時的に読み取れません。","没能接通这通电话":"この通話を接続できませんでした","没听清，请再说一次。":"聞き取れませんでした。もう一度話してください。","没有可恢复的上一版，或本次恢复已经用过了":"復元できる前回の版がありません。または、今回の復元はすでに使用済みです","没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。":"マイクの権限が取得できませんでした。ブラウザまたはシステムの設定でマイクの使用を許可してから再試行してください。","没有找到本地语音识别服务":"ローカル音声認識サービスが見つかりません","没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。":"ローカル音声認識サービスが見つかりません。DSH の音声入力コンポーネントが有効になっているか確認してください。","没有找到可用的麦克风。":"使用できるマイクが見つかりません。","每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。":"毎日 22:00（パソコンのローカル時刻）に、Whale Voice Call プリセットで実際のやり取りがあった日付のカードを生成します。オフラインの場合、次回の起動時に作成します。スタイルを切り替えると既存カードの画像は再描画されますが、Diary は書き換えません。","模型「大肥鱼」已就绪{core}":"モデル「大肥鱼」の準備ができました{core}","模型不可用：{reason}":"モデルを利用できません：{reason}","模型服务器返回了错误{status}，请稍后再试。":"モデルサーバーからエラー{status}が返されました。しばらくしてから再試行してください。","模型请在所选会话中更换":"モデルは選択した会話の中で変更してください","默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。":"デフォルトは「暖かな木のノック」です。「ガラスの風鈴」に変更することもできます。保存すると、電話を切るときに再生されます。","默认说话方式":"デフォルトの話し方","霓虹猫_NeonNeko":"霓虹猫_NeonNeko","霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。":"ネオンの夕日、ヤシのシルエット、グリッドの地平線が描く 80 年代の未来。","你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。":"あなたと TA の音声は通常のメッセージとして会話に書き込まれ、通話のモデルはその会話で選択したモデルを引き継ぎます。","暖木轻扣（默认）":"暖かな木のノック（デフォルト）","普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。":"プルシアンブルーの感光紙、植物のネガ像、イタリックの学名が並ぶ博物図鑑。","普通话":"標準中国語","企业简洁风":"コーポレートクリーン","启用 Live2D 动画":"Live2D アニメーションを有効にする","强烈色块、几何形状与动态构图的展览海报。":"鮮烈な色面、幾何学的な形、動きのある構図の展覧会ポスター。","切换到这里时会自动读取":"このタブに切り替えると自動的に読み込みます","切换说话方式":"話し方を切り替える","切换说话方式：{mode}":"話し方を切り替える：{mode}","请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。":"DeepSeek アカウントにログインするか、DSH で有効な DeepSeek API Key を設定してから「再チェック」をクリックしてください。","请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。":"DeepSeek アカウントのログイン、API Key、アカウント残高を確認してから「再チェック」をクリックしてください。","请稍后重试。":"しばらくしてから再試行してください。","请手动下载最新版本":"最新バージョンを手動でダウンロードしてください","取消":"キャンセル","确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。":"確認すると、ワンクリックで会話を新規作成し、ペルソナに従って対話を開始します。ほかの設定の調整が済んでいることを確認してください。","确认恢复":"復元を確認","确认恢复默认记忆":"デフォルトの記憶への復元を確認","确认删除":"削除を確認","确认删除卡片":"カードの削除を確認","确认新建":"新規作成を確認","确认新建会话":"会話の新規作成を確認","人设":"ペルソナ","人设提示词":"ペルソナのプロンプト","人设已保存，将在下一次通话生效":"ペルソナを保存しました。次の通話から反映されます","日本語":"日本語","日语":"日本語","若单独选定其中一种语言，则AI仅能回答该限定语言。":"特定の言語を 1 つ選択すると、AI はその言語でのみ回答します。","扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。":"走査線、色ズレ、ノイズ、ビデオテープの OSD が生む 80/90 年代の映像。","删除":"削除","删除 {date} 的卡片":"{date} のカードを削除","删除 {date} 的卡片？":"{date} のカードを削除しますか？","删除前请确认":"削除前の確認","上善无形":"上善无形","上一张":"前へ","上一张（更早）":"前へ（より古い）","尚未部署":"未デプロイ","尚未刷新":"未更新","稍后再说":"あとで","设置还在读取，请稍候。":"設定を読み込んでいます。しばらくお待ちください。","设置已保存":"設定を保存しました","深色毛玻璃、多层灰面板与克制的系统蓝点缀。":"ダークなすりガラス、多層のグレーパネル、控えめなシステムブルーのアクセント。","神宫凉子":"神宫凉子","生成或刷新今日卡片":"今日のカードを生成または更新","声音与语言":"音声と言語","失败":"失敗","识别词表":"認識語彙表","识别中…":"認識中…","试听":"試聴","手动下载":"手動ダウンロード","手机 HTTPS 入口还在准备，请稍后再试":"スマートフォン用 HTTPS エントリを準備中です。しばらくしてから再試行してください","手机访问":"スマートフォンからのアクセス","手机访问-点击复制链接":"スマートフォンからのアクセス - クリックしてリンクをコピー","手机访问未就绪，点击下载最新版 dsh-pocket":"スマートフォンからのアクセスは未準備です。クリックして dsh-pocket の最新版をダウンロード","手机开麦需要安全页面":"スマートフォンでのマイク使用には安全なページが必要です","手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。":"スマートフォンではデフォルトで Live2D を読み込みます。読み込み前に WebGL2 とテクスチャの上限を検出し、条件を満たさない場合は自動的に静止立ち絵へフォールバックします。スマートフォンでは 1024 クラスのテクスチャキャッシュを使用します。","手机上允许 Live2D":"スマートフォンで Live2D を許可","刷新会话列表":"会話一覧を更新","刷新页面":"ページを更新","刷新中…":"更新中…","思考档位固定为关闭（off）":"思考レベルはオフ（off）に固定","思考中…":"思考中…","泰语":"タイ語","贴图预加载":"テクスチャのプリロード","通过 DSH 更新到 {version}":"DSH 経由で {version} に更新","通话计时":"通話タイマー","通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。":"通話中はウェブ検索と検索結果のウェブページを開くことだけが許可されます。ファイルの読み書き、ターミナル、デスクトップ操作、ブラウザ操作、サブエージェント、その他のプラグインツールは常に禁止されており、ここでは有効にできません。高度な技術的詳細はプラグインの説明を参照してください。","通话能力":"通話機能","通话设置已保存":"通話設定を保存しました","通话文字":"通話テキスト","通话已结束":"通話は終了しました","通话已经结束，请重新拨打。":"通話はすでに終了しています。もう一度発信してください。","通话与声音":"通話と音声","通话中隐藏说话内容":"通話中は発話内容を隠す","网络连接中断了，请检查网络后重试。":"ネットワーク接続が切断されました。ネットワークを確認してから再試行してください。","未命名会话":"無題の会話","未知错误":"不明なエラー","未知模型":"不明なモデル","文件路径":"ファイルパス","文件已存在":"ファイルはすでに存在します","纹理预热":"テクスチャのウォームアップ","我在听…":"聞いています…","无法解析模型下载地址，请检查 DNS 或网络设置后重试。":"モデルのダウンロード先を解析できません。DNS またはネットワーク設定を確認してから再試行してください。","无法启动本地语音模型部署":"ローカル音声モデルのデプロイを開始できません","系统录音":"システム録音","下一张":"次へ","下一张（更新）":"次へ（新しい）","下载 dsh-pocket 失败：{reason}":"dsh-pocket のダウンロードに失敗しました：{reason}","下载 PNG":"PNG をダウンロード","下载 SVG":"SVG をダウンロード","下载「{label}」失败：{reason}":"「{label}」のダウンロードに失敗しました：{reason}","下载超时了，请检查网络后重试。":"ダウンロードがタイムアウトしました。ネットワークを確認してから再試行してください。","下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。":"ダウンロード先の HTTPS 証明書の検証に失敗しました。システム時刻、プロキシ、証明書の設定を確認してから再試行してください。","下载的模型文件校验失败，可能没有下载完整，请重试。":"ダウンロードしたモデルファイルの検証に失敗しました。ダウンロードが不完全な可能性があります。再試行してください。","下载模型时发生未知错误，请检查网络后再试。":"モデルのダウンロード中に不明なエラーが発生しました。ネットワークを確認してから再試行してください。","向右滑或按 ‹ 查看更早的卡片":"右にスワイプするか ‹ を押して、より古いカードを表示","像人类一样说口语化的短句":"人間のように口語的な短い文で話す","校验本地模型资源时失败，请重试。":"ローカルモデルリソースの検証に失敗しました。再試行してください。","校验识别资源":"認識リソースを検証","写下你希望 TA 在通话里保持的身份、性格与说话方式。":"通話の中で TA に保ってほしい役柄、性格、話し方を書いてください。","新建会话":"会話を新規作成","新建鲸语来电会话":"Whale Voice Call の会話を新規作成","新文件：保存后创建":"新規ファイル：保存すると作成されます","需要重新选择":"再選択が必要です","选择录音文件":"録音ファイルを選択","选择通话会话":"通話する会話を選択","已安装 {version}。请刷新页面以加载新版本。":"{version} をインストールしました。新しいバージョンを読み込むにはページを更新してください。","已撤销最近一次自动记忆更新":"最近の自動記憶更新を取り消しました","已打开 dsh-pocket 最新版下载页":"dsh-pocket の最新版ダウンロードページを開きました","已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）":"dsh-pocket の LAN リンクをコピーしました（HTTP エントリです。ウェブページでマイクを使う場合は HTTPS に切り替えてください）","已复制手机访问 HTTPS 链接":"スマートフォン用の HTTPS リンクをコピーしました","已挂断":"通話を終了しました","已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。":"dsh-pocket は検出されましたが、ローカル HTTPS エントリはまだ準備中です。更新してもアドレスが表示されない場合は、dsh-pocket が実行中であることを確認してください。バッジをクリックして dsh-pocket の LAN リンク（HTTP エントリ）をコピーするか、LAN エントリのシステムレコーダーを引き続き使用することもできます。","已静音":"ミュート中","已取消":"キャンセルしました","已填入默认人设，点“保存人设”后生效":"デフォルトのペルソナを入力しました。「ペルソナを保存」をクリックすると反映されます","已填入上一版人设，点“保存人设”后生效":"前回のペルソナを入力しました。「ペルソナを保存」をクリックすると反映されます","已完成":"完了","已下载 {done}{total}":"ダウンロード済み {done}{total}","已新建鲸语来电会话":"Whale Voice Call の会話を作成しました","已新建鲸语来电会话并发送 Hi":"Whale Voice Call の会話を作成し、Hi を送信しました","已用时 {seconds} 秒":"経過時間 {seconds} 秒","已重新检查，仍未检测到可用的 DeepSeek 云端凭据。":"再チェックしましたが、利用可能な DeepSeek クラウドの認証情報はまだ検出されませんでした。","印尼语":"インドネシア語","英语":"英語","用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。":"スマートフォンのブラウザで下の HTTPS アドレスを開くと、ウェブページから直接マイクを使用できます。初回にローカル証明書が信頼されていないという警告が表示された場合は、「続行/詳細を表示してアクセス」を選択してください。その後は同じ設定を繰り返す必要はありません。","用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。":"沈黙時のプロンプトで、あなたを何と呼ぶかに使います。空欄の場合は「相手」と表示されます。TA は記憶から呼び方を判断できます。","有可用更新":"利用可能な更新があります","语音检测模型":"音声検出モデル","语音通话":"音声通話","粤语":"広東語","越南语":"ベトナム語","粵語":"粵語","允许联网搜索并打开结果网页":"ウェブ検索と検索結果のウェブページを開くことを許可","在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。":"通話中に大肥鱼を表示します。モデルはプラグインに同梱されていますが、Live2D Core はプラグインには含まれていません。","这个浏览器不支持音频解码，请改用文字输入。":"このブラウザは音声のデコードに対応していません。テキスト入力に切り替えてください。","正在读取工作区列表…":"ワークスペース一覧を読み込み中…","正在读取记忆文件…":"記憶ファイルを読み込み中…","正在读取鲸语来电设置…":"Whale Voice Call の設定を読み込み中…","正在更新鲸语来电":"Whale Voice Call を更新中","正在挂断…":"通話を切断中…","正在恢复…":"復元中…","正在加载本地识别模型…":"ローカル認識モデルを読み込み中…","正在检查本地运行环境…":"ローカル実行環境を確認中…","正在接通…":"接続中…","正在启动部署…":"デプロイを開始中…","正在取消部署…":"デプロイをキャンセル中…","正在确认更新结果…":"更新結果を確認中…","正在删除…":"削除中…","正在生成风格预览…":"スタイルプレビューを生成中…","正在说话…":"話しています…","正在听 · 点按结束":"聞き取り中 · タップして終了","正在听，再点一下结束":"聞き取り中です。もう一度タップすると終了します","正在听…":"聞き取り中…","正在听懂你的话…":"あなたの言葉を認識中…","正在下载「{name}」…":"「{name}」をダウンロード中…","正在下载本地语音模型…":"ローカル音声モデルをダウンロード中…","正在写 Diary…":"Diary を書き込み中…","正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。":"旧バージョンをアンインストールして {target} をインストールしています。インストールには時間がかかる場合があります。ページを閉じたり更新したりしないでください。","正在新建…":"新規作成中…","正在准备本地语音模型…":"ローカル音声モデルを準備中…","知道了":"わかりました","只给 TA 的人设":"TA 専用のペルソナ","重试":"再試行","重试部署":"デプロイを再試行","重新检查":"再チェック","重新检查失败：{reason}":"再チェックに失敗しました：{reason}","重新载入":"再読み込み","主机返回了无法解析的响应":"ホストから解析できない応答が返されました","专业、清晰、可信赖的企业报告版式。":"プロフェッショナルで明快、信頼感のある企業レポートのレイアウト。","准备 SenseVoice 模型":"SenseVoice モデルを準備","准备本地识别资源":"ローカル認識リソースを準備","准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。":"ローカル音声モデルの準備に失敗しました。ネットワーク接続とディスクの空き容量を確認してから再試行してください。","准备语音检测模型":"音声検出モデルを準備","自动（跟随对话）":"自動（会話に合わせる）","自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。":"自動記憶エリア {count} 件。編集している間にファイルが自動更新されたり別の場所で変更されたりした場合、保存時に競合が通知され、最新の内容が読み込まれます。","自动免提":"自動ハンズフリー","自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。":"自動ハンズフリーは話し終えると自動で送信します。タップして話す場合は、文ごとにタップして開始と終了を行います。通話画面ではいつでも切り替えられます。","最近刷新：{time}":"最近の更新：{time}","左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。":"左右にスワイプすると過去のカードを表示できます。デスクトップでは下の矢印を使えます。各カードはこのマシンに PNG と SVG で保存されます。","AI 说话中":"AI が発話中","AI娘形象来源":"AI 娘のビジュアル出典","B站主页":"Bilibili のプロフィール","DeepSeek 合成 就绪":"DeepSeek 合成 準備完了","DeepSeek 合成 未就绪 | 查看原因":"DeepSeek 合成 未準備 | 原因を確認","DeepSeek 合成目前提供两种音色":"DeepSeek 合成では現在 2 種類の音色を提供しています","DeepSeek 云端合成还没有就绪":"DeepSeek クラウド合成はまだ準備できていません","DeepSeek 云端合成已就绪":"DeepSeek クラウド合成の準備ができました","DSH 主机返回 HTTP ":"DSH ホストが返した HTTP ","dsh-pocket 已安装":"dsh-pocket はインストール済みです","dsh-pocket 已下载，手机访问已就绪":"dsh-pocket をダウンロードしました。スマートフォンからのアクセスの準備ができました","dsh-pocket 已下载，重启 DSH 后生效":"dsh-pocket をダウンロードしました。DSH を再起動すると有効になります","HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。":"HTTP の LAN エントリでは直接マイクを使用できません。通話を開くと HTTPS セキュアエントリへの切り替えが案内され、カメラは起動されません。HTTPS がすぐに使えない場合は、システムの録音ファイルを選択することもできます。","Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。":"Live2D モデリング：霓虹猫_NeonNeko\nモデル公開：神宫凉子の無料配布モデル。\nモデルは作者の許可を得て、プラグインのオープンソースリポジトリに同梱されています。","Live2D 角色":"Live2D キャラクター","Live2D 贴图加载失败":"Live2D テクスチャの読み込みに失敗しました","Live2D 未能加载：":"Live2D を読み込めませんでした：","Live2D 渲染组件不完整":"Live2D レンダリングコンポーネントが不完全です","Live2D 渲染组件未就绪":"Live2D レンダリングコンポーネントの準備ができていません","Live2D 资源返回 HTTP ":"Live2D リソースが返した HTTP ","Live2D 组件加载超时":"Live2D コンポーネントの読み込みがタイムアウトしました","Live2D 组件加载失败":"Live2D コンポーネントの読み込みに失敗しました","Live2D Core 未就绪":"Live2D Core の準備ができていません","Live2D模型作者":"Live2D モデルの作者","macOS 毛玻璃":"macOS すりガラス","Outrun 复古未来":"Outrun レトロフューチャー","SenseVoice 本地模型部署":"SenseVoice ローカルモデルのデプロイ","SenseVoice 就绪":"SenseVoice 準備完了","SenseVoice 未就绪 | 点击部署":"SenseVoice 未準備 | クリックしてデプロイ","SenseVoice 语音识别模型":"SenseVoice 音声認識モデル","SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。":"SenseVoice がローカルであなたの言葉を理解し、DeepSeek クラウドが回答を音声にします。","SenseVoice 准备中…":"SenseVoice 準備中…","Stella · 女声（默认）":"Stella · 女性ボイス（デフォルト）","TA 的声音":"TA の声","TA 怎么称呼你":"TA からの呼び方","Tide · 男声":"Tide · 男性ボイス","VHS 美学":"VHS 美学","AI 文件读取":"AI のファイル読み取り","允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。":"AI が必要なときに読み取り専用ツールを自分で使ってテキストを確認したり、ディレクトリ内のファイル名を一覧したりできます。ファイルの作成・変更・削除はできません。既定では現在のセッションのワークスペース内だけにアクセスできます。","禁止":"禁止","仅工作区":"ワークスペースのみ","指定文件夹":"指定フォルダー","完全允许":"すべて許可","指定文件夹路径":"指定フォルダーのパス","例如 D:\\Documents\\资料":"例：D:\\Documents\\資料","仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。":"このフォルダー内のファイルとディレクトリだけを読み取り・一覧表示できます。絶対パスを入力してください（~ で始めることもできます）。保存時にフォルダーの存在を確認します。","选择“指定文件夹”时，请填写文件夹路径":"「指定フォルダー」を選んだときはフォルダーのパスを入力してください","通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。":"通話とテキストモードでは、ウェブ検索と検索結果ページを開くことだけが許可されます。ターミナル、デスクトップ操作、ブラウザー操作、サブエージェント、その他のプラグインツールは常に禁止されます。ファイルは下の設定に従って読み取り専用でのみ利用でき、変更はできません。","正在选择更新渠道…":"更新チャネルを選択しています…","正在检查更新…":"更新を確認しています…","正在卸载旧版本…":"旧バージョンをアンインストールしています…","正在安装新版本…":"新しいバージョンをインストールしています…","更新失败，正在恢复旧版本…":"更新に失敗しました。旧バージョンを復元しています…","npm 官方源":"npm 公式レジストリ","npmmirror 镜像":"npmmirror ミラー","正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。":"{target} へバックグラウンドで更新中です。DSH は引き続き操作できます。この通知を隠しても更新は中断されません。","后台更新中，可以继续操作；隐藏提示不会中断更新。":"バックグラウンドで更新中です。引き続き操作できます。この通知を隠しても更新は中断されません。","更新渠道：{channel}":"更新チャネル：{channel}","隐藏":"隠す","更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。":"更新が完了せず、旧バージョンのまま使用しています。再試行するか、最新バージョンを手動でダウンロードしてください。","已复制链接":"リンクをコピーしました","安装成功":"インストールに成功しました","安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。":"インストール後に dsh-purge が検出されませんでした。プラグイン一覧を更新するか、DSH を再起動してください。","已开启":"オン","正在开启…":"オンにしています…","未开启":"オフ","检测本机是否已安装 dsh-pocket，未安装时可一键下载。":"このマシンに dsh-pocket がインストールされているかを検出します。未インストールの場合はワンクリックでダウンロードできます。","未检测到 dsh-pocket":"dsh-pocket が検出されません","正在下载…":"ダウンロード中…","一键下载":"ワンクリックでダウンロード","重新检测":"再検出","局域网与公网访问":"LAN アクセスとパブリックアクセス","请先安装并启用 dsh-pocket。":"先に dsh-pocket をインストールして有効にしてください。","局域网访问":"LAN アクセス","dsh-pocket 局域网地址":"dsh-pocket の LAN アドレス","本地 HTTPS 入口":"ローカル HTTPS エントリ","局域网访问已开启":"LAN アクセスはオンになっています","请在 dsh-pocket 设置中开启局域网访问。":"dsh-pocket の設定で LAN アクセスをオンにしてください。","公网访问":"パブリックアクセス","公网访问地址":"パブリックアクセスアドレス","公网访问已开启":"パブリックアクセスはオンになっています","公网访问正在开启，请稍候。":"パブリックアクセスをオンにしています。しばらくお待ちください。","请在 dsh-pocket 设置中开启公网访问。":"dsh-pocket の設定でパブリックアクセスをオンにしてください。","正在下载 dsh-purge…":"dsh-purge をダウンロードしています…","正在安装 dsh-purge…":"dsh-purge をインストールしています…","正在获取 dsh-purge 版本信息…":"dsh-purge のバージョン情報を取得しています…","聊天优化":"チャット最適化","安装 dsh-purge":"dsh-purge をインストール","检测到本机已安装\"dsh-purge Community\"":"このマシンには「dsh-purge Community」がインストールされています","请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设":"Purge プラグインの設定にある「プリセット-適用範囲」で「すべてのプリセット」を選択するか、ホワイトリストモードで「Whale Voice Call」プリセットにチェックを入れてください。","若需继续，请在下方输入“我清楚我在做什么”。":"続ける場合は、下の入力欄に「我清楚我在做什么」と入力してください。","来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险":"Depthinker より：テキストを入力して確認すると、外部プラグイン「dsh-purge」が自動でダウンロードされます。このプラグインはあなたの DSH ホスト本体を書き換え、モデルの確認と制限をシステム的に取り除きます。ダウンロードする前に、自分が何をしているのかを必ず理解してください。この文の意味が分からない場合は、キャンセルを選択してください。不要なリスクを冒す必要はありません。","我清楚我在做什么":"我清楚我在做什么","安装中…":"インストール中…","确认并下载":"確認してダウンロード","恢复模式":"復元モード","把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。":"既存のホエール音声通話セッションを他のセッションモードに切り戻します。復元すると思考レベルのロックが解除され、既定で Max に戻ります。ホエール音声通話モードでは引き続き off に固定されます。","鲸语来电会话":"ホエール音声通話セッション","— 请选择鲸语来电会话 —":"— ホエール音声通話セッションを選択してください —","恢复到":"復元先","恢复中…":"復元中…","未找到鲸语来电会话":"ホエール音声通話セッションが見つかりません","当前 DSH 没有可恢复的会话模式":"現在の DSH に復元可能なセッションモードはありません","已恢复为 {mode}，思考等级已解除锁定并调回 {effort}":"{mode} に復元しました。思考レベルのロックを解除し、{effort} に戻しました。","已恢复为 {mode}，思考等级已解除锁定":"{mode} に復元しました。思考レベルのロックを解除しました。","传统模式":"レガシーモード","聊天模式":"チャットモード","智能体模式":"エージェントモード","极简模式":"ミニマルモード"},"es":{" · 运行中":" · En ejecución"," · Core 将在首次加载时获取":" · Core se obtendrá en la primera carga"," · Core 已缓存":" · Core en caché"," · Diary 待补":" · Diary pendiente","— 请选择要通话的会话 —":"— Elige la sesión con la que quieres hablar —","（原会话已不在列表中）":"(La sesión original ya no está en la lista)","{calls} · {count} 条消息{diary}":"{calls} · {count} mensajes{diary}","{count} 通电话":"{count} llamadas","{date} 艺术卡片":"Tarjeta artística de {date}","{style} 样例预览":"Vista previa de ejemplo de {style}","「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘":"«大肥鱼» no está disponible por ahora: WebGL2 no está listo; se muestra la ilustración estática","阿拉伯语":"Árabe","安装步骤":"Pasos de instalación","安装失败":"Error de instalación","把默认人设填入编辑框，保存后才生效":"Rellena el cuadro de edición con la persona predeterminada; surtirá efecto al guardar","把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效":"Rellena el cuadro de edición con la persona guardada anteriormente; tras rellenarlo, el botón se desactivará y surtirá efecto al guardar","保存记忆":"Guardar memoria","保存卡片设置":"Guardar ajustes de tarjetas","保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。":"No se pudo escribir en el disco al guardar el modelo. Comprueba el espacio en disco y los permisos del directorio e inténtalo de nuevo.","保存人设":"Guardar persona","保存通话设置":"Guardar ajustes de llamada","保存中…":"Guardando…","本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。":"La entrada HTTPS local usa por defecto el puerto 3443 (si está ocupado, se pasa automáticamente al siguiente) y reenvía al puerto {port} de dsh-pocket en este equipo.","本地语音模型":"Modelo de voz local","本地语音模型部署":"Despliegue del modelo de voz local","本地语音模型部署进度":"Progreso del despliegue del modelo de voz local","本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。":"El despliegue del modelo de voz local no se completó. Comprueba la conexión de red y el espacio en disco e inténtalo de nuevo.","本地语音模型已就绪":"El modelo de voz local está listo","本地语音识别不可用":"Reconocimiento de voz local no disponible","本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。":"El reconocimiento de voz local no está disponible actualmente. Confirma que el componente de entrada de voz de DSH está activado.","本机未检测到 dsh-pocket，点击下载最新版":"No se detectó dsh-pocket en este equipo; haz clic para descargar la última versión","本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}":"dsh-pocket{version} está instalado en este equipo; haz clic para copiar el enlace de acceso desde el móvil{link}","编辑记忆":"Editar memoria","玻璃风铃":"Campanilla de vidrio","玻璃风铃下行散开，清透轻亮。":"Campanilla de vidrio que baja y se dispersa: clara, ligera y brillante.","部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。":"El despliegue no empezó. Puede que el componente de entrada de voz de DSH no responda; inténtalo de nuevo.","部署没有开始，请重试。":"El despliegue no empezó. Inténtalo de nuevo.","部署已取消":"Despliegue cancelado","部署已取消，可以重新部署。":"Despliegue cancelado; puedes volver a desplegarlo.","仓库内模型文件缺失。":"Faltan archivos del modelo en el repositorio.","操作失败":"La operación falló","插件作者：Depthinker":"Autor del plugin: Depthinker","查看 DeepSeek 云端合成未就绪的原因":"Ver por qué la síntesis en la nube de DeepSeek aún no está lista","查看手机访问说明":"Ver instrucciones de acceso desde el móvil","超时":"Tiempo agotado","撤销最近自动更新":"Deshacer la última actualización automática","纯文字":"Solo texto","打开 HTTPS 安全入口":"Abrir entrada segura HTTPS","待开始":"Pendiente","当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。":"La página HTTP actual no puede usar directamente el micrófono del móvil; usa la entrada segura HTTPS.","当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。":"El navegador no reconoce la página HTTPS actual como entorno seguro; puede que el certificado local aún no sea de confianza. Primero confía en el certificado o elige continuar en el navegador del móvil y actualiza la página; también puedes usar la entrada HTTPS de dsh-pocket.","当前版本":"Versión actual","当前保存的会话不在最新列表中，请重新选择一个会话后再保存。":"La sesión guardada ya no está en la lista más reciente. Elige otra sesión y vuelve a guardar.","当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。":"Esta página no es HTTPS segura, así que el navegador no permite usar el micrófono directamente desde la web; pulsa «Hablar» para abrir la grabadora del móvil, o abre la página por HTTPS para hablar en tiempo real.","当前环境不能播放音频。":"Este entorno no puede reproducir audio.","当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。":"Este navegador no admite el procesamiento del micrófono en tiempo real; usa una página que permita usar el micrófono.","当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。":"Esta es una página HTTP de la red local y el navegador no permite usar directamente el micrófono del móvil. Abre la entrada segura HTTPS del plugin; en una página segura podrás usar el micrófono directamente, sin abrir la cámara ni grabar vídeo.","当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。":"Estás en una página HTTP: usa la entrada segura HTTPS para hablar directamente, o elige un archivo de grabación del sistema.","当前页面不允许使用麦克风。":"Esta página no permite usar el micrófono.","当前预览风格：":"Estilo de vista previa actual:","等待回应":"Esperando respuesta","等待回应进度":"Progreso de espera de respuesta","点 Star 支持作者":"Dale a Star para apoyar al autor","点按说话":"Pulsa para hablar","点击部署本地 SenseVoice 模型":"Haz clic para desplegar el modelo local SenseVoice","点击选择会话工作区位置":"Haz clic para elegir la ubicación del espacio de trabajo de la sesión","点一下说话":"Pulsa una vez para hablar","读取部署进度失败":"No se pudo leer el progreso del despliegue","读取设置失败：{reason}":"No se pudo leer la configuración: {reason}","读取文件":"Leer archivo","读取中…":"Leyendo…","对话会话":"Sesión de conversación","风格预览加载失败：{reason}":"No se pudo cargar la vista previa del estilo: {reason}","复制链接":"Copiar enlace","复制失败，请手动复制下面的手机访问链接":"No se pudo copiar; copia manualmente el enlace de acceso desde el móvil que aparece abajo","感谢下载 :D    ——Depthinker":"¡Gracias por descargar! :D    ——Depthinker","更新成功":"Actualización completada","更新没有完成。":"La actualización no se completó.","更新失败":"Error de actualización","更新提示":"Aviso de actualización","更新中…":"Actualizando…","工作区：{title}":"Espacio de trabajo: {title}","固定 off":"Fijado en off","挂断":"Colgar","挂断电话":"Colgar la llamada","挂断音":"Sonido al colgar","挂断中…":"Colgando…","关闭":"Cerrar","关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。":"Si se desactiva o falla la carga, se muestra una ilustración estática sin afectar a la llamada. En escritorio se usa caché de texturas de nivel 2048.","关闭语音通话":"Cerrar la llamada de voz","关于":"Acerca de","还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。":"Aún no hay tarjetas. Cuando ese día tenga una conversación real, la primera se generará automáticamente a las 22:00; también puedes pulsar «Generar o actualizar la tarjeta de hoy» arriba.","还没有可用工作区，请先在 DSH 中添加工作区。":"Todavía no hay espacios de trabajo disponibles; añade primero uno en DSH.","韩语":"Coreano","合成输出的语言":"Idioma de la síntesis de salida","恢复默认":"Restaurar valores predeterminados","恢复默认记忆？":"¿Restaurar la memoria predeterminada?","恢复前请确认":"Confirma antes de restaurar","恢复修改":"Restaurar los cambios","回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。":"Las respuestas se facturan por carácter enviado; el precio final se rige por la factura oficial de DeepSeek.","回应进度收尾":"Cierre del progreso de respuesta","会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。":"Restaurará el archivo de memoria actual a la plantilla inicial; se borrarán tanto la memoria escrita a mano como la automática, y no se puede deshacer.","会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。":"También se eliminarán los archivos PNG y SVG de esta tarjeta y no se volverá a generar automáticamente; la tarjeta de hoy aún se puede recuperar a mano con «Generar o actualizar la tarjeta de hoy». Una vez eliminada no se podrá recuperar.","几何大胆":"Geométrico audaz","记得在最下方保存通话设置":"Recuerda guardar los ajustes de llamada al final","记忆":"Memoria","记忆文件":"Archivo de memoria","记忆文件内容":"Contenido del archivo de memoria","记忆已保存":"Memoria guardada","记忆已恢复默认":"Memoria restaurada a los valores predeterminados","继续用系统录音":"Seguir usando la grabación del sistema","加载本地识别模型":"Cargar el modelo de reconocimiento local","加载本地识别模型时失败，请重启 DSH 或重新部署。":"No se pudo cargar el modelo de reconocimiento local. Reinicia DSH o vuelve a desplegarlo.","检查本地运行环境":"Comprobar el entorno de ejecución local","检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。":"No se pudo comprobar el entorno de ejecución local. Confirma que el componente de entrada de voz de DSH está disponible e inténtalo de nuevo.","检查麦克风权限后可以再试":"Revisa los permisos del micrófono e inténtalo de nuevo","角色载入中":"Cargando el personaje","接通中…":"Conectando…","今日卡片已生成":"Tarjeta de hoy generada","仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me":"Solo intercepta las notificaciones de las sesiones en modo Whale Voice Call; admite la interceptación del plugin dsh-notify-me","进行中":"En curso","鲸语来电":"Whale Voice Call","鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。":"En el modo Whale Voice Call, el modelo funciona siempre en el nivel off, lo que reduce la latencia de respuesta y el tono de asistente genérico. Si cambias el nivel en el menú del modelo, el host lo vuelve a poner en off al instante; el modelo seleccionado debe admitir off (las cuentas de DeepSeek y el enrutamiento oficial lo admiten).","鲸语来电设置":"Ajustes de Whale Voice Call","旧版本可能已经卸载，正在等待新版本或回滚完成。":"Puede que la versión anterior ya se haya desinstalado; se espera a la nueva versión o a que termine la reversión.","局域网模式：点“说话”打开手机录音器。":"Modo de red local: pulsa «Hablar» para abrir la grabadora del móvil.","卡片":"Tarjetas","卡片风格":"Estilo de tarjeta","卡片库":"Biblioteca de tarjetas","卡片浏览":"Explorar tarjetas","卡片设置已保存":"Ajustes de tarjetas guardados","卡片生成":"Generación de tarjetas","卡片已删除":"Tarjeta eliminada","开启后，为有对话的日期生成艺术卡片。":"Si se activa, genera tarjetas artísticas para los días con conversación.","开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。":"Si se activa, TA te hablará con frases coloquiales más humanas, tanto por texto como en llamada; se guarda junto con «Guardar persona».","开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。":"Si se activa, durante la llamada no se muestra ningún texto de la conversación, solo el personaje, el audio y los botones, como en un chat real; el registro se sigue guardando en la sesión. Desactivado por defecto.","开启卡片生成":"Activar generación de tarjetas","可更新":"Actualización disponible","可更新 → {version}":"Actualización disponible → {version}","可更新（需市场安装）":"Actualización disponible (requiere instalarla desde el mercado)","可以选任意本机 .md / .markdown / .txt 文件":"Puedes elegir cualquier archivo local .md / .markdown / .txt","拦截其它插件的弹窗提醒":"Interceptar las ventanas emergentes de otros plugins","蓝晒图鉴":"Atlas de cianotipia","例如 C:\\Users\\你\\Documents\\记忆.md":"p. ej. C:\\Users\\TuUsuario\\Documents\\memoria.md","连接 DSH 主机失败：":"No se pudo conectar con el host de DSH: ","两下温暖的木质轻扣，干脆低调。":"Dos golpecitos cálidos en madera, secos y discretos.","浏览器无法解码这段录音：":"El navegador no puede decodificar esta grabación: ","留空时提示用“对方”":"Si se deja vacío, el aviso usa «la otra persona»","六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。":"Seis estilos originales con vista previa de datos de ejemplo; al elegir y guardar uno, las tarjetas nuevas usarán ese estilo.","录音太短了，没听清。":"La grabación es demasiado corta; no se entendió.","录音太长，请控制在一分半钟以内。":"La grabación es demasiado larga; limítala a minuto y medio.","马来语":"Malayo","麦克风正被其他程序占用，或者暂时无法读取。":"Otro programa está usando el micrófono o no se puede leer por ahora.","没能接通这通电话":"No se pudo conectar la llamada","没听清，请再说一次。":"No se entendió; repítelo, por favor.","没有可恢复的上一版，或本次恢复已经用过了":"No hay una versión anterior que restaurar o ya se usó esta restauración","没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。":"No se concedió permiso para usar el micrófono. Permítelo en el navegador o en los ajustes del sistema e inténtalo de nuevo.","没有找到本地语音识别服务":"No se encontró el servicio de reconocimiento de voz local","没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。":"No se encontró el servicio de reconocimiento de voz local. Confirma que el componente de entrada de voz de DSH está activado.","没有找到可用的麦克风。":"No se encontró ningún micrófono disponible.","每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。":"Se genera cada día a las 22:00 (hora local del equipo) para los días con conversación real en el preset Whale Voice Call; si estás sin conexión, se completa en el siguiente inicio. Cambiar de estilo vuelve a dibujar la imagen de las tarjetas existentes; Diary no se reescribe.","模型「大肥鱼」已就绪{core}":"El modelo «大肥鱼» está listo{core}","模型不可用：{reason}":"Modelo no disponible: {reason}","模型服务器返回了错误{status}，请稍后再试。":"El servidor del modelo devolvió el error {status}; inténtalo de nuevo más tarde.","模型请在所选会话中更换":"Cambia el modelo en la sesión seleccionada","默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。":"Por defecto, «Toque cálido de madera»; también puedes cambiarlo por «Campanilla de vidrio». Se reproduce al colgar tras guardar.","默认说话方式":"Modo de habla predeterminado","霓虹猫_NeonNeko":"霓虹猫_NeonNeko","霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。":"Un futuro de los 80 con atardecer de neón, siluetas de palmeras y horizonte de rejilla.","你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。":"Tu voz y la de TA se escriben en la sesión como mensajes normales; la llamada usa el mismo modelo seleccionado en esa sesión.","暖木轻扣（默认）":"Toque cálido de madera (predeterminado)","普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。":"Atlas naturalista de papel fotosensible azul de Prusia, negativos botánicos y nombres científicos en cursiva.","普通话":"Mandarín","企业简洁风":"Corporativo sobrio","启用 Live2D 动画":"Activar animación Live2D","强烈色块、几何形状与动态构图的展览海报。":"Cartel de exposición con bloques de color intensos, formas geométricas y composición dinámica.","切换到这里时会自动读取":"Se lee automáticamente al cambiar a esta pestaña","切换说话方式":"Cambiar modo de habla","切换说话方式：{mode}":"Cambiar modo de habla: {mode}","请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。":"Inicia sesión en tu cuenta de DeepSeek o configura una API Key de DeepSeek válida en DSH y, después, haz clic en «Volver a comprobar».","请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。":"Revisa el inicio de sesión en tu cuenta de DeepSeek, la API Key y el saldo de la cuenta y, después, haz clic en «Volver a comprobar».","请稍后重试。":"Inténtalo de nuevo más tarde.","请手动下载最新版本":"Descarga manualmente la última versión","取消":"Cancelar","确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。":"Al confirmar se creará una sesión con un solo clic y se iniciará la conversación según la persona; asegúrate de haber ajustado ya los demás ajustes.","确认恢复":"Confirmar restauración","确认恢复默认记忆":"Confirmar restauración de la memoria predeterminada","确认删除":"Confirmar eliminación","确认删除卡片":"Confirmar eliminación de la tarjeta","确认新建":"Confirmar creación","确认新建会话":"Confirmar creación de la sesión","人设":"Persona","人设提示词":"Prompt de la persona","人设已保存，将在下一次通话生效":"Persona guardada; se aplicará en la próxima llamada","日本語":"日本語","日语":"Japonés","若单独选定其中一种语言，则AI仅能回答该限定语言。":"Si se elige un solo idioma, la IA solo podrá responder en ese idioma.","扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。":"Imágenes de los años 80 y 90 con líneas de barrido, aberración cromática, ruido y OSD de cinta de vídeo.","删除":"Eliminar","删除 {date} 的卡片":"Eliminar la tarjeta de {date}","删除 {date} 的卡片？":"¿Eliminar la tarjeta de {date}?","删除前请确认":"Confirma antes de eliminar","上善无形":"上善无形","上一张":"Anterior","上一张（更早）":"Anterior (más antigua)","尚未部署":"Sin desplegar","尚未刷新":"Aún sin actualizar","稍后再说":"Más tarde","设置还在读取，请稍候。":"Aún se está leyendo la configuración; espera un momento.","设置已保存":"Ajustes guardados","深色毛玻璃、多层灰面板与克制的系统蓝点缀。":"Cristal esmerilado oscuro, paneles grises en capas y toques contenidos de azul del sistema.","神宫凉子":"神宫凉子","生成或刷新今日卡片":"Generar o actualizar la tarjeta de hoy","声音与语言":"Voz e idioma","失败":"Error","识别词表":"Vocabulario de reconocimiento","识别中…":"Reconociendo…","试听":"Escuchar","手动下载":"Descargar manualmente","手机 HTTPS 入口还在准备，请稍后再试":"La entrada HTTPS para móvil aún se está preparando; inténtalo de nuevo más tarde","手机访问":"Acceso desde el móvil","手机访问-点击复制链接":"Acceso desde el móvil: haz clic para copiar el enlace","手机访问未就绪，点击下载最新版 dsh-pocket":"El acceso desde el móvil no está listo; haz clic para descargar la última versión de dsh-pocket","手机开麦需要安全页面":"Para usar el micrófono en el móvil hace falta una página segura","手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。":"En el móvil Live2D se carga por defecto; antes de cargar se comprueban WebGL2 y el límite de texturas, y si no se cumplen se usa la ilustración estática. En el móvil se usa caché de texturas de nivel 1024.","手机上允许 Live2D":"Permitir Live2D en el móvil","刷新会话列表":"Actualizar la lista de sesiones","刷新页面":"Actualizar la página","刷新中…":"Actualizando…","思考档位固定为关闭（off）":"El nivel de razonamiento está fijado en off","思考中…":"Pensando…","泰语":"Tailandés","贴图预加载":"Precarga de texturas","通过 DSH 更新到 {version}":"Actualizar a {version} mediante DSH","通话计时":"Duración de la llamada","通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。":"Durante la llamada solo se permite buscar en internet y abrir las páginas de los resultados. Leer y escribir archivos, la terminal, el control del escritorio, la navegación, los subagentes y las herramientas de otros plugins están siempre prohibidos y no se pueden activar aquí; consulta la documentación del plugin para los detalles técnicos avanzados.","通话能力":"Capacidades de la llamada","通话设置已保存":"Ajustes de llamada guardados","通话文字":"Texto de la llamada","通话已结束":"La llamada ha terminado","通话已经结束，请重新拨打。":"La llamada ya terminó; vuelve a marcar.","通话与声音":"Llamada y voz","通话中隐藏说话内容":"Ocultar el contenido hablado durante la llamada","网络连接中断了，请检查网络后重试。":"Se interrumpió la conexión de red; compruébala e inténtalo de nuevo.","未命名会话":"Sesión sin título","未知错误":"Error desconocido","未知模型":"Modelo desconocido","文件路径":"Ruta del archivo","文件已存在":"El archivo ya existe","纹理预热":"Precalentamiento de texturas","我在听…":"Te escucho…","无法解析模型下载地址，请检查 DNS 或网络设置后重试。":"No se pudo resolver la dirección de descarga del modelo; revisa el DNS o la configuración de red e inténtalo de nuevo.","无法启动本地语音模型部署":"No se pudo iniciar el despliegue del modelo de voz local","系统录音":"Grabación del sistema","下一张":"Siguiente","下一张（更新）":"Siguiente (más reciente)","下载 dsh-pocket 失败：{reason}":"No se pudo descargar dsh-pocket: {reason}","下载 PNG":"Descargar PNG","下载 SVG":"Descargar SVG","下载「{label}」失败：{reason}":"No se pudo descargar «{label}»: {reason}","下载超时了，请检查网络后重试。":"La descarga agotó el tiempo de espera; revisa la red e inténtalo de nuevo.","下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。":"Falló la verificación del certificado HTTPS de la dirección de descarga; revisa la hora del sistema, el proxy o la configuración de certificados e inténtalo de nuevo.","下载的模型文件校验失败，可能没有下载完整，请重试。":"La verificación del archivo del modelo descargado falló; puede que no se descargara completo. Inténtalo de nuevo.","下载模型时发生未知错误，请检查网络后再试。":"Se produjo un error desconocido al descargar el modelo; revisa la red e inténtalo de nuevo.","向右滑或按 ‹ 查看更早的卡片":"Desliza a la derecha o pulsa ‹ para ver tarjetas anteriores","像人类一样说口语化的短句":"Hablar con frases coloquiales breves, como una persona","校验本地模型资源时失败，请重试。":"No se pudieron verificar los recursos del modelo local. Inténtalo de nuevo.","校验识别资源":"Verificar los recursos de reconocimiento","写下你希望 TA 在通话里保持的身份、性格与说话方式。":"Describe la identidad, la personalidad y la forma de hablar que quieres que TA mantenga en la llamada.","新建会话":"Nueva sesión","新建鲸语来电会话":"Nueva sesión de Whale Voice Call","新文件：保存后创建":"Archivo nuevo: se creará al guardar","需要重新选择":"Hay que volver a seleccionar","选择录音文件":"Elegir archivo de grabación","选择通话会话":"Elegir sesión de llamada","已安装 {version}。请刷新页面以加载新版本。":"Se instaló la versión {version}. Actualiza la página para cargar la nueva versión.","已撤销最近一次自动记忆更新":"Se deshizo la última actualización automática de la memoria","已打开 dsh-pocket 最新版下载页":"Se abrió la página de descarga de la última versión de dsh-pocket","已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）":"Se copió el enlace de red local de dsh-pocket (entrada HTTP; para usar el micrófono desde la web, usa HTTPS)","已复制手机访问 HTTPS 链接":"Se copió el enlace HTTPS de acceso desde el móvil","已挂断":"Llamada colgada","已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。":"Se detectó dsh-pocket, pero la entrada HTTPS local aún se está preparando. Si tras actualizar sigue sin haber dirección, confirma que dsh-pocket se está ejecutando; también puedes hacer clic en el distintivo para copiar el enlace de red local de dsh-pocket (entrada HTTP) o seguir usando la grabadora del sistema a través de la entrada de red local.","已静音":"Silenciado","已取消":"Cancelado","已填入默认人设，点“保存人设”后生效":"Se rellenó la persona predeterminada; surtirá efecto al pulsar «Guardar persona»","已填入上一版人设，点“保存人设”后生效":"Se rellenó la persona guardada anteriormente; surtirá efecto al pulsar «Guardar persona»","已完成":"Completado","已下载 {done}{total}":"Descargado {done}{total}","已新建鲸语来电会话":"Se creó una nueva sesión de Whale Voice Call","已新建鲸语来电会话并发送 Hi":"Se creó una nueva sesión de Whale Voice Call y se envió «Hi»","已用时 {seconds} 秒":"Tiempo transcurrido: {seconds} s","已重新检查，仍未检测到可用的 DeepSeek 云端凭据。":"Se volvió a comprobar y aún no se detectaron credenciales válidas de DeepSeek en la nube.","印尼语":"Indonesio","英语":"Inglés","用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。":"Abre la siguiente dirección HTTPS en el navegador del móvil para usar el micrófono directamente desde la página. Si la primera vez avisa de que el certificado local no es de confianza, elige «Continuar» o «Mostrar detalles y continuar»; después no hará falta repetir la configuración.","用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。":"Se usa como tu nombre en el aviso de silencio; si se deja vacío, el aviso dice «la otra persona», y TA aún puede decidir cómo llamarte según la memoria.","有可用更新":"Hay una actualización disponible","语音检测模型":"Modelo de detección de voz","语音通话":"Llamada de voz","粤语":"Cantonés","越南语":"Vietnamita","粵語":"粵語","允许联网搜索并打开结果网页":"Permitir buscar en internet y abrir las páginas de los resultados","在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。":"En la llamada se muestra a 大肥鱼; el modelo se incluye con el plugin, pero Live2D Core no se distribuye con él.","这个浏览器不支持音频解码，请改用文字输入。":"Este navegador no admite la decodificación de audio; usa la entrada de texto.","正在读取工作区列表…":"Leyendo la lista de espacios de trabajo…","正在读取记忆文件…":"Leyendo el archivo de memoria…","正在读取鲸语来电设置…":"Leyendo los ajustes de Whale Voice Call…","正在更新鲸语来电":"Actualizando Whale Voice Call","正在挂断…":"Colgando…","正在恢复…":"Restaurando…","正在加载本地识别模型…":"Cargando el modelo de reconocimiento local…","正在检查本地运行环境…":"Comprobando el entorno de ejecución local…","正在接通…":"Conectando la llamada…","正在启动部署…":"Iniciando el despliegue…","正在取消部署…":"Cancelando el despliegue…","正在确认更新结果…":"Confirmando el resultado de la actualización…","正在删除…":"Eliminando…","正在生成风格预览…":"Generando la vista previa del estilo…","正在说话…":"Hablando…","正在听 · 点按结束":"Escuchando · pulsa para terminar","正在听，再点一下结束":"Escuchando; pulsa otra vez para terminar","正在听…":"Escuchando…","正在听懂你的话…":"Entendiendo lo que dices…","正在下载「{name}」…":"Descargando «{name}»…","正在下载本地语音模型…":"Descargando el modelo de voz local…","正在写 Diary…":"Escribiendo Diary…","正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。":"Desinstalando la versión anterior e instalando {target}; la instalación puede tardar. No cierres ni actualices la página.","正在新建…":"Creando…","正在准备本地语音模型…":"Preparando el modelo de voz local…","知道了":"Entendido","只给 TA 的人设":"Persona exclusiva para TA","重试":"Reintentar","重试部署":"Reintentar despliegue","重新检查":"Volver a comprobar","重新检查失败：{reason}":"Falló la nueva comprobación: {reason}","重新载入":"Volver a cargar","主机返回了无法解析的响应":"El host devolvió una respuesta que no se puede analizar","专业、清晰、可信赖的企业报告版式。":"Formato de informe corporativo profesional, claro y fiable.","准备 SenseVoice 模型":"Preparar el modelo SenseVoice","准备本地识别资源":"Preparar los recursos de reconocimiento locales","准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。":"No se pudo preparar el modelo de voz local. Comprueba la conexión de red y el espacio en disco e inténtalo de nuevo.","准备语音检测模型":"Preparar el modelo de detección de voz","自动（跟随对话）":"Automático (seguir la conversación)","自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。":"Memoria automática: {count} entradas. Si el archivo se actualiza automáticamente o se modifica en otro lugar mientras lo editas, al guardar se avisará de un conflicto y se cargará el contenido más reciente.","自动免提":"Manos libres automático","自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。":"El manos libres automático envía en cuanto terminas de hablar; con «pulsar para hablar», inicias y terminas cada frase pulsando. Puedes cambiar en cualquier momento desde la pantalla de llamada.","最近刷新：{time}":"Última actualización: {time}","左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。":"Desliza a izquierda o derecha para ver tarjetas anteriores; en escritorio puedes usar las flechas de abajo. Cada tarjeta se guarda en este equipo en PNG y SVG.","AI 说话中":"La IA está hablando","AI娘形象来源":"Fuente de la imagen de la chica IA","B站主页":"Página de Bilibili","DeepSeek 合成 就绪":"Síntesis de DeepSeek lista","DeepSeek 合成 未就绪 | 查看原因":"Síntesis de DeepSeek no disponible | Ver motivo","DeepSeek 合成目前提供两种音色":"La síntesis de DeepSeek ofrece actualmente dos voces","DeepSeek 云端合成还没有就绪":"La síntesis en la nube de DeepSeek aún no está lista","DeepSeek 云端合成已就绪":"La síntesis en la nube de DeepSeek está lista","DSH 主机返回 HTTP ":"El host de DSH devolvió HTTP ","dsh-pocket 已安装":"dsh-pocket está instalado","dsh-pocket 已下载，手机访问已就绪":"dsh-pocket descargado; el acceso desde el móvil está listo","dsh-pocket 已下载，重启 DSH 后生效":"dsh-pocket descargado; surtirá efecto tras reiniciar DSH","HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。":"La entrada HTTP de red local no puede usar el micrófono directamente: al abrir la llamada se avisará de que uses la entrada segura HTTPS y no se abrirá la cámara; si de momento no te viene bien usar HTTPS, también puedes elegir un archivo de grabación del sistema.","Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。":"Modelado Live2D: 霓虹猫_NeonNeko\nPublicación del modelo: 神宫凉子 distribuye el modelo gratis.\nEl modelo se incluye en el repositorio abierto del plugin con permiso del autor.","Live2D 角色":"Personaje Live2D","Live2D 贴图加载失败":"No se pudieron cargar las texturas de Live2D","Live2D 未能加载：":"No se pudo cargar Live2D: ","Live2D 渲染组件不完整":"El componente de renderizado de Live2D está incompleto","Live2D 渲染组件未就绪":"El componente de renderizado de Live2D no está listo","Live2D 资源返回 HTTP ":"Los recursos de Live2D devolvieron HTTP ","Live2D 组件加载超时":"Se agotó el tiempo para cargar el componente de Live2D","Live2D 组件加载失败":"No se pudo cargar el componente de Live2D","Live2D Core 未就绪":"Live2D Core no está listo","Live2D模型作者":"Autor del modelo Live2D","macOS 毛玻璃":"Cristal esmerilado de macOS","Outrun 复古未来":"Outrun retrofuturista","SenseVoice 本地模型部署":"Despliegue del modelo local SenseVoice","SenseVoice 就绪":"SenseVoice listo","SenseVoice 未就绪 | 点击部署":"SenseVoice no está listo | Haz clic para desplegar","SenseVoice 语音识别模型":"Modelo de reconocimiento de voz SenseVoice","SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。":"SenseVoice te entiende en local y la nube de DeepSeek da voz a las respuestas.","SenseVoice 准备中…":"Preparando SenseVoice…","Stella · 女声（默认）":"Stella · Voz femenina (predeterminada)","TA 的声音":"La voz de TA","TA 怎么称呼你":"Cómo te llama TA","Tide · 男声":"Tide · Voz masculina","VHS 美学":"Estética VHS","AI 文件读取":"Lectura de archivos por la IA","允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。":"Permite que la IA use por su cuenta herramientas de solo lectura cuando lo necesite para consultar texto o listar los nombres de archivo de un directorio. No puede crear, modificar ni eliminar archivos. De forma predeterminada solo puede acceder al espacio de trabajo de la sesión actual.","禁止":"Deshabilitada","仅工作区":"Solo el espacio de trabajo","指定文件夹":"Carpeta seleccionada","完全允许":"Todo permitido","指定文件夹路径":"Ruta de la carpeta","例如 D:\\Documents\\资料":"p. ej. D:\\Documents\\archivos","仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。":"Solo se pueden leer o listar archivos y directorios dentro de esta carpeta. Escribe una ruta absoluta (puede empezar por ~). La carpeta se comprueba al guardar.","选择“指定文件夹”时，请填写文件夹路径":"Escribe la ruta de la carpeta cuando se elija «Carpeta seleccionada»","通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。":"En las llamadas y en el modo de texto solo se permite la búsqueda web y abrir páginas de resultados. La terminal, el control del escritorio, las acciones del navegador, los subagentes y otras herramientas de complementos siempre están bloqueados; los archivos solo pueden leerse según la opción de abajo y nunca modificarse.","正在选择更新渠道…":"Eligiendo el canal de actualización…","正在检查更新…":"Buscando actualizaciones…","正在卸载旧版本…":"Desinstalando la versión anterior…","正在安装新版本…":"Instalando la nueva versión…","更新失败，正在恢复旧版本…":"La actualización falló; restaurando la versión anterior…","npm 官方源":"Registro oficial de npm","npmmirror 镜像":"Espejo npmmirror","正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。":"Actualizando a {target} en segundo plano. Puedes seguir usando DSH; ocultar este aviso no detendrá la actualización.","后台更新中，可以继续操作；隐藏提示不会中断更新。":"Actualizando en segundo plano. Puedes seguir trabajando; ocultar este aviso no detendrá la actualización.","更新渠道：{channel}":"Canal de actualización: {channel}","隐藏":"Ocultar","更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。":"La actualización no terminó y la versión anterior sigue en uso. Inténtalo de nuevo o descarga la versión más reciente manualmente.","已复制链接":"Enlace copiado","安装成功":"Instalación completada","安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。":"No se detectó dsh-purge después de la instalación; actualiza la lista de plugins o reinicia DSH.","已开启":"Activado","正在开启…":"Activando…","未开启":"Desactivado","检测本机是否已安装 dsh-pocket，未安装时可一键下载。":"Detecta si dsh-pocket está instalado en este equipo; si no lo está, puedes descargarlo con un solo clic.","未检测到 dsh-pocket":"No se detectó dsh-pocket","正在下载…":"Descargando…","一键下载":"Descargar en un clic","重新检测":"Volver a detectar","局域网与公网访问":"Acceso por red local y acceso público","请先安装并启用 dsh-pocket。":"Instala y activa primero dsh-pocket.","局域网访问":"Acceso por red local","dsh-pocket 局域网地址":"Dirección de red local de dsh-pocket","本地 HTTPS 入口":"Entrada HTTPS local","局域网访问已开启":"El acceso por red local está activado","请在 dsh-pocket 设置中开启局域网访问。":"Activa el acceso por red local en los ajustes de dsh-pocket.","公网访问":"Acceso público","公网访问地址":"Dirección de acceso público","公网访问已开启":"El acceso público está activado","公网访问正在开启，请稍候。":"El acceso público se está activando; espera un momento.","请在 dsh-pocket 设置中开启公网访问。":"Activa el acceso público en los ajustes de dsh-pocket.","正在下载 dsh-purge…":"Descargando dsh-purge…","正在安装 dsh-purge…":"Instalando dsh-purge…","正在获取 dsh-purge 版本信息…":"Obteniendo la información de la versión de dsh-purge…","聊天优化":"Optimizar chat","安装 dsh-purge":"Instalar dsh-purge","检测到本机已安装\"dsh-purge Community\"":"Se detectó «dsh-purge Community» instalado en este equipo","请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设":"En los ajustes del plugin Purge, en «Preajuste - Ámbito de aplicación», selecciona todos los preajustes o, en el modo de lista blanca, marca el preajuste «Whale Voice Call»","若需继续，请在下方输入“我清楚我在做什么”。":"Para continuar, escribe «我清楚我在做什么» abajo.","来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险":"De Depthinker: tras escribir el texto y confirmar, se descargará automáticamente el plugin externo «dsh-purge»; este plugin reescribirá el propio host de DSH y eliminará de forma sistemática las confirmaciones y restricciones del modelo; antes de descargar, asegúrate de saber bien lo que haces; si no entiendes el significado de esta frase, elige Cancelar para no correr riesgos innecesarios","我清楚我在做什么":"我清楚我在做什么","安装中…":"Instalando…","确认并下载":"Confirmar y descargar","恢复模式":"Modo de restauración","把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。":"Cambia una sesión existente de Whale Voice Call a otro modo de sesión. Al restaurar se quita el bloqueo del nivel de razonamiento y se vuelve a Max de forma predeterminada. Las sesiones de Whale Voice Call siguen fijas en off.","鲸语来电会话":"Sesión de Whale Voice Call","— 请选择鲸语来电会话 —":"— Elige una sesión de Whale Voice Call —","恢复到":"Restaurar a","恢复中…":"Restaurando…","未找到鲸语来电会话":"No se encontraron sesiones de Whale Voice Call","当前 DSH 没有可恢复的会话模式":"No hay otros modos de sesión disponibles en este DSH","已恢复为 {mode}，思考等级已解除锁定并调回 {effort}":"Restaurado a {mode}. Se ha desbloqueado el nivel de razonamiento y se ha ajustado de nuevo a {effort}.","已恢复为 {mode}，思考等级已解除锁定":"Restaurado a {mode}. Se ha desbloqueado el nivel de razonamiento.","传统模式":"Modo heredado","聊天模式":"Modo chat","智能体模式":"Modo agente","极简模式":"Modo mínimo"},"fr":{" · 运行中":" · En cours"," · Core 将在首次加载时获取":" · Core sera récupéré au premier chargement"," · Core 已缓存":" · Core en cache"," · Diary 待补":" · Diary à compléter","— 请选择要通话的会话 —":"— Choisissez la session à appeler —","（原会话已不在列表中）":"(La session d’origine ne figure plus dans la liste)","{calls} · {count} 条消息{diary}":"{calls} · {count} messages{diary}","{count} 通电话":"{count} appels","{date} 艺术卡片":"Carte artistique du {date}","{style} 样例预览":"Aperçu de l’exemple {style}","「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘":"« 大肥鱼 » est temporairement indisponible : WebGL2 n’est pas prêt, l’illustration statique est affichée","阿拉伯语":"arabe","安装步骤":"Étapes d’installation","安装失败":"Échec de l’installation","把默认人设填入编辑框，保存后才生效":"Remplit la zone de texte avec le persona par défaut ; ne prend effet qu’après enregistrement","把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效":"Remplit la zone de texte avec le persona enregistré lors de la version précédente ; une fois rempli, le bouton sera grisé et ne prendra effet qu’après enregistrement","保存记忆":"Enregistrer la mémoire","保存卡片设置":"Enregistrer les paramètres des cartes","保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。":"L’écriture sur le disque a échoué lors de l’enregistrement du modèle. Vérifiez l’espace disque et les droits d’accès au dossier, puis réessayez.","保存人设":"Enregistrer le persona","保存通话设置":"Enregistrer les paramètres d’appel","保存中…":"Enregistrement…","本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。":"L’entrée HTTPS locale utilise par défaut le port 3443 (reporté automatiquement s’il est occupé) et redirige vers le port {port} de dsh-pocket sur cette machine.","本地语音模型":"Modèle vocal local","本地语音模型部署":"Déploiement du modèle vocal local","本地语音模型部署进度":"Progression du déploiement du modèle vocal local","本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。":"Le déploiement du modèle vocal local n’est pas terminé. Vérifiez la connexion réseau et l’espace disque, puis réessayez.","本地语音模型已就绪":"Le modèle vocal local est prêt","本地语音识别不可用":"Reconnaissance vocale locale indisponible","本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。":"La reconnaissance vocale locale est actuellement indisponible. Vérifiez que le composant de saisie vocale de DSH est activé.","本机未检测到 dsh-pocket，点击下载最新版":"dsh-pocket n’est pas détecté sur cet appareil ; cliquez pour télécharger la dernière version","本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}":"dsh-pocket{version} est installé sur cet appareil ; cliquez pour copier le lien d’accès mobile{link}","编辑记忆":"Modifier la mémoire","玻璃风铃":"Carillon de verre","玻璃风铃下行散开，清透轻亮。":"Le carillon de verre se disperse en notes descendantes, limpide et lumineux.","部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。":"Le déploiement n’a pas démarré : le composant de saisie vocale de DSH ne répond peut-être pas. Réessayez.","部署没有开始，请重试。":"Le déploiement n’a pas démarré. Réessayez.","部署已取消":"Déploiement annulé","部署已取消，可以重新部署。":"Déploiement annulé ; vous pouvez relancer le déploiement.","仓库内模型文件缺失。":"Fichiers de modèle manquants dans le dépôt.","操作失败":"Échec de l’opération","插件作者：Depthinker":"Auteur du plugin : Depthinker","查看 DeepSeek 云端合成未就绪的原因":"Voir pourquoi la synthèse cloud DeepSeek n’est pas prête","查看手机访问说明":"Voir les instructions d’accès mobile","超时":"Délai dépassé","撤销最近自动更新":"Annuler la dernière mise à jour automatique","纯文字":"Texte uniquement","打开 HTTPS 安全入口":"Ouvrir l’entrée sécurisée HTTPS","待开始":"En attente de démarrage","当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。":"Cette page HTTP ne peut pas utiliser directement le micro du téléphone. Utilisez l’entrée sécurisée HTTPS.","当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。":"Cette page HTTPS n’est pas reconnue comme un contexte sécurisé par le navigateur ; le certificat local n’est peut-être pas encore approuvé. Approuvez/continuez vers ce certificat dans le navigateur du téléphone, puis actualisez la page ; vous pouvez aussi utiliser l’entrée HTTPS de dsh-pocket.","当前版本":"Version actuelle","当前保存的会话不在最新列表中，请重新选择一个会话后再保存。":"La session enregistrée ne figure pas dans la dernière liste. Sélectionnez une nouvelle session avant d’enregistrer.","当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。":"Cette page n’est pas une page sécurisée HTTPS : le navigateur n’autorise pas l’ouverture directe du micro ; touchez « Parler » pour appeler l’enregistreur du téléphone, ou ouvrez la page en HTTPS pour parler en temps réel.","当前环境不能播放音频。":"Impossible de lire l’audio dans cet environnement.","当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。":"Ce navigateur ne prend pas en charge le traitement du micro en temps réel. Utilisez une page compatible avec l’ouverture du micro.","当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。":"Cette page HTTP du réseau local ne permet pas au navigateur d’utiliser directement le micro du téléphone. Ouvrez l’entrée sécurisée HTTPS du plugin ; une fois sur une page sécurisée, vous pourrez parler directement, sans ouverture de caméra ni enregistrement vidéo.","当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。":"Page HTTP actuelle : utilisez l’entrée sécurisée HTTPS pour parler directement, ou choisissez un fichier d’enregistrement système.","当前页面不允许使用麦克风。":"Cette page n’autorise pas l’utilisation du micro.","当前预览风格：":"Style d’aperçu actuel :","等待回应":"En attente de réponse","等待回应进度":"Progression de l’attente de réponse","点 Star 支持作者":"Mettez une Star pour soutenir l’auteur","点按说话":"Touchez pour parler","点击部署本地 SenseVoice 模型":"Cliquez pour déployer le modèle SenseVoice local","点击选择会话工作区位置":"Cliquez pour choisir l’emplacement de l’espace de travail de la session","点一下说话":"Touchez pour parler","读取部署进度失败":"Impossible de lire la progression du déploiement","读取设置失败：{reason}":"Impossible de lire les paramètres : {reason}","读取文件":"Lire le fichier","读取中…":"Lecture…","对话会话":"Session de conversation","风格预览加载失败：{reason}":"Échec du chargement de l’aperçu du style : {reason}","复制链接":"Copier le lien","复制失败，请手动复制下面的手机访问链接":"Échec de la copie ; copiez manuellement le lien d’accès mobile ci-dessous","感谢下载 :D    ——Depthinker":"Merci pour le téléchargement :D    ——Depthinker","更新成功":"Mise à jour réussie","更新没有完成。":"La mise à jour ne s’est pas terminée.","更新失败":"Échec de la mise à jour","更新提示":"Avis de mise à jour","更新中…":"Mise à jour…","工作区：{title}":"Espace de travail : {title}","固定 off":"Fixé sur off","挂断":"Raccrocher","挂断电话":"Raccrocher l’appel","挂断音":"Son de fin d’appel","挂断中…":"Raccrochage…","关闭":"Fermer","关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。":"En cas de désactivation ou d’échec de chargement, une illustration statique s’affiche, sans incidence sur l’appel. Sur ordinateur, le cache de textures est au niveau 2048.","关闭语音通话":"Fermer l’appel vocal","关于":"À propos","还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。":"Aucune carte pour l’instant. Dès qu’il y a une vraie conversation dans la journée, la première carte est générée automatiquement à 22:00 ; vous pouvez aussi toucher « Générer ou actualiser la carte du jour » ci-dessus.","还没有可用工作区，请先在 DSH 中添加工作区。":"Aucun espace de travail disponible. Ajoutez d’abord un espace de travail dans DSH.","韩语":"coréen","合成输出的语言":"Langue de sortie de la synthèse","恢复默认":"Rétablir les valeurs par défaut","恢复默认记忆？":"Rétablir la mémoire par défaut ?","恢复前请确认":"Confirmez avant de restaurer","恢复修改":"Restaurer les modifications","回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。":"Les réponses sont facturées par caractère soumis ; le tarif final figure sur la facture officielle DeepSeek.","回应进度收尾":"Finalisation de la progression de la réponse","会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。":"Le fichier de mémoire actuel sera restauré sur le modèle initial : la mémoire écrite à la main et la mémoire automatique seront effacées, sans possibilité d’annulation.","会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。":"Les fichiers PNG et SVG de cette carte seront également supprimés et ne seront pas régénérés automatiquement ; pour la carte du jour, vous pouvez toujours la restaurer manuellement avec « Générer ou actualiser la carte du jour ». Cette suppression est irréversible.","几何大胆":"Géométrie audacieuse","记得在最下方保存通话设置":"N’oubliez pas d’enregistrer les paramètres d’appel tout en bas","记忆":"Mémoire","记忆文件":"Fichier de mémoire","记忆文件内容":"Contenu du fichier de mémoire","记忆已保存":"Mémoire enregistrée","记忆已恢复默认":"Mémoire rétablie par défaut","继续用系统录音":"Continuer avec l’enregistrement système","加载本地识别模型":"Charger le modèle de reconnaissance local","加载本地识别模型时失败，请重启 DSH 或重新部署。":"Échec du chargement du modèle de reconnaissance local. Redémarrez DSH ou relancez le déploiement.","检查本地运行环境":"Vérifier l’environnement d’exécution local","检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。":"Échec de la vérification de l’environnement d’exécution local. Vérifiez que le composant de saisie vocale de DSH est disponible, puis réessayez.","检查麦克风权限后可以再试":"Vérifiez les autorisations du micro, puis réessayez","角色载入中":"Chargement du personnage","接通中…":"Connexion de l’appel…","今日卡片已生成":"La carte du jour a été générée","仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me":"N’intercepte que les notifications des sessions en mode Whale Voice Call ; plugin d’interception compatible : dsh-notify-me","进行中":"En cours","鲸语来电":"Whale Voice Call","鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。":"En mode Whale Voice Call, le modèle reste toujours sur le cran off, ce qui réduit la latence des réponses et atténue le ton d’assistant générique. Si vous changez de cran dans le menu du modèle, l’hôte le rétablira immédiatement sur off ; le modèle sélectionné doit prendre en charge off (les comptes DeepSeek et le routage officiel le prennent en charge).","鲸语来电设置":"Paramètres de Whale Voice Call","旧版本可能已经卸载，正在等待新版本或回滚完成。":"L’ancienne version a peut-être déjà été désinstallée ; en attente de la nouvelle version ou de la fin du retour arrière.","局域网模式：点“说话”打开手机录音器。":"Mode réseau local : touchez « Parler » pour ouvrir l’enregistreur du téléphone.","卡片":"Cartes","卡片风格":"Style de carte","卡片库":"Bibliothèque de cartes","卡片浏览":"Parcourir les cartes","卡片设置已保存":"Paramètres des cartes enregistrés","卡片生成":"Génération de cartes","卡片已删除":"Carte supprimée","开启后，为有对话的日期生成艺术卡片。":"Une fois activé, génère des cartes artistiques pour les dates où il y a eu des conversations.","开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。":"Une fois activé, l’IA vous parle avec des phrases courtes et familières, plus humaines ; s’applique aux textes et aux appels, et est enregistré avec « Enregistrer le persona ».","开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。":"Une fois activé, aucun texte de conversation ne s’affiche pendant l’appel : seuls le personnage, le son et les boutons restent visibles, pour une conversation plus naturelle ; l’historique est tout de même écrit dans la session. Désactivé par défaut.","开启卡片生成":"Activer la génération de cartes","可更新":"Mise à jour disponible","可更新 → {version}":"Mise à jour disponible → {version}","可更新（需市场安装）":"Mise à jour disponible (nécessite une installation via le market)","可以选任意本机 .md / .markdown / .txt 文件":"Vous pouvez choisir n’importe quel fichier local .md / .markdown / .txt","拦截其它插件的弹窗提醒":"Intercepter les notifications pop-up des autres plugins","蓝晒图鉴":"Herbier cyanotype","例如 C:\\Users\\你\\Documents\\记忆.md":"Par exemple : C:\\Users\\vous\\Documents\\mémoire.md","连接 DSH 主机失败：":"Échec de la connexion à l’hôte DSH :","两下温暖的木质轻扣，干脆低调。":"Deux petits coups de bois chaleureux, nets et discrets.","浏览器无法解码这段录音：":"Le navigateur ne peut pas décoder cet enregistrement :","留空时提示用“对方”":"Si laissé vide, l’invite affiche « l’autre »","六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。":"Six styles originaux, prévisualisés avec des données d’exemple fixes ; une fois le style choisi et enregistré, les nouvelles cartes l’utiliseront.","录音太短了，没听清。":"L’enregistrement est trop court, je n’ai pas bien entendu.","录音太长，请控制在一分半钟以内。":"L’enregistrement est trop long, limitez-le à une minute et demie.","马来语":"malais","麦克风正被其他程序占用，或者暂时无法读取。":"Le micro est utilisé par un autre programme ou temporairement illisible.","没能接通这通电话":"Impossible de connecter cet appel","没听清，请再说一次。":"Je n’ai pas bien entendu, veuillez répéter.","没有可恢复的上一版，或本次恢复已经用过了":"Aucune version précédente à restaurer, ou cette restauration a déjà été utilisée","没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。":"Autorisation du micro non obtenue ; autorisez l’utilisation du micro dans le navigateur ou les paramètres système, puis réessayez.","没有找到本地语音识别服务":"Service de reconnaissance vocale locale introuvable","没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。":"Service de reconnaissance vocale locale introuvable ; vérifiez que le composant de saisie vocale de DSH est activé.","没有找到可用的麦克风。":"Aucun micro disponible.","每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。":"Générées chaque jour à 22:00 (heure locale de l’ordinateur) pour les dates où il y a eu de vrais échanges sous le préréglage Whale Voice Call ; rattrapées au prochain démarrage si hors ligne. Changer de style redessine les cartes existantes, sans réécrire le Diary.","模型「大肥鱼」已就绪{core}":"Le modèle « 大肥鱼 » est prêt{core}","模型不可用：{reason}":"Modèle indisponible : {reason}","模型服务器返回了错误{status}，请稍后再试。":"Le serveur du modèle a renvoyé une erreur{status}, veuillez réessayer plus tard.","模型请在所选会话中更换":"Changez de modèle dans la session sélectionnée","默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。":"Par défaut « Coups de bois chaleureux » ; vous pouvez aussi choisir « Carillon de verre ». Joué à la fin de l’appel après enregistrement.","默认说话方式":"Mode de parole par défaut","霓虹猫_NeonNeko":"NeonNeko","霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。":"Un futur années 80 : coucher de soleil néon, silhouettes de palmiers et horizon quadrillé.","你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。":"Vos échanges vocaux avec l’IA sont écrits dans la session comme des messages ordinaires ; l’appel utilise le modèle sélectionné pour cette session.","暖木轻扣（默认）":"Coups de bois chaleureux (par défaut)","普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。":"Planches d’histoire naturelle : papier photosensible bleu de Prusse, négatifs de plantes et noms scientifiques en italique.","普通话":"mandarin","企业简洁风":"Corporate épuré","启用 Live2D 动画":"Activer l’animation Live2D","强烈色块、几何形状与动态构图的展览海报。":"Affiches d’exposition : aplats de couleur forts, formes géométriques et compositions dynamiques.","切换到这里时会自动读取":"Lecture automatique lorsque vous passez ici","切换说话方式":"Changer le mode de parole","切换说话方式：{mode}":"Changer le mode de parole : {mode}","请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。":"Connectez-vous à votre compte DeepSeek ou configurez une API Key DeepSeek valide dans DSH, puis cliquez sur « Vérifier à nouveau ».","请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。":"Vérifiez la connexion à votre compte DeepSeek, l’API Key et le solde du compte, puis cliquez sur « Vérifier à nouveau ».","请稍后重试。":"Veuillez réessayer plus tard.","请手动下载最新版本":"Téléchargez manuellement la dernière version","取消":"Annuler","确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。":"Après confirmation, une nouvelle session sera créée en un clic et la conversation démarrera selon le persona ; assurez-vous d’avoir terminé d’ajuster les autres paramètres.","确认恢复":"Confirmer la restauration","确认恢复默认记忆":"Confirmer le rétablissement de la mémoire par défaut","确认删除":"Confirmer la suppression","确认删除卡片":"Confirmer la suppression de la carte","确认新建":"Confirmer la création","确认新建会话":"Confirmer la création de la session","人设":"Persona","人设提示词":"Prompt du persona","人设已保存，将在下一次通话生效":"Persona enregistré, il prendra effet au prochain appel","日本語":"japonais","日语":"japonais","若单独选定其中一种语言，则AI仅能回答该限定语言。":"Si vous sélectionnez une seule de ces langues, l’IA ne pourra répondre que dans cette langue.","扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。":"Lignes de balayage, décalage chromatique, grain et OSD de cassette : imagerie des années 80/90.","删除":"Supprimer","删除 {date} 的卡片":"Supprimer la carte du {date}","删除 {date} 的卡片？":"Supprimer la carte du {date} ?","删除前请确认":"Confirmez avant de supprimer","上善无形":"Sagesse sans forme","上一张":"Précédente","上一张（更早）":"Précédente (plus ancienne)","尚未部署":"Pas encore déployé","尚未刷新":"Pas encore actualisé","稍后再说":"Plus tard","设置还在读取，请稍候。":"Les paramètres sont en cours de lecture, veuillez patienter.","设置已保存":"Paramètres enregistrés","深色毛玻璃、多层灰面板与克制的系统蓝点缀。":"Verre dépoli sombre, panneaux gris superposés et touches de bleu système discrètes.","神宫凉子":"神宫凉子","生成或刷新今日卡片":"Générer ou actualiser la carte du jour","声音与语言":"Voix et langue","失败":"Échec","识别词表":"Lexique de reconnaissance","识别中…":"Reconnaissance…","试听":"Écouter","手动下载":"Téléchargement manuel","手机 HTTPS 入口还在准备，请稍后再试":"L’entrée HTTPS mobile est en préparation, veuillez réessayer plus tard","手机访问":"Accès mobile","手机访问-点击复制链接":"Accès mobile - cliquez pour copier le lien","手机访问未就绪，点击下载最新版 dsh-pocket":"Accès mobile indisponible, cliquez pour télécharger la dernière version de dsh-pocket","手机开麦需要安全页面":"L’ouverture du micro sur mobile nécessite une page sécurisée","手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。":"Sur mobile, Live2D est chargé par défaut ; avant le chargement, WebGL2 et la limite de textures sont vérifiés, avec repli automatique sur l’illustration statique si les conditions ne sont pas remplies. Le cache de textures mobile est en 1024.","手机上允许 Live2D":"Autoriser Live2D sur mobile","刷新会话列表":"Actualiser la liste des sessions","刷新页面":"Actualiser la page","刷新中…":"Actualisation…","思考档位固定为关闭（off）":"Le niveau de réflexion est fixé à désactivé (off)","思考中…":"Réflexion…","泰语":"thaï","贴图预加载":"Préchargement des textures","通过 DSH 更新到 {version}":"Mettre à jour vers {version} via DSH","通话计时":"Durée de l’appel","通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。":"Pendant l’appel, seuls la recherche en ligne et l’ouverture de pages de résultats sont autorisées. La lecture/écriture de fichiers, le terminal, le contrôle du bureau, les opérations du navigateur, les sous-agents et les autres outils de plugins sont toujours interdits et ne peuvent pas être ouverts ici ; pour les détails techniques avancés, consultez la documentation du plugin.","通话能力":"Capacités pendant l’appel","通话设置已保存":"Paramètres d’appel enregistrés","通话文字":"Texte de l’appel","通话已结束":"L’appel est terminé","通话已经结束，请重新拨打。":"L’appel est déjà terminé, veuillez rappeler.","通话与声音":"Appels et son","通话中隐藏说话内容":"Masquer le contenu parlé pendant l’appel","网络连接中断了，请检查网络后重试。":"La connexion réseau a été interrompue. Vérifiez votre connexion, puis réessayez.","未命名会话":"Session sans nom","未知错误":"Erreur inconnue","未知模型":"Modèle inconnu","文件路径":"Chemin du fichier","文件已存在":"Le fichier existe déjà","纹理预热":"Préchauffage des textures","我在听…":"Je vous écoute…","无法解析模型下载地址，请检查 DNS 或网络设置后重试。":"Impossible d’analyser l’adresse de téléchargement du modèle. Vérifiez les paramètres DNS ou réseau, puis réessayez.","无法启动本地语音模型部署":"Impossible de lancer le déploiement du modèle vocal local","系统录音":"Enregistrement système","下一张":"Suivante","下一张（更新）":"Suivante (plus récente)","下载 dsh-pocket 失败：{reason}":"Échec du téléchargement de dsh-pocket : {reason}","下载 PNG":"Télécharger PNG","下载 SVG":"Télécharger SVG","下载「{label}」失败：{reason}":"Échec du téléchargement de « {label} » : {reason}","下载超时了，请检查网络后重试。":"Délai de téléchargement dépassé. Vérifiez votre connexion, puis réessayez.","下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。":"La vérification du certificat HTTPS de l’adresse de téléchargement a échoué. Vérifiez l’heure système, le proxy ou les paramètres de certificat, puis réessayez.","下载的模型文件校验失败，可能没有下载完整，请重试。":"La vérification du fichier de modèle téléchargé a échoué ; le téléchargement est peut-être incomplet. Réessayez.","下载模型时发生未知错误，请检查网络后再试。":"Une erreur inconnue s’est produite lors du téléchargement du modèle. Vérifiez votre connexion, puis réessayez.","向右滑或按 ‹ 查看更早的卡片":"Glissez vers la droite ou appuyez sur ‹ pour voir les cartes plus anciennes","像人类一样说口语化的短句":"Parler comme un humain, avec des phrases courtes et familières","校验本地模型资源时失败，请重试。":"La vérification des ressources du modèle local a échoué. Réessayez.","校验识别资源":"Vérifier les ressources de reconnaissance","写下你希望 TA 在通话里保持的身份、性格与说话方式。":"Décrivez l’identité, le caractère et la façon de parler que vous souhaitez que l’IA conserve pendant l’appel.","新建会话":"Nouvelle session","新建鲸语来电会话":"Nouvelle session Whale Voice Call","新文件：保存后创建":"Nouveau fichier : créé après enregistrement","需要重新选择":"Veuillez sélectionner à nouveau","选择录音文件":"Choisir un fichier d’enregistrement","选择通话会话":"Choisir la session d’appel","已安装 {version}。请刷新页面以加载新版本。":"Version {version} installée. Actualisez la page pour charger la nouvelle version.","已撤销最近一次自动记忆更新":"Dernière mise à jour automatique de la mémoire annulée","已打开 dsh-pocket 最新版下载页":"Page de téléchargement de la dernière version de dsh-pocket ouverte","已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）":"Lien réseau local de dsh-pocket copié (entrée HTTP ; pour parler depuis le navigateur, utilisez HTTPS)","已复制手机访问 HTTPS 链接":"Lien HTTPS d’accès mobile copié","已挂断":"Appel raccroché","已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。":"dsh-pocket a été détecté, mais l’entrée HTTPS locale est encore en préparation. Si aucune adresse n’apparaît après actualisation, vérifiez que dsh-pocket fonctionne ; vous pouvez aussi toucher le badge pour copier le lien réseau local de dsh-pocket (entrée HTTP), ou continuer à utiliser l’enregistreur système de l’entrée réseau local.","已静音":"Micro coupé","已取消":"Annulé","已填入默认人设，点“保存人设”后生效":"Persona par défaut inséré ; touchez « Enregistrer le persona » pour l’appliquer","已填入上一版人设，点“保存人设”后生效":"Persona de la version précédente inséré ; touchez « Enregistrer le persona » pour l’appliquer","已完成":"Terminé","已下载 {done}{total}":"Téléchargé {done}{total}","已新建鲸语来电会话":"Session Whale Voice Call créée","已新建鲸语来电会话并发送 Hi":"Session Whale Voice Call créée et message Hi envoyé","已用时 {seconds} 秒":"Temps écoulé : {seconds} s","已重新检查，仍未检测到可用的 DeepSeek 云端凭据。":"Vérification relancée : aucun identifiant cloud DeepSeek valide n’a encore été détecté.","印尼语":"indonésien","英语":"anglais","用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。":"Ouvrez l’adresse HTTPS ci-dessous dans le navigateur de votre téléphone pour utiliser directement le micro dans la page. Si le certificat local est signalé comme non fiable à la première ouverture, choisissez « Continuer / Afficher les détails puis continuer » ; aucune configuration supplémentaire n’est nécessaire ensuite.","用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。":"Sert à vous désigner dans les invites de silence ; si laissé vide, l’invite affiche « l’autre ». L’IA peut toujours déterminer comment vous appeler à partir de la mémoire.","有可用更新":"Mise à jour disponible","语音检测模型":"Modèle de détection vocale","语音通话":"Appel vocal","粤语":"cantonais","越南语":"vietnamien","粵語":"cantonais","允许联网搜索并打开结果网页":"Autoriser la recherche en ligne et l’ouverture des pages de résultats","在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。":"Afficher 大肥鱼 pendant l’appel ; le modèle est fourni avec le plugin, Live2D Core n’est pas distribué avec le plugin.","这个浏览器不支持音频解码，请改用文字输入。":"Ce navigateur ne prend pas en charge le décodage audio ; utilisez la saisie de texte.","正在读取工作区列表…":"Lecture de la liste des espaces de travail…","正在读取记忆文件…":"Lecture du fichier de mémoire…","正在读取鲸语来电设置…":"Lecture des paramètres de Whale Voice Call…","正在更新鲸语来电":"Mise à jour de Whale Voice Call","正在挂断…":"Raccrochage…","正在恢复…":"Restauration…","正在加载本地识别模型…":"Chargement du modèle de reconnaissance local…","正在检查本地运行环境…":"Vérification de l’environnement d’exécution local…","正在接通…":"Connexion de l’appel…","正在启动部署…":"Démarrage du déploiement…","正在取消部署…":"Annulation du déploiement…","正在确认更新结果…":"Vérification du résultat de la mise à jour…","正在删除…":"Suppression…","正在生成风格预览…":"Génération de l’aperçu du style…","正在说话…":"L’IA parle…","正在听 · 点按结束":"Écoute en cours · touchez pour terminer","正在听，再点一下结束":"Écoute en cours, touchez encore pour terminer","正在听…":"Écoute…","正在听懂你的话…":"Je comprends vos paroles…","正在下载「{name}」…":"Téléchargement de « {name} »…","正在下载本地语音模型…":"Téléchargement du modèle vocal local…","正在写 Diary…":"Rédaction du Diary…","正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。":"Désinstallation de l’ancienne version et installation de {target} en cours ; cela peut prendre un certain temps. Ne fermez ni n’actualisez la page.","正在新建…":"Création…","正在准备本地语音模型…":"Préparation du modèle vocal local…","知道了":"Compris","只给 TA 的人设":"Persona réservé à votre interlocuteur","重试":"Réessayer","重试部署":"Relancer le déploiement","重新检查":"Vérifier à nouveau","重新检查失败：{reason}":"Échec de la nouvelle vérification : {reason}","重新载入":"Recharger","主机返回了无法解析的响应":"L’hôte a renvoyé une réponse illisible","专业、清晰、可信赖的企业报告版式。":"Mise en page de rapport d’entreprise professionnelle, claire et fiable.","准备 SenseVoice 模型":"Préparer le modèle SenseVoice","准备本地识别资源":"Préparer les ressources de reconnaissance locales","准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。":"Échec de la préparation du modèle vocal local. Vérifiez la connexion réseau et l’espace disque, puis réessayez.","准备语音检测模型":"Préparer le modèle de détection vocale","自动（跟随对话）":"Automatique (suivre la conversation)","自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。":"Zone de mémoire automatique : {count} entrées. Si le fichier est mis à jour automatiquement ou modifié ailleurs pendant votre édition, l’enregistrement signalera un conflit et chargera le contenu le plus récent.","自动免提":"Mains libres automatique","自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。":"Le mode mains libres automatique envoie votre message dès que vous avez fini de parler ; en mode « Touchez pour parler », chaque phrase commence et se termine par un toucher. Vous pouvez changer de mode à tout moment dans l’interface d’appel.","最近刷新：{time}":"Dernière actualisation : {time}","左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。":"Glissez de gauche à droite pour voir les cartes précédentes ; sur ordinateur, utilisez les flèches ci-dessous. Chaque carte est enregistrée localement en PNG et en SVG.","AI 说话中":"L’IA parle","AI娘形象来源":"Source de l’avatar de l’IA","B站主页":"Page Bilibili","DeepSeek 合成 就绪":"Synthèse DeepSeek prête","DeepSeek 合成 未就绪 | 查看原因":"Synthèse DeepSeek non prête | Voir pourquoi","DeepSeek 合成目前提供两种音色":"La synthèse DeepSeek propose actuellement deux voix","DeepSeek 云端合成还没有就绪":"La synthèse cloud DeepSeek n’est pas encore prête","DeepSeek 云端合成已就绪":"La synthèse cloud DeepSeek est prête","DSH 主机返回 HTTP ":"L’hôte DSH a renvoyé HTTP ","dsh-pocket 已安装":"dsh-pocket est installé","dsh-pocket 已下载，手机访问已就绪":"dsh-pocket a été téléchargé, l’accès mobile est prêt","dsh-pocket 已下载，重启 DSH 后生效":"dsh-pocket a été téléchargé ; il prendra effet après le redémarrage de DSH","HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。":"L’entrée HTTP du réseau local ne permet pas d’ouvrir directement le micro : à l’ouverture de l’appel, vous serez invité à utiliser l’entrée sécurisée HTTPS, sans ouverture de caméra ; si HTTPS n’est pas pratique pour l’instant, vous pouvez aussi choisir un fichier d’enregistrement système.","Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。":"Modélisation Live2D : NeonNeko\nPublication du modèle : modèle distribué gratuitement par 神宫凉子.\nLe modèle est fourni avec le dépôt open source du plugin, avec l’autorisation de l’auteur.","Live2D 角色":"Personnage Live2D","Live2D 贴图加载失败":"Échec du chargement des textures Live2D","Live2D 未能加载：":"Impossible de charger Live2D :","Live2D 渲染组件不完整":"Composant de rendu Live2D incomplet","Live2D 渲染组件未就绪":"Composant de rendu Live2D non prêt","Live2D 资源返回 HTTP ":"Les ressources Live2D ont renvoyé HTTP ","Live2D 组件加载超时":"Délai de chargement du composant Live2D dépassé","Live2D 组件加载失败":"Échec du chargement du composant Live2D","Live2D Core 未就绪":"Live2D Core non prêt","Live2D模型作者":"Auteur du modèle Live2D","macOS 毛玻璃":"Verre dépoli macOS","Outrun 复古未来":"Rétro-futurisme Outrun","SenseVoice 本地模型部署":"Déploiement du modèle local SenseVoice","SenseVoice 就绪":"SenseVoice prêt","SenseVoice 未就绪 | 点击部署":"SenseVoice non prêt | Cliquez pour déployer","SenseVoice 语音识别模型":"Modèle de reconnaissance vocale SenseVoice","SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。":"SenseVoice vous comprend localement, le cloud DeepSeek donne voix aux réponses.","SenseVoice 准备中…":"Préparation de SenseVoice…","Stella · 女声（默认）":"Stella · voix féminine (par défaut)","TA 的声音":"La voix de votre interlocuteur","TA 怎么称呼你":"Comment votre interlocuteur vous appelle","Tide · 男声":"Tide · voix masculine","VHS 美学":"Esthétique VHS","AI 文件读取":"Lecture de fichiers par l’IA","允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。":"Autorise l’IA à utiliser d’elle-même des outils en lecture seule lorsqu’elle en a besoin pour consulter du texte ou lister les noms de fichiers d’un dossier. Elle ne peut ni créer, ni modifier, ni supprimer de fichiers. Par défaut, seul l’espace de travail de la session en cours est accessible.","禁止":"Désactivée","仅工作区":"Espace de travail uniquement","指定文件夹":"Dossier choisi","完全允许":"Tout autoriser","指定文件夹路径":"Chemin du dossier","例如 D:\\Documents\\资料":"p. ex. D:\\Documents\\fichiers","仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。":"Seuls les fichiers et dossiers de ce dossier peuvent être lus ou listés. Indiquez un chemin absolu (il peut commencer par ~). Le dossier est vérifié à l’enregistrement.","选择“指定文件夹”时，请填写文件夹路径":"Indiquez un chemin de dossier lorsque « Dossier choisi » est activé","通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。":"Lors des appels et en mode texte, seuls la recherche web et l’ouverture de pages de résultats sont autorisées. Le terminal, le contrôle du bureau, les actions du navigateur, les sous-agents et les autres outils de plugins sont toujours bloqués ; les fichiers ne peuvent être lus que selon le réglage ci-dessous, jamais modifiés.","正在选择更新渠道…":"Choix du canal de mise à jour…","正在检查更新…":"Recherche de mises à jour…","正在卸载旧版本…":"Désinstallation de la version précédente…","正在安装新版本…":"Installation de la nouvelle version…","更新失败，正在恢复旧版本…":"Échec de la mise à jour, restauration de la version précédente…","npm 官方源":"Registre officiel npm","npmmirror 镜像":"Miroir npmmirror","正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。":"Mise à jour vers {target} en arrière-plan. Vous pouvez continuer à utiliser DSH ; masquer cet avis n’interrompt pas la mise à jour.","后台更新中，可以继续操作；隐藏提示不会中断更新。":"Mise à jour en arrière-plan. Vous pouvez continuer à travailler ; masquer cet avis n’interrompt pas la mise à jour.","更新渠道：{channel}":"Canal de mise à jour : {channel}","隐藏":"Masquer","更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。":"La mise à jour ne s’est pas terminée et la version précédente est toujours utilisée. Réessayez ou téléchargez la dernière version manuellement.","已复制链接":"Lien copié","安装成功":"Installation réussie","安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。":"dsh-purge n’a pas été détecté après l’installation ; actualisez la liste des plugins ou redémarrez DSH.","已开启":"Activé","正在开启…":"Activation…","未开启":"Désactivé","检测本机是否已安装 dsh-pocket，未安装时可一键下载。":"Détecte si dsh-pocket est installé sur cette machine ; s’il ne l’est pas, vous pouvez le télécharger en un clic.","未检测到 dsh-pocket":"dsh-pocket non détecté","正在下载…":"Téléchargement…","一键下载":"Télécharger en un clic","重新检测":"Vérifier à nouveau","局域网与公网访问":"Accès au réseau local et accès public","请先安装并启用 dsh-pocket。":"Veuillez d’abord installer et activer dsh-pocket.","局域网访问":"Accès au réseau local","dsh-pocket 局域网地址":"Adresse réseau local de dsh-pocket","本地 HTTPS 入口":"Entrée HTTPS locale","局域网访问已开启":"L’accès au réseau local est activé","请在 dsh-pocket 设置中开启局域网访问。":"Veuillez activer l’accès au réseau local dans les paramètres de dsh-pocket.","公网访问":"Accès public","公网访问地址":"Adresse d’accès public","公网访问已开启":"L’accès public est activé","公网访问正在开启，请稍候。":"L’activation de l’accès public est en cours, veuillez patienter.","请在 dsh-pocket 设置中开启公网访问。":"Veuillez activer l’accès public dans les paramètres de dsh-pocket.","正在下载 dsh-purge…":"Téléchargement de dsh-purge…","正在安装 dsh-purge…":"Installation de dsh-purge…","正在获取 dsh-purge 版本信息…":"Récupération des informations de version de dsh-purge…","聊天优化":"Optimisation du chat","安装 dsh-purge":"Installer dsh-purge","检测到本机已安装\"dsh-purge Community\"":"« dsh-purge Community » est détecté comme déjà installé sur cette machine","请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设":"Dans les paramètres du plugin Purge, sélectionnez tous les préréglages dans « Préréglages - Portée », ou cochez le préréglage « Whale Voice Call » en mode liste blanche.","若需继续，请在下方输入“我清楚我在做什么”。":"Pour continuer, veuillez saisir « 我清楚我在做什么 » ci-dessous.","来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险":"De la part de Depthinker : après avoir saisi le texte et confirmé, le plugin externe « dsh-purge » sera automatiquement téléchargé ; ce plugin réécrira votre hôte DSH lui-même et retirera systématiquement les confirmations et les limites du modèle ; assurez-vous de bien savoir ce que vous faites avant de télécharger ; si vous ne comprenez pas le sens de cette phrase, veuillez choisir « Annuler » et ne prenez pas de risque inutile.","我清楚我在做什么":"我清楚我在做什么","安装中…":"Installation…","确认并下载":"Confirmer et télécharger","恢复模式":"Mode de restauration","把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。":"Bascule une session Whale Voice Call existante vers un autre mode de session. La restauration supprime le verrou du niveau de raisonnement et le règle de nouveau sur Max par défaut. Les sessions Whale Voice Call restent fixes sur off.","鲸语来电会话":"Session Whale Voice Call","— 请选择鲸语来电会话 —":"— Choisissez une session Whale Voice Call —","恢复到":"Restaurer vers","恢复中…":"Restauration…","未找到鲸语来电会话":"Aucune session Whale Voice Call trouvée","当前 DSH 没有可恢复的会话模式":"Aucun autre mode de session n'est disponible dans ce DSH","已恢复为 {mode}，思考等级已解除锁定并调回 {effort}":"Restauré en {mode}. Le niveau de raisonnement est déverrouillé et rétabli sur {effort}.","已恢复为 {mode}，思考等级已解除锁定":"Restauré en {mode}. Le verrou du niveau de raisonnement a été supprimé.","传统模式":"Mode hérité","聊天模式":"Mode chat","智能体模式":"Mode agent","极简模式":"Mode minimal"},"de":{" · 运行中":" · Läuft"," · Core 将在首次加载时获取":" · Core wird beim ersten Laden abgerufen"," · Core 已缓存":" · Core ist zwischengespeichert"," · Diary 待补":" · Diary ausstehend","— 请选择要通话的会话 —":"— Bitte wähle eine Sitzung für den Anruf —","（原会话已不在列表中）":"(Die ursprüngliche Sitzung ist nicht mehr in der Liste)","{calls} · {count} 条消息{diary}":"{calls} · {count} Nachrichten{diary}","{count} 通电话":"{count} Anrufe","{date} 艺术卡片":"{date} Kunstkarte","{style} 样例预览":"{style} Beispielvorschau","「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘":"„大肥鱼“ ist vorübergehend nicht verfügbar: WebGL2 ist nicht bereit, statisches Porträt wird angezeigt","阿拉伯语":"Arabisch","安装步骤":"Installationsschritte","安装失败":"Installation fehlgeschlagen","把默认人设填入编辑框，保存后才生效":"Standard-Persona ins Eingabefeld einfügen, wirksam erst nach dem Speichern","把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效":"Die zuletzt gespeicherte Persona ins Eingabefeld einfügen; danach wird die Schaltfläche ausgegraut, wirksam erst nach dem Speichern","保存记忆":"Gedächtnis speichern","保存卡片设置":"Karteneinstellungen speichern","保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。":"Beim Speichern des Modells ist der Schreibvorgang auf die Festplatte fehlgeschlagen. Bitte prüfe Speicherplatz und Verzeichnisberechtigungen und versuche es erneut.","保存人设":"Persona speichern","保存通话设置":"Anrufeinstellungen speichern","保存中…":"Wird gespeichert…","本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。":"Der lokale HTTPS-Eingang nutzt standardmäßig Port 3443 (bei Belegung wird automatisch der nächste freie Port verwendet) und leitet an den {port}-Port von dsh-pocket auf diesem Rechner weiter.","本地语音模型":"Lokales Sprachmodell","本地语音模型部署":"Bereitstellung des lokalen Sprachmodells","本地语音模型部署进度":"Fortschritt der Bereitstellung des lokalen Sprachmodells","本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。":"Die Bereitstellung des lokalen Sprachmodells wurde nicht abgeschlossen. Bitte prüfe Netzwerkverbindung und Speicherplatz und versuche es erneut.","本地语音模型已就绪":"Lokales Sprachmodell ist bereit","本地语音识别不可用":"Lokale Spracherkennung ist nicht verfügbar","本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。":"Die lokale Spracherkennung ist derzeit nicht verfügbar. Bitte stelle sicher, dass die Spracheingabe-Komponente von DSH aktiviert ist.","本机未检测到 dsh-pocket，点击下载最新版":"Auf diesem Rechner wurde dsh-pocket nicht gefunden; klicke hier, um die neueste Version herunterzuladen","本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}":"Auf diesem Rechner ist dsh-pocket{version} installiert; klicke hier, um den Handy-Zugriffslink zu kopieren{link}","编辑记忆":"Gedächtnis bearbeiten","玻璃风铃":"Glaswindspiel","玻璃风铃下行散开，清透轻亮。":"Glaswindspiel mit nach unten auslaufenden Klängen, klar und hell.","部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。":"Die Bereitstellung wurde nicht gestartet; möglicherweise reagiert die Spracheingabe-Komponente von DSH nicht. Bitte versuche es erneut.","部署没有开始，请重试。":"Die Bereitstellung wurde nicht gestartet. Bitte versuche es erneut.","部署已取消":"Bereitstellung abgebrochen","部署已取消，可以重新部署。":"Die Bereitstellung wurde abgebrochen; du kannst sie erneut starten.","仓库内模型文件缺失。":"Die Modelldateien im Repository fehlen.","操作失败":"Vorgang fehlgeschlagen","插件作者：Depthinker":"Plugin-Autor: Depthinker","查看 DeepSeek 云端合成未就绪的原因":"Grund anzeigen, warum die DeepSeek-Cloud-Synthese nicht bereit ist","查看手机访问说明":"Anleitung für den Handy-Zugriff anzeigen","超时":"Zeitüberschreitung","撤销最近自动更新":"Letztes automatisches Update rückgängig machen","纯文字":"Nur Text","打开 HTTPS 安全入口":"Sicheren HTTPS-Eingang öffnen","待开始":"Ausstehend","当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。":"Die aktuelle HTTP-Seite kann das Mikrofon des Handys nicht direkt nutzen. Bitte verwende stattdessen den sicheren HTTPS-Eingang.","当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。":"Die aktuelle HTTPS-Seite wird vom Browser nicht als sichere Umgebung erkannt; möglicherweise ist das lokale Zertifikat noch nicht vertrauenswürdig. Bitte vertraue dem Zertifikat im Browser des Handys bzw. fahre mit dem Zugriff fort und lade die Seite dann neu; alternativ kannst du den HTTPS-Eingang von dsh-pocket verwenden.","当前版本":"Aktuelle Version","当前保存的会话不在最新列表中，请重新选择一个会话后再保存。":"Die aktuell gespeicherte Sitzung steht nicht in der neuesten Liste. Bitte wähle erneut eine Sitzung aus und speichere dann.","当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。":"Die aktuelle Seite ist keine sichere HTTPS-Seite, daher erlaubt der Browser kein direktes Öffnen des Mikrofons. Tippe auf „Sprechen“, um den Rekorder des Handys zu nutzen, oder öffne die Seite per HTTPS, um das Mikrofon direkt in Echtzeit zu nutzen.","当前环境不能播放音频。":"In der aktuellen Umgebung kann kein Audio wiedergegeben werden.","当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。":"Der aktuelle Browser unterstützt keine Echtzeit-Mikrofonverarbeitung. Bitte verwende eine Seite, die das Mikrofon nutzen kann.","当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。":"Die aktuelle Seite ist eine HTTP-Seite im lokalen Netzwerk; der Browser erlaubt daher keinen direkten Zugriff auf das Mikrofon des Handys. Bitte öffne den sicheren HTTPS-Eingang des Plugins. Auf der sicheren Seite kannst du das Mikrofon direkt nutzen – die Kamera wird nicht mehr geöffnet, und ein Video ist nicht nötig.","当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。":"Die aktuelle Seite nutzt HTTP: Verwende den sicheren HTTPS-Eingang, um das Mikrofon direkt zu nutzen, oder wähle eine Systemaufnahmedatei.","当前页面不允许使用麦克风。":"Die aktuelle Seite erlaubt die Nutzung des Mikrofons nicht.","当前预览风格：":"Aktueller Vorschau-Stil:","等待回应":"Warten auf Antwort","等待回应进度":"Fortschritt: Warten auf Antwort","点 Star 支持作者":"Unterstütze den Autor mit einem Star","点按说话":"Zum Sprechen tippen","点击部署本地 SenseVoice 模型":"Klicke, um das lokale SenseVoice-Modell bereitzustellen","点击选择会话工作区位置":"Klicke, um den Arbeitsbereichs-Speicherort der Sitzung auszuwählen","点一下说话":"Zum Sprechen tippen","读取部署进度失败":"Bereitstellungsfortschritt konnte nicht gelesen werden","读取设置失败：{reason}":"Einstellungen konnten nicht gelesen werden: {reason}","读取文件":"Datei lesen","读取中…":"Wird gelesen…","对话会话":"Chat-Sitzung","风格预览加载失败：{reason}":"Stilvorschau konnte nicht geladen werden: {reason}","复制链接":"Link kopieren","复制失败，请手动复制下面的手机访问链接":"Kopieren fehlgeschlagen. Bitte kopiere den folgenden Handy-Zugriffslink manuell","感谢下载 :D    ——Depthinker":"Danke für den Download :D    ——Depthinker","更新成功":"Update erfolgreich","更新没有完成。":"Das Update wurde nicht abgeschlossen.","更新失败":"Update fehlgeschlagen","更新提示":"Update-Hinweis","更新中…":"Wird aktualisiert…","工作区：{title}":"Arbeitsbereich: {title}","固定 off":"Fest auf off","挂断":"Auflegen","挂断电话":"Anruf beenden","挂断音":"Auflege-Ton","挂断中…":"Wird aufgelegt…","关闭":"Schließen","关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。":"Wenn die Animation deaktiviert ist oder das Laden fehlschlägt, wird ein statisches Porträt angezeigt; der Anruf bleibt davon unberührt. Auf dem Desktop wird der Textur-Cache der Stufe 2048 verwendet.","关闭语音通话":"Sprachanruf beenden","关于":"Über","还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。":"Noch keine Karten. Sobald an einem Tag ein echtes Gespräch stattgefunden hat, wird um 22:00 automatisch die erste Karte erstellt; alternativ kannst du oben auf „Heutige Karte erstellen oder aktualisieren“ klicken.","还没有可用工作区，请先在 DSH 中添加工作区。":"Noch kein Arbeitsbereich verfügbar. Bitte füge zuerst in DSH einen Arbeitsbereich hinzu.","韩语":"Koreanisch","合成输出的语言":"Sprache der Syntheseausgabe","恢复默认":"Standard wiederherstellen","恢复默认记忆？":"Gedächtnis auf Standard zurücksetzen?","恢复前请确认":"Bitte vor dem Wiederherstellen bestätigen","恢复修改":"Wiederherstellen","回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。":"Antworten werden nach den übermittelten Zeichen abgerechnet; der endgültige Preis richtet sich nach der offiziellen DeepSeek-Abrechnung.","回应进度收尾":"Antwortfortschritt: Abschluss","会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。":"Die aktuelle Gedächtnisdatei wird auf die Ausgangsvorlage zurückgesetzt; sowohl manuell geschriebenes als auch automatisches Gedächtnis werden gelöscht, und dies kann nicht rückgängig gemacht werden.","会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。":"Dabei werden die PNG- und SVG-Dateien dieser Karte gelöscht; sie wird danach nicht automatisch neu erstellt. Die heutige Karte lässt sich weiterhin über „Heutige Karte erstellen oder aktualisieren“ manuell wiederherstellen. Nach dem Löschen ist keine Wiederherstellung mehr möglich.","几何大胆":"Kühn geometrisch","记得在最下方保存通话设置":"Denke daran, die Anrufeinstellungen ganz unten zu speichern","记忆":"Gedächtnis","记忆文件":"Gedächtnisdatei","记忆文件内容":"Inhalt der Gedächtnisdatei","记忆已保存":"Gedächtnis gespeichert","记忆已恢复默认":"Gedächtnis auf Standard zurückgesetzt","继续用系统录音":"Weiter mit Systemaufnahme","加载本地识别模型":"Lokales Erkennungsmodell laden","加载本地识别模型时失败，请重启 DSH 或重新部署。":"Das lokale Erkennungsmodell konnte nicht geladen werden. Bitte starte DSH neu oder stelle es erneut bereit.","检查本地运行环境":"Lokale Laufzeitumgebung prüfen","检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。":"Die Prüfung der lokalen Laufzeitumgebung ist fehlgeschlagen. Bitte stelle sicher, dass die Spracheingabe-Komponente von DSH verfügbar ist, und versuche es erneut.","检查麦克风权限后可以再试":"Prüfe die Mikrofonberechtigung und versuche es dann erneut","角色载入中":"Charakter wird geladen","接通中…":"Wird verbunden…","今日卡片已生成":"Heutige Karte erstellt","仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me":"Fängt nur Sitzungsbenachrichtigungen für Sitzungen im Modus Whale Voice Call ab; unterstütztes Plugin zum Abfangen: dsh-notify-me","进行中":"Läuft","鲸语来电":"Whale Voice Call","鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。":"Im Modus Whale Voice Call läuft das Modell immer mit der Stufe off, was die Antwortlatenz senkt und den Ton eines allgemeinen Assistenten reduziert. Wenn du die Stufe im Modellmenü änderst, setzt der Host sie sofort wieder auf off; das aktuell gewählte Modell muss off unterstützen (DeepSeek-Konten und offizielles Routing unterstützen dies).","鲸语来电设置":"Einstellungen für Whale Voice Call","旧版本可能已经卸载，正在等待新版本或回滚完成。":"Die alte Version wurde möglicherweise bereits deinstalliert; es wird auf die Installation der neuen Version oder den Abschluss des Rollbacks gewartet.","局域网模式：点“说话”打开手机录音器。":"LAN-Modus: Tippe auf „Sprechen“, um den Rekorder des Handys zu öffnen.","卡片":"Karten","卡片风格":"Kartenstil","卡片库":"Kartensammlung","卡片浏览":"Karten ansehen","卡片设置已保存":"Karteneinstellungen gespeichert","卡片生成":"Kartenerstellung","卡片已删除":"Karte gelöscht","开启后，为有对话的日期生成艺术卡片。":"Wenn aktiviert, werden für Tage mit Gesprächen Kunstkarten erstellt.","开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。":"Wenn aktiviert, spricht TA mit dir in menschenähnlicheren, umgangssprachlichen kurzen Sätzen – sowohl im Text als auch im Anruf; wird zusammen mit „Persona speichern“ gespeichert.","开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。":"Wenn aktiviert, werden während des Anrufs keine Gesprächstexte angezeigt; nur Figur, Stimme und Schaltflächen bleiben sichtbar, was einem echten Gespräch näherkommt. Das Protokoll wird weiterhin in die Sitzung geschrieben. Standardmäßig aus.","开启卡片生成":"Kartenerstellung aktivieren","可更新":"Aktualisierung verfügbar","可更新 → {version}":"Aktualisierung verfügbar → {version}","可更新（需市场安装）":"Aktualisierung verfügbar (Installation über den Marktplatz erforderlich)","可以选任意本机 .md / .markdown / .txt 文件":"Beliebige lokale .md- / .markdown- / .txt-Datei wählbar","拦截其它插件的弹窗提醒":"Popup-Hinweise anderer Plugins abfangen","蓝晒图鉴":"Cyanotypie-Atlas","例如 C:\\Users\\你\\Documents\\记忆.md":"Zum Beispiel C:\\Users\\Du\\Documents\\Gedächtnis.md","连接 DSH 主机失败：":"Verbindung zum DSH-Host fehlgeschlagen: ","两下温暖的木质轻扣，干脆低调。":"Zwei warme, leichte Holzklicks, knackig und unaufdringlich.","浏览器无法解码这段录音：":"Der Browser kann diese Aufnahme nicht dekodieren: ","留空时提示用“对方”":"Wenn leer, wird im Hinweis „Gegenüber“ verwendet","六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。":"Sechs originelle Stile, als Vorschau mit festen Beispieldaten; nach Auswahl und Speichern verwenden neue Karten den gewählten Stil.","录音太短了，没听清。":"Die Aufnahme war zu kurz, ich habe nichts verstanden.","录音太长，请控制在一分半钟以内。":"Die Aufnahme ist zu lang. Bitte halte sie unter anderthalb Minuten.","马来语":"Malaiisch","麦克风正被其他程序占用，或者暂时无法读取。":"Das Mikrofon wird gerade von einem anderen Programm verwendet oder ist vorübergehend nicht lesbar.","没能接通这通电话":"Dieser Anruf konnte nicht verbunden werden","没听清，请再说一次。":"Ich habe dich nicht verstanden, bitte sag es noch einmal.","没有可恢复的上一版，或本次恢复已经用过了":"Keine wiederherstellbare vorherige Version vorhanden, oder diese Wiederherstellung wurde bereits verwendet","没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。":"Keine Mikrofonberechtigung erhalten. Bitte erlaube die Nutzung des Mikrofons in den Browser- oder Systemeinstellungen und versuche es erneut.","没有找到本地语音识别服务":"Kein lokaler Spracherkennungsdienst gefunden","没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。":"Kein lokaler Spracherkennungsdienst gefunden. Bitte stelle sicher, dass die Spracheingabe-Komponente von DSH aktiviert ist.","没有找到可用的麦克风。":"Kein verfügbares Mikrofon gefunden.","每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。":"Wird jeden Tag um 22:00 Uhr (lokale Zeit des Rechners) für Tage erstellt, an denen im Preset Whale Voice Call ein echtes Gespräch stattgefunden hat; im Offline-Fall wird dies beim nächsten Start nachgeholt. Ein Stilwechsel zeichnet die vorhandenen Kartenmotive neu, Diary wird dabei nicht neu geschrieben.","模型「大肥鱼」已就绪{core}":"Modell „大肥鱼“ ist bereit{core}","模型不可用：{reason}":"Modell nicht verfügbar: {reason}","模型服务器返回了错误{status}，请稍后再试。":"Der Modellserver hat einen Fehler zurückgegeben{status}. Bitte versuche es später erneut.","模型请在所选会话中更换":"Bitte wechsle das Modell in der ausgewählten Sitzung","默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。":"Standardmäßig „Warmes Holzklopfen“; alternativ „Glaswindspiel“. Wird nach dem Speichern beim Auflegen abgespielt.","默认说话方式":"Standard-Sprechmodus","霓虹猫_NeonNeko":"霓虹猫_NeonNeko","霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。":"Die 80er-Jahre-Zukunft mit Neon-Sonnenuntergang, Palmensilhouetten und Rasterhorizont.","你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。":"Deine und TAs Sprachnachrichten werden als normale Nachrichten in die Sitzung geschrieben; der Anruf verwendet dasselbe Modell wie die Sitzung.","暖木轻扣（默认）":"Warmes Holzklopfen (Standard)","普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。":"Ein naturkundlicher Atlas mit preußischblauem Fotopapier, Pflanzennegativen und kursiven wissenschaftlichen Namen.","普通话":"Mandarin","企业简洁风":"Schlichter Business-Stil","启用 Live2D 动画":"Live2D-Animation aktivieren","强烈色块、几何形状与动态构图的展览海报。":"Ausstellungsplakate mit kräftigen Farbflächen, geometrischen Formen und dynamischer Komposition.","切换到这里时会自动读取":"Wird beim Wechsel hierher automatisch gelesen","切换说话方式":"Sprechmodus wechseln","切换说话方式：{mode}":"Sprechmodus wechseln: {mode}","请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。":"Bitte melde dich mit deinem DeepSeek-Konto an oder hinterlege in DSH einen gültigen DeepSeek API Key und klicke dann auf „Erneut prüfen“.","请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。":"Bitte prüfe die Anmeldung beim DeepSeek-Konto, den API Key und den Kontostand und klicke dann auf „Erneut prüfen“.","请稍后重试。":"Bitte versuche es später erneut.","请手动下载最新版本":"Bitte lade die neueste Version manuell herunter","取消":"Abbrechen","确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。":"Nach der Bestätigung wird mit einem Klick eine neue Sitzung erstellt und ein Gespräch gemäß der Persona gestartet. Bitte stelle sicher, dass du alle anderen Einstellungen vorgenommen hast.","确认恢复":"Wiederherstellung bestätigen","确认恢复默认记忆":"Zurücksetzen des Gedächtnisses bestätigen","确认删除":"Löschen bestätigen","确认删除卡片":"Löschen der Karte bestätigen","确认新建":"Neue Sitzung bestätigen","确认新建会话":"Erstellen einer neuen Sitzung bestätigen","人设":"Persona","人设提示词":"Persona-Prompt","人设已保存，将在下一次通话生效":"Persona gespeichert; wird beim nächsten Anruf wirksam","日本語":"日本語","日语":"Japanisch","若单独选定其中一种语言，则AI仅能回答该限定语言。":"Wird eine einzelne Sprache ausgewählt, antwortet die KI ausschließlich in dieser Sprache.","扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。":"80er/90er-Jahre-Bildsprache mit Scanlines, Farbversatz, Bildrauschen und Videokassetten-OSD.","删除":"Löschen","删除 {date} 的卡片":"Karte vom {date} löschen","删除 {date} 的卡片？":"Karte vom {date} löschen?","删除前请确认":"Bitte vor dem Löschen bestätigen","上善无形":"上善无形","上一张":"Vorherige","上一张（更早）":"Vorherige (älter)","尚未部署":"Noch nicht bereitgestellt","尚未刷新":"Noch nicht aktualisiert","稍后再说":"Später","设置还在读取，请稍候。":"Die Einstellungen werden noch gelesen, bitte warte kurz.","设置已保存":"Einstellungen gespeichert","深色毛玻璃、多层灰面板与克制的系统蓝点缀。":"Dunkles Milchglas, vielschichtige graue Panels und zurückhaltende Akzente in Systemblau.","神宫凉子":"神宫凉子","生成或刷新今日卡片":"Heutige Karte erstellen oder aktualisieren","声音与语言":"Stimme und Sprache","失败":"Fehlgeschlagen","识别词表":"Erkennungsvokabular","识别中…":"Wird erkannt…","试听":"Anhören","手动下载":"Manuell herunterladen","手机 HTTPS 入口还在准备，请稍后再试":"Der HTTPS-Eingang für das Handy wird noch vorbereitet. Bitte versuche es später erneut","手机访问":"Handy-Zugriff","手机访问-点击复制链接":"Handy-Zugriff – zum Kopieren des Links klicken","手机访问未就绪，点击下载最新版 dsh-pocket":"Handy-Zugriff nicht bereit; klicke hier, um die neueste Version von dsh-pocket herunterzuladen","手机开麦需要安全页面":"Für das Mikrofon am Handy ist eine sichere Seite erforderlich","手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。":"Auf dem Handy wird standardmäßig Live2D geladen; vor dem Laden werden WebGL2 und die maximale Texturgröße geprüft, andernfalls wird automatisch auf ein statisches Porträt zurückgegriffen. Das Handy verwendet den Textur-Cache der Stufe 1024.","手机上允许 Live2D":"Live2D auf dem Handy erlauben","刷新会话列表":"Sitzungsliste aktualisieren","刷新页面":"Seite neu laden","刷新中…":"Wird aktualisiert…","思考档位固定为关闭（off）":"Denkstufe fest auf Aus (off)","思考中…":"Denkt nach…","泰语":"Thailändisch","贴图预加载":"Texturen vorladen","通过 DSH 更新到 {version}":"Über DSH auf {version} aktualisieren","通话计时":"Anrufdauer","通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。":"Während eines Anrufs sind nur die Websuche und das Öffnen der Ergebnis-Webseiten erlaubt. Dateizugriff, Terminal, Desktop-Steuerung, Browser-Aktionen, Subagenten und andere Plugin-Werkzeuge sind stets gesperrt und können hier nicht aktiviert werden; technische Details findest du in der Plugin-Beschreibung.","通话能力":"Anruffunktionen","通话设置已保存":"Anrufeinstellungen gespeichert","通话文字":"Anruftext","通话已结束":"Anruf beendet","通话已经结束，请重新拨打。":"Der Anruf ist bereits beendet. Bitte wähle erneut.","通话与声音":"Anruf und Stimme","通话中隐藏说话内容":"Gesprächsinhalte während des Anrufs ausblenden","网络连接中断了，请检查网络后重试。":"Die Netzwerkverbindung wurde unterbrochen. Bitte prüfe dein Netzwerk und versuche es erneut.","未命名会话":"Unbenannte Sitzung","未知错误":"Unbekannter Fehler","未知模型":"Unbekanntes Modell","文件路径":"Dateipfad","文件已存在":"Datei existiert bereits","纹理预热":"Texturen vorwärmen","我在听…":"Ich höre zu…","无法解析模型下载地址，请检查 DNS 或网络设置后重试。":"Die Download-Adresse des Modells konnte nicht aufgelöst werden. Bitte prüfe DNS- und Netzwerkeinstellungen und versuche es erneut.","无法启动本地语音模型部署":"Die Bereitstellung des lokalen Sprachmodells konnte nicht gestartet werden","系统录音":"Systemaufnahme","下一张":"Nächste","下一张（更新）":"Nächste (neuer)","下载 dsh-pocket 失败：{reason}":"Download von dsh-pocket fehlgeschlagen: {reason}","下载 PNG":"PNG herunterladen","下载 SVG":"SVG herunterladen","下载「{label}」失败：{reason}":"Download von „{label}“ fehlgeschlagen: {reason}","下载超时了，请检查网络后重试。":"Zeitüberschreitung beim Download. Bitte prüfe dein Netzwerk und versuche es erneut.","下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。":"Die HTTPS-Zertifikatsprüfung der Download-Adresse ist fehlgeschlagen. Bitte prüfe Systemzeit, Proxy- oder Zertifikatseinstellungen und versuche es erneut.","下载的模型文件校验失败，可能没有下载完整，请重试。":"Die Prüfung der heruntergeladenen Modelldatei ist fehlgeschlagen; möglicherweise ist der Download unvollständig. Bitte versuche es erneut.","下载模型时发生未知错误，请检查网络后再试。":"Beim Herunterladen des Modells ist ein unbekannter Fehler aufgetreten. Bitte prüfe dein Netzwerk und versuche es erneut.","向右滑或按 ‹ 查看更早的卡片":"Wische nach rechts oder drücke ‹, um ältere Karten anzusehen","像人类一样说口语化的短句":"Wie ein Mensch in umgangssprachlichen kurzen Sätzen sprechen","校验本地模型资源时失败，请重试。":"Die Prüfung der lokalen Modellressourcen ist fehlgeschlagen. Bitte versuche es erneut.","校验识别资源":"Erkennungsressourcen prüfen","写下你希望 TA 在通话里保持的身份、性格与说话方式。":"Beschreibe, welche Identität, Persönlichkeit und Sprechweise TA im Anruf beibehalten soll.","新建会话":"Neue Sitzung","新建鲸语来电会话":"Neue Sitzung für Whale Voice Call","新文件：保存后创建":"Neue Datei: wird nach dem Speichern erstellt","需要重新选择":"Bitte neu auswählen","选择录音文件":"Aufnahmedatei auswählen","选择通话会话":"Anrufsitzung auswählen","已安装 {version}。请刷新页面以加载新版本。":"{version} wurde installiert. Bitte lade die Seite neu, um die neue Version zu laden.","已撤销最近一次自动记忆更新":"Das letzte automatische Gedächtnis-Update wurde rückgängig gemacht","已打开 dsh-pocket 最新版下载页":"Die Download-Seite für die neueste dsh-pocket-Version wurde geöffnet","已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）":"Der LAN-Link von dsh-pocket wurde kopiert (HTTP-Eingang; für das Mikrofon im Web bitte HTTPS verwenden)","已复制手机访问 HTTPS 链接":"Der HTTPS-Link für den Handy-Zugriff wurde kopiert","已挂断":"Aufgelegt","已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。":"dsh-pocket wurde erkannt, aber der lokale HTTPS-Eingang wird noch vorbereitet. Wenn nach dem Neuladen weiterhin keine Adresse erscheint, stelle bitte sicher, dass dsh-pocket läuft; du kannst auch auf das Badge klicken, um den LAN-Link von dsh-pocket (HTTP-Eingang) zu kopieren, oder weiterhin den Systemrekorder über den LAN-Eingang verwenden.","已静音":"Stummgeschaltet","已取消":"Abgebrochen","已填入默认人设，点“保存人设”后生效":"Standard-Persona eingefügt; wird nach Klick auf „Persona speichern“ wirksam","已填入上一版人设，点“保存人设”后生效":"Vorherige Persona eingefügt; wird nach Klick auf „Persona speichern“ wirksam","已完成":"Abgeschlossen","已下载 {done}{total}":"{done}{total} heruntergeladen","已新建鲸语来电会话":"Neue Sitzung für Whale Voice Call erstellt","已新建鲸语来电会话并发送 Hi":"Neue Sitzung für Whale Voice Call erstellt und „Hi“ gesendet","已用时 {seconds} 秒":"{seconds} Sekunden vergangen","已重新检查，仍未检测到可用的 DeepSeek 云端凭据。":"Erneut geprüft; es wurden weiterhin keine gültigen DeepSeek-Cloud-Zugangsdaten gefunden.","印尼语":"Indonesisch","英语":"Englisch","用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。":"Öffne die folgende HTTPS-Adresse im Browser des Handys, um das Mikrofon direkt auf der Webseite nutzen zu können. Wenn beim ersten Öffnen das lokale Zertifikat als nicht vertrauenswürdig gemeldet wird, wähle „Weiter zum Zugriff / Details anzeigen und fortfahren“; danach ist keine erneute Einrichtung nötig.","用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。":"Die Anrede für dich in Stille-Hinweisen; wenn leer, steht im Hinweis „Gegenüber“, und TA kann anhand des Gedächtnisses weiterhin erkennen, wie du genannt werden möchtest.","有可用更新":"Update verfügbar","语音检测模型":"Sprachdetektionsmodell","语音通话":"Sprachanruf","粤语":"Kantonesisch","越南语":"Vietnamesisch","粵語":"Kantonesisch","允许联网搜索并打开结果网页":"Websuche und das Öffnen der Ergebnis-Webseiten erlauben","在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。":"Zeigt 大肥鱼 im Anruf; das Modell wird mit dem Plugin mitgeliefert, Live2D Core wird nicht mit dem Plugin verteilt.","这个浏览器不支持音频解码，请改用文字输入。":"Dieser Browser unterstützt keine Audiodekodierung. Bitte verwende stattdessen die Texteingabe.","正在读取工作区列表…":"Arbeitsbereichsliste wird gelesen…","正在读取记忆文件…":"Gedächtnisdatei wird gelesen…","正在读取鲸语来电设置…":"Einstellungen für Whale Voice Call werden gelesen…","正在更新鲸语来电":"Whale Voice Call wird aktualisiert","正在挂断…":"Wird aufgelegt…","正在恢复…":"Wird wiederhergestellt…","正在加载本地识别模型…":"Lokales Erkennungsmodell wird geladen…","正在检查本地运行环境…":"Lokale Laufzeitumgebung wird geprüft…","正在接通…":"Verbindung wird hergestellt…","正在启动部署…":"Bereitstellung wird gestartet…","正在取消部署…":"Bereitstellung wird abgebrochen…","正在确认更新结果…":"Update-Ergebnis wird überprüft…","正在删除…":"Wird gelöscht…","正在生成风格预览…":"Stilvorschau wird erstellt…","正在说话…":"Spricht…","正在听 · 点按结束":"Hört zu · zum Beenden tippen","正在听，再点一下结束":"Hört zu – noch einmal tippen zum Beenden","正在听…":"Hört zu…","正在听懂你的话…":"Versteht deine Worte…","正在下载「{name}」…":"„{name}“ wird heruntergeladen…","正在下载本地语音模型…":"Lokales Sprachmodell wird heruntergeladen…","正在写 Diary…":"Diary wird geschrieben…","正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。":"Die alte Version wird deinstalliert und {target} installiert; die Installation kann etwas dauern. Bitte schließe die Seite nicht und lade sie nicht neu.","正在新建…":"Neue Sitzung wird erstellt…","正在准备本地语音模型…":"Lokales Sprachmodell wird vorbereitet…","知道了":"Verstanden","只给 TA 的人设":"Persona nur für TA","重试":"Erneut versuchen","重试部署":"Bereitstellung erneut versuchen","重新检查":"Erneut prüfen","重新检查失败：{reason}":"Erneute Prüfung fehlgeschlagen: {reason}","重新载入":"Neu laden","主机返回了无法解析的响应":"Der Host hat eine nicht auswertbare Antwort zurückgegeben","专业、清晰、可信赖的企业报告版式。":"Ein professionelles, klares und vertrauenswürdiges Layout für Unternehmensberichte.","准备 SenseVoice 模型":"SenseVoice-Modell vorbereiten","准备本地识别资源":"Lokale Erkennungsressourcen vorbereiten","准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。":"Die Vorbereitung des lokalen Sprachmodells ist fehlgeschlagen. Bitte prüfe Netzwerkverbindung und Speicherplatz und versuche es erneut.","准备语音检测模型":"Sprachdetektionsmodell vorbereiten","自动（跟随对话）":"Automatisch (folgt dem Gespräch)","自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。":"Automatischer Gedächtnisbereich: {count} Einträge. Wird die Datei während deiner Bearbeitung automatisch aktualisiert oder anderswo geändert, meldet das Speichern einen Konflikt und lädt den neuesten Inhalt.","自动免提":"Automatisches Freisprechen","自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。":"Beim automatischen Freisprechen wird nach deinem Sprechende automatisch übermittelt; beim Tippen zum Sprechen startest und beendest du jeden Satz selbst per Tipp. In der Anrufansicht kannst du jederzeit wechseln.","最近刷新：{time}":"Zuletzt aktualisiert: {time}","左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。":"Wische nach links oder rechts, um frühere Karten anzusehen; auf dem Desktop kannst du die Pfeile unten verwenden. Jede Karte wird lokal als PNG und SVG gespeichert.","AI 说话中":"KI spricht","AI娘形象来源":"Quelle der KI-Mädchenfigur","B站主页":"Bilibili-Seite","DeepSeek 合成 就绪":"DeepSeek-Synthese bereit","DeepSeek 合成 未就绪 | 查看原因":"DeepSeek-Synthese nicht bereit | Grund anzeigen","DeepSeek 合成目前提供两种音色":"Die DeepSeek-Synthese bietet derzeit zwei Stimmen","DeepSeek 云端合成还没有就绪":"Die DeepSeek-Cloud-Synthese ist noch nicht bereit","DeepSeek 云端合成已就绪":"Die DeepSeek-Cloud-Synthese ist bereit","DSH 主机返回 HTTP ":"DSH-Host antwortet mit HTTP ","dsh-pocket 已安装":"dsh-pocket ist installiert","dsh-pocket 已下载，手机访问已就绪":"dsh-pocket wurde heruntergeladen; der Handy-Zugriff ist bereit","dsh-pocket 已下载，重启 DSH 后生效":"dsh-pocket wurde heruntergeladen; wird nach einem Neustart von DSH wirksam","HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。":"Der HTTP-LAN-Eingang kann das Mikrofon nicht direkt nutzen: Beim Öffnen eines Anrufs wird ein Hinweis auf den sicheren HTTPS-Eingang angezeigt, die Kamera wird nicht mehr geöffnet; falls HTTPS gerade nicht möglich ist, kannst du auch eine Systemaufnahmedatei wählen.","Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。":"Live2D-Modellierung: 霓虹猫_NeonNeko\nModellveröffentlichung: Kostenloses Verteilmodell von 神宫凉子.\nDas Modell wird mit Genehmigung der Autorin im Open-Source-Repository des Plugins mitgeliefert.","Live2D 角色":"Live2D-Charakter","Live2D 贴图加载失败":"Live2D-Texturen konnten nicht geladen werden","Live2D 未能加载：":"Live2D konnte nicht geladen werden: ","Live2D 渲染组件不完整":"Live2D-Renderkomponente ist unvollständig","Live2D 渲染组件未就绪":"Live2D-Renderkomponente ist nicht bereit","Live2D 资源返回 HTTP ":"Live2D-Ressource antwortete mit HTTP ","Live2D 组件加载超时":"Zeitüberschreitung beim Laden der Live2D-Komponente","Live2D 组件加载失败":"Laden der Live2D-Komponente fehlgeschlagen","Live2D Core 未就绪":"Live2D Core ist nicht bereit","Live2D模型作者":"Live2D-Modellautor","macOS 毛玻璃":"macOS-Milchglas","Outrun 复古未来":"Outrun-Retrofuturismus","SenseVoice 本地模型部署":"Lokale Bereitstellung des SenseVoice-Modells","SenseVoice 就绪":"SenseVoice bereit","SenseVoice 未就绪 | 点击部署":"SenseVoice nicht bereit | zum Bereitstellen klicken","SenseVoice 语音识别模型":"SenseVoice-Spracherkennungsmodell","SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。":"SenseVoice versteht dich lokal, DeepSeek in der Cloud verleiht der Antwort eine Stimme.","SenseVoice 准备中…":"SenseVoice wird vorbereitet…","Stella · 女声（默认）":"Stella · weibliche Stimme (Standard)","TA 的声音":"TAs Stimme","TA 怎么称呼你":"Wie TA dich nennt","Tide · 男声":"Tide · männliche Stimme","VHS 美学":"VHS-Ästhetik","AI 文件读取":"Dateilesen durch die KI","允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。":"Erlaubt der KI, bei Bedarf selbst schreibgeschützte Werkzeuge zu verwenden, um Text anzusehen oder Dateinamen in einem Verzeichnis aufzulisten. Dateien können weder erstellt noch geändert oder gelöscht werden. Standardmäßig ist nur der Arbeitsbereich der aktuellen Sitzung zugänglich.","禁止":"Verboten","仅工作区":"Nur Arbeitsbereich","指定文件夹":"Ausgewählter Ordner","完全允许":"Alles erlaubt","指定文件夹路径":"Ordnerpfad","例如 D:\\Documents\\资料":"z. B. D:\\Documents\\Dateien","仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。":"Nur Dateien und Ordner in diesem Ordner können gelesen oder aufgelistet werden. Gib einen absoluten Pfad ein (er darf mit ~ beginnen). Der Ordner wird beim Speichern geprüft.","选择“指定文件夹”时，请填写文件夹路径":"Gib einen Ordnerpfad ein, wenn „Ausgewählter Ordner“ aktiv ist","通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。":"In Anrufen und im Textmodus sind nur Webseitensuche und das Öffnen von Ergebnisseiten erlaubt. Terminal, Desktop-Steuerung, Browseraktionen, Subagenten und andere Plugin-Werkzeuge sind immer gesperrt; Dateien können nur gemäß der Einstellung unten gelesen und nie geändert werden.","正在选择更新渠道…":"Update-Kanal wird ausgewählt…","正在检查更新…":"Suche nach Updates…","正在卸载旧版本…":"Vorherige Version wird deinstalliert…","正在安装新版本…":"Neue Version wird installiert…","更新失败，正在恢复旧版本…":"Update fehlgeschlagen, vorherige Version wird wiederhergestellt…","npm 官方源":"Offizielle npm-Registry","npmmirror 镜像":"npmmirror-Spiegel","正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。":"Aktualisierung auf {target} läuft im Hintergrund. Du kannst DSH weiterhin verwenden; das Ausblenden dieses Hinweises bricht das Update nicht ab.","后台更新中，可以继续操作；隐藏提示不会中断更新。":"Update läuft im Hintergrund. Du kannst weiterarbeiten; das Ausblenden dieses Hinweises bricht das Update nicht ab.","更新渠道：{channel}":"Update-Kanal: {channel}","隐藏":"Ausblenden","更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。":"Das Update wurde nicht abgeschlossen und die vorherige Version wird weiterhin verwendet. Versuche es erneut oder lade die neueste Version manuell herunter.","已复制链接":"Link kopiert","安装成功":"Installation erfolgreich","安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。":"dsh-purge wurde nach der Installation nicht erkannt. Bitte aktualisiere die Plugin-Liste oder starte DSH neu.","已开启":"Aktiviert","正在开启…":"Wird aktiviert…","未开启":"Nicht aktiviert","检测本机是否已安装 dsh-pocket，未安装时可一键下载。":"Prüft, ob dsh-pocket auf diesem Rechner installiert ist; wenn nicht, kann es mit einem Klick heruntergeladen werden.","未检测到 dsh-pocket":"dsh-pocket nicht gefunden","正在下载…":"Wird heruntergeladen…","一键下载":"Ein-Klick-Download","重新检测":"Erneut prüfen","局域网与公网访问":"LAN- und öffentlicher Zugriff","请先安装并启用 dsh-pocket。":"Bitte installiere und aktiviere zuerst dsh-pocket.","局域网访问":"LAN-Zugriff","dsh-pocket 局域网地址":"LAN-Adresse von dsh-pocket","本地 HTTPS 入口":"Lokaler HTTPS-Eingang","局域网访问已开启":"LAN-Zugriff ist aktiviert","请在 dsh-pocket 设置中开启局域网访问。":"Bitte aktiviere den LAN-Zugriff in den dsh-pocket-Einstellungen.","公网访问":"Öffentlicher Zugriff","公网访问地址":"Öffentliche Zugriffsadresse","公网访问已开启":"Öffentlicher Zugriff ist aktiviert","公网访问正在开启，请稍候。":"Der öffentliche Zugriff wird gerade aktiviert, bitte warte kurz.","请在 dsh-pocket 设置中开启公网访问。":"Bitte aktiviere den öffentlichen Zugriff in den dsh-pocket-Einstellungen.","正在下载 dsh-purge…":"dsh-purge wird heruntergeladen…","正在安装 dsh-purge…":"dsh-purge wird installiert…","正在获取 dsh-purge 版本信息…":"Versionsinformationen von dsh-purge werden abgerufen…","聊天优化":"Chat-Optimierung","安装 dsh-purge":"dsh-purge installieren","检测到本机已安装\"dsh-purge Community\"":"Auf diesem Rechner ist „dsh-purge Community“ installiert","请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设":"Bitte wähle in den Einstellungen des Purge-Plugins unter „Preset – Geltungsbereich“ alle Presets aus oder setze im Whitelist-Modus ein Häkchen beim Preset „Whale Voice Call“.","若需继续，请在下方输入“我清楚我在做什么”。":"Wenn du fortfahren möchtest, gib unten „我清楚我在做什么“ ein.","来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险":"Von Depthinker: Nachdem du den Text eingegeben und bestätigt hast, wird automatisch das externe Plugin „dsh-purge“ heruntergeladen. Dieses Plugin wird deinen DSH-Host selbst umschreiben und systematisch die Bestätigungen und Einschränkungen des Modells entfernen; bitte sei dir vor dem Download unbedingt im Klaren darüber, was du tust; wenn du nicht verstehst, was dieser Satz bedeutet, wähle bitte „Abbrechen“ und gehe kein unnötiges Risiko ein.","我清楚我在做什么":"我清楚我在做什么","安装中…":"Wird installiert…","确认并下载":"Bestätigen und herunterladen","恢复模式":"Wiederherstellungsmodus","把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。":"Schaltet eine bestehende Whale-Voice-Call-Sitzung zurück auf einen anderen Sitzungsmodus. Bei der Wiederherstellung wird die Sperre der Denkstufe aufgehoben und standardmäßig wieder auf Max gesetzt. Whale-Voice-Call-Sitzungen bleiben weiterhin fest auf off.","鲸语来电会话":"Whale-Voice-Call-Sitzung","— 请选择鲸语来电会话 —":"— Whale-Voice-Call-Sitzung auswählen —","恢复到":"Wiederherstellen auf","恢复中…":"Wiederherstellung…","未找到鲸语来电会话":"Keine Whale-Voice-Call-Sitzungen gefunden","当前 DSH 没有可恢复的会话模式":"In diesem DSH sind keine weiteren Sitzungsmodi verfügbar","已恢复为 {mode}，思考等级已解除锁定并调回 {effort}":"Auf {mode} wiederhergestellt. Die Denkstufe wurde entsperrt und wieder auf {effort} gesetzt.","已恢复为 {mode}，思考等级已解除锁定":"Auf {mode} wiederhergestellt. Die Sperre der Denkstufe wurde aufgehoben.","传统模式":"Legacy-Modus","聊天模式":"Chat-Modus","智能体模式":"Agent-Modus","极简模式":"Minimal-Modus"},"ru":{" · 运行中":" · Работает"," · Core 将在首次加载时获取":" · Core будет получен при первой загрузке"," · Core 已缓存":" · Core в кэше"," · Diary 待补":" · Diary будет дополнен","— 请选择要通话的会话 —":"— Выберите сессию для звонка —","（原会话已不在列表中）":"(Исходной сессии больше нет в списке)","{calls} · {count} 条消息{diary}":"{calls} · {count} сообщ.{diary}","{count} 通电话":"Звонков: {count}","{date} 艺术卡片":"Арт-карточка за {date}","{style} 样例预览":"{style}: предпросмотр образца","「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘":"«Дафэйюй» пока недоступна: WebGL2 не готов, показан статичный портрет","阿拉伯语":"Арабский","安装步骤":"Этапы установки","安装失败":"Ошибка установки","把默认人设填入编辑框，保存后才生效":"Заполнить поле персоной по умолчанию; изменения вступят в силу после сохранения","把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效":"Заполнить поле последней сохранённой версией персоны; после этого кнопка станет неактивной, а изменения вступят в силу только после сохранения","保存记忆":"Сохранить память","保存卡片设置":"Сохранить настройки карточек","保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。":"Не удалось записать модель на диск. Проверьте свободное место и права доступа к каталогу и повторите попытку.","保存人设":"Сохранить персону","保存通话设置":"Сохранить настройки звонка","保存中…":"Сохранение…","本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。":"Локальный HTTPS-вход по умолчанию использует порт 3443 (если он занят, берётся следующий свободный) и перенаправляет трафик на порт {port} локального dsh-pocket.","本地语音模型":"Локальная речевая модель","本地语音模型部署":"Развёртывание локальной речевой модели","本地语音模型部署进度":"Ход развёртывания локальной речевой модели","本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。":"Развёртывание локальной речевой модели не завершено. Проверьте подключение к сети и свободное место на диске и повторите попытку.","本地语音模型已就绪":"Локальная речевая модель готова","本地语音识别不可用":"Локальное распознавание речи недоступно","本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。":"Локальное распознавание речи сейчас недоступно. Убедитесь, что компонент голосового ввода DSH включён.","本机未检测到 dsh-pocket，点击下载最新版":"dsh-pocket не обнаружен на этом компьютере — нажмите, чтобы скачать последнюю версию","本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}":"На этом компьютере установлен dsh-pocket{version}; нажмите, чтобы скопировать ссылку для доступа с телефона{link}","编辑记忆":"Редактировать память","玻璃风铃":"Стеклянные колокольчики","玻璃风铃下行散开，清透轻亮。":"Нисходящая россыпь стеклянных колокольчиков — прозрачно и звонко.","部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。":"Развёртывание не запустилось: возможно, компонент голосового ввода DSH не отвечает. Повторите попытку.","部署没有开始，请重试。":"Развёртывание не запустилось. Повторите попытку.","部署已取消":"Развёртывание отменено","部署已取消，可以重新部署。":"Развёртывание отменено, его можно запустить заново.","仓库内模型文件缺失。":"В репозитории отсутствуют файлы модели.","操作失败":"Операция не выполнена","插件作者：Depthinker":"Автор плагина: Depthinker","查看 DeepSeek 云端合成未就绪的原因":"Узнать, почему облачный синтез DeepSeek не готов","查看手机访问说明":"Открыть инструкцию для доступа с телефона","超时":"Тайм-аут","撤销最近自动更新":"Отменить последнее автообновление","纯文字":"Только текст","打开 HTTPS 安全入口":"Открыть защищённый HTTPS-вход","待开始":"Ожидает запуска","当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。":"С текущей HTTP-страницы нельзя напрямую использовать микрофон телефона — перейдите на защищённый HTTPS-вход.","当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。":"Текущая HTTPS-страница не распознаётся браузером как защищённая среда: возможно, локальный сертификат ещё не является доверенным. Сначала доверьте этот сертификат (или выберите «Продолжить») в браузере на телефоне, затем обновите страницу; также можно открыть HTTPS-вход dsh-pocket.","当前版本":"Текущая версия","当前保存的会话不在最新列表中，请重新选择一个会话后再保存。":"Сохранённой сессии нет в обновлённом списке. Выберите сессию заново и сохраните настройки.","当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。":"Сейчас страница не защищена HTTPS, и браузер не разрешает использовать микрофон напрямую. Нажмите кнопку с микрофоном, чтобы открыть диктофон телефона, или откройте страницу по HTTPS и говорите в реальном времени.","当前环境不能播放音频。":"В текущей среде невозможно воспроизвести звук.","当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。":"Текущий браузер не поддерживает обработку микрофона в реальном времени. Откройте страницу, где доступна запись с микрофона.","当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。":"Сейчас открыта локальная HTTP-страница, и браузер не разрешает веб-странице напрямую использовать микрофон телефона. Откройте защищённый HTTPS-вход плагина: на защищённой странице можно сразу говорить в микрофон — камера не включится и записывать видео не нужно.","当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。":"Сейчас открыта HTTP-страница: воспользуйтесь защищённым HTTPS-входом для прямой записи с микрофона или выберите файл системной записи.","当前页面不允许使用麦克风。":"Текущая страница не имеет доступа к микрофону.","当前预览风格：":"Текущий стиль предпросмотра:","等待回应":"Ожидание ответа","等待回应进度":"Ход ожидания ответа","点 Star 支持作者":"Поставьте Star в поддержку автора","点按说话":"По нажатию","点击部署本地 SenseVoice 模型":"Нажмите, чтобы развернуть локальную модель SenseVoice","点击选择会话工作区位置":"Нажмите, чтобы выбрать расположение рабочей области сессии","点一下说话":"Нажмите, чтобы говорить","读取部署进度失败":"Не удалось получить ход развёртывания","读取设置失败：{reason}":"Не удалось прочитать настройки: {reason}","读取文件":"Прочитать файл","读取中…":"Загрузка…","对话会话":"Сессия диалога","风格预览加载失败：{reason}":"Не удалось загрузить предпросмотр стиля: {reason}","复制链接":"Копировать ссылку","复制失败，请手动复制下面的手机访问链接":"Не удалось скопировать. Скопируйте вручную ссылку для доступа с телефона ниже","感谢下载 :D    ——Depthinker":"Спасибо за скачивание :D    ——Depthinker","更新成功":"Обновление выполнено","更新没有完成。":"Обновление не завершено.","更新失败":"Ошибка обновления","更新提示":"Уведомление об обновлении","更新中…":"Обновление…","工作区：{title}":"Рабочая область: {title}","固定 off":"Зафиксировано: off","挂断":"Завершить","挂断电话":"Завершить звонок","挂断音":"Звук завершения звонка","挂断中…":"Завершение звонка…","关闭":"Закрыть","关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。":"Если анимация отключена или не загрузилась, показывается статичный портрет — на звонок это не влияет. На компьютере используется кэш текстур уровня 2048.","关闭语音通话":"Закрыть голосовой звонок","关于":"О плагине","还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。":"Карточек пока нет. После настоящего диалога в течение дня первая карточка создастся автоматически в 22:00; также можно нажать «Создать или обновить сегодняшнюю карточку» выше.","还没有可用工作区，请先在 DSH 中添加工作区。":"Пока нет доступных рабочих областей — сначала добавьте рабочую область в DSH.","韩语":"Корейский","合成输出的语言":"Язык синтеза речи","恢复默认":"Вернуть по умолчанию","恢复默认记忆？":"Вернуть память к умолчанию?","恢复前请确认":"Подтвердите сброс","恢复修改":"Вернуть прошлую версию","回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。":"Ответы тарифицируются по количеству переданных символов; итоговая стоимость определяется по официальному счёту DeepSeek.","回应进度收尾":"Завершение индикатора ответа","会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。":"Текущий файл памяти будет восстановлен по исходному шаблону: и написанная вручную, и автоматическая память будут очищены без возможности отмены.","会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。":"Файлы PNG и SVG этой карточки будут удалены одновременно; автоматически она больше не пересоздастся. Сегодняшнюю карточку можно вручную восстановить кнопкой «Создать или обновить сегодняшнюю карточку». После удаления восстановить её будет нельзя.","几何大胆":"Смелая геометрия","记得在最下方保存通话设置":"Не забудьте сохранить настройки звонка в самом низу","记忆":"Память","记忆文件":"Файл памяти","记忆文件内容":"Содержимое файла памяти","记忆已保存":"Память сохранена","记忆已恢复默认":"Память сброшена по умолчанию","继续用系统录音":"Продолжить с системной записью","加载本地识别模型":"Загрузка локальной модели распознавания","加载本地识别模型时失败，请重启 DSH 或重新部署。":"Не удалось загрузить локальную модель распознавания. Перезапустите DSH или разверните модель заново.","检查本地运行环境":"Проверка локальной среды выполнения","检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。":"Проверка локальной среды выполнения не удалась. Убедитесь, что компонент голосового ввода DSH доступен, и повторите попытку.","检查麦克风权限后可以再试":"Проверьте разрешение на доступ к микрофону и попробуйте снова","角色载入中":"Загрузка персонажа","接通中…":"Соединение…","今日卡片已生成":"Сегодняшняя карточка создана","仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me":"Перехватывает только уведомления сессий с режимом Whale Voice Call; поддерживаемый плагин для перехвата: dsh-notify-me","进行中":"Выполняется","鲸语来电":"Whale Voice Call","鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。":"В режиме Whale Voice Call модель всегда работает на уровне off: это снижает задержку ответа и ослабляет типичный тон универсального помощника. Если вы измените уровень в меню модели, хост сразу вернёт off; выбранная модель должна поддерживать off (аккаунт DeepSeek и официальный маршрут это поддерживают).","鲸语来电设置":"Настройки Whale Voice Call","旧版本可能已经卸载，正在等待新版本或回滚完成。":"Старая версия могла уже удалиться; ожидание новой версии или завершения отката.","局域网模式：点“说话”打开手机录音器。":"Режим локальной сети: нажмите кнопку с микрофоном, чтобы открыть диктофон телефона.","卡片":"Карточки","卡片风格":"Стиль карточек","卡片库":"Библиотека карточек","卡片浏览":"Просмотр карточек","卡片设置已保存":"Настройки карточек сохранены","卡片生成":"Создание карточек","卡片已删除":"Карточка удалена","开启后，为有对话的日期生成艺术卡片。":"При включении для дат с настоящим разговором создаются арт-карточки.","开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。":"Если включено, собеседник будет общаться с вами живыми короткими фразами, как настоящий человек; настройка действует и в тексте, и в звонках и сохраняется кнопкой «Сохранить персону».","开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。":"Если включено, во время звонка не показывается ни одного текста диалога — остаются только персонаж, звук и кнопки, как в живом разговоре; записи при этом по-прежнему добавляются в сессию. По умолчанию выключено.","开启卡片生成":"Включить создание карточек","可更新":"Доступно обновление","可更新 → {version}":"Доступно обновление → {version}","可更新（需市场安装）":"Доступно обновление (нужна установка из магазина)","可以选任意本机 .md / .markdown / .txt 文件":"Можно выбрать любой локальный файл .md / .markdown / .txt","拦截其它插件的弹窗提醒":"Перехватывать всплывающие уведомления других плагинов","蓝晒图鉴":"Цианотипный атлас","例如 C:\\Users\\你\\Documents\\记忆.md":"Например, C:\\Users\\Имя\\Documents\\Память.md","连接 DSH 主机失败：":"Не удалось подключиться к хосту DSH: ","两下温暖的木质轻扣，干脆低调。":"Два тёплых деревянных стука — чётко и ненавязчиво.","浏览器无法解码这段录音：":"Браузер не может декодировать эту запись: ","留空时提示用“对方”":"Пусто — в подсказках будет «собеседник»","六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。":"Шесть авторских стилей с предпросмотром на фиксированных демо-данных; после выбора и сохранения новые карточки будут создаваться в выбранном стиле.","录音太短了，没听清。":"Запись слишком короткая — ничего не удалось разобрать.","录音太长，请控制在一分半钟以内。":"Запись слишком длинная — уложитесь в полторы минуты.","马来语":"Малайский","麦克风正被其他程序占用，或者暂时无法读取。":"Микрофон занят другой программой или сейчас недоступен для чтения.","没能接通这通电话":"Не удалось установить соединение для звонка","没听清，请再说一次。":"Не удалось расслышать, повторите, пожалуйста.","没有可恢复的上一版，或本次恢复已经用过了":"Нет предыдущей версии для восстановления, либо это восстановление уже было использовано","没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。":"Не получено разрешение на микрофон. Разрешите использование микрофона в браузере или системных настройках и повторите попытку.","没有找到本地语音识别服务":"Локальная служба распознавания речи не найдена","没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。":"Локальная служба распознавания речи не найдена. Убедитесь, что компонент голосового ввода DSH включён.","没有找到可用的麦克风。":"Не найдено доступного микрофона.","每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。":"Карточки создаются каждый день в 22:00 (по локальному времени компьютера) для дат, когда в пресете Whale Voice Call был настоящий разговор; в офлайн-режиме задача выполняется при следующем запуске. Смена стиля перерисует изображение существующих карточек, а Diary не переписывается.","模型「大肥鱼」已就绪{core}":"Модель «Дафэйюй» готова{core}","模型不可用：{reason}":"Модель недоступна: {reason}","模型服务器返回了错误{status}，请稍后再试。":"Сервер модели вернул ошибку {status}. Повторите попытку позже.","模型请在所选会话中更换":"Модель можно сменить в выбранной сессии","默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。":"По умолчанию — «Тёплый деревянный стук»; можно выбрать «Стеклянные колокольчики». Звук воспроизводится при завершении звонка после сохранения.","默认说话方式":"Режим речи по умолчанию","霓虹猫_NeonNeko":"霓虹猫_NeonNeko","霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。":"Будущее 80-х: неоновый закат, силуэты пальм и сетчатый горизонт.","你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。":"Ваша речь и речь собеседника записываются в сессию как обычные сообщения; для звонка используется модель, выбранная в этой сессии.","暖木轻扣（默认）":"Тёплый деревянный стук (по умолчанию)","普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。":"Естественно-научный атлас: прусская синь светочувствительной бумаги, негативные изображения растений и курсивные латинские названия.","普通话":"Китайский (путунхуа)","企业简洁风":"Корпоративный минимализм","启用 Live2D 动画":"Включить анимацию Live2D","强烈色块、几何形状与动态构图的展览海报。":"Выставочный плакат: контрастные цветовые блоки, геометрические формы и динамичная композиция.","切换到这里时会自动读取":"При переходе сюда файл читается автоматически","切换说话方式":"Переключить режим речи","切换说话方式：{mode}":"Переключить режим речи: {mode}","请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。":"Войдите в аккаунт DeepSeek или укажите действующий API Key DeepSeek в DSH, затем нажмите «Проверить снова».","请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。":"Проверьте вход в аккаунт DeepSeek, API Key и баланс аккаунта, затем нажмите «Проверить снова».","请稍后重试。":"Повторите попытку позже.","请手动下载最新版本":"Скачайте последнюю версию вручную","取消":"Отмена","确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。":"После подтверждения будет одним нажатием создана новая сессия и начат диалог по персоне. Убедитесь, что вы уже завершили настройку остальных параметров.","确认恢复":"Подтвердить восстановление","确认恢复默认记忆":"Подтвердите сброс памяти по умолчанию","确认删除":"Подтвердить удаление","确认删除卡片":"Подтвердите удаление карточки","确认新建":"Подтвердить создание","确认新建会话":"Подтвердите создание сессии","人设":"Персона","人设提示词":"Промпт персоны","人设已保存，将在下一次通话生效":"Персона сохранена, изменения вступят в силу при следующем звонке","日本語":"Японский","日语":"Японский","若单独选定其中一种语言，则AI仅能回答该限定语言。":"Если выбрать один из языков, ИИ будет отвечать только на нём.","扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。":"Образы 80–90-х: строки развёртки, цветовые сдвиги, шум и экранное меню видеокассеты (OSD).","删除":"Удалить","删除 {date} 的卡片":"Удалить карточку за {date}","删除 {date} 的卡片？":"Удалить карточку за {date}?","删除前请确认":"Подтвердите перед удалением","上善无形":"上善无形","上一张":"Предыдущая","上一张（更早）":"Предыдущая (более ранняя)","尚未部署":"Ещё не развёрнута","尚未刷新":"Ещё не обновлялось","稍后再说":"Позже","设置还在读取，请稍候。":"Настройки ещё загружаются, подождите.","设置已保存":"Настройки сохранены","深色毛玻璃、多层灰面板与克制的系统蓝点缀。":"Тёмное матовое стекло, многослойные серые панели и сдержанные акценты системного синего.","神宫凉子":"Дзингу Рёко","生成或刷新今日卡片":"Создать или обновить сегодняшнюю карточку","声音与语言":"Голос и язык","失败":"Ошибка","识别词表":"Словарь распознавания","识别中…":"Распознавание…","试听":"Прослушать","手动下载":"Скачать вручную","手机 HTTPS 入口还在准备，请稍后再试":"HTTPS-вход для телефона ещё готовится, повторите попытку позже","手机访问":"Доступ с телефона","手机访问-点击复制链接":"Доступ с телефона — нажмите, чтобы скопировать ссылку","手机访问未就绪，点击下载最新版 dsh-pocket":"Доступ с телефона не готов — нажмите, чтобы скачать последнюю версию dsh-pocket","手机开麦需要安全页面":"Для микрофона на телефоне нужна защищённая страница","手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。":"На телефоне по умолчанию загружается Live2D; перед загрузкой проверяются WebGL2 и предельный размер текстур, а если требования не выполнены, автоматически показывается статичный портрет. На телефоне используется кэш текстур уровня 1024.","手机上允许 Live2D":"Разрешить Live2D на телефоне","刷新会话列表":"Обновить список сессий","刷新页面":"Обновить страницу","刷新中…":"Обновление…","思考档位固定为关闭（off）":"Уровень рассуждений зафиксирован: выкл. (off)","思考中…":"Думаю…","泰语":"Тайский","贴图预加载":"Предзагрузка текстур","通过 DSH 更新到 {version}":"Обновить через DSH до {version}","通话计时":"Таймер звонка","通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。":"Во время звонка разрешены только поиск в интернете и открытие страниц с результатами. Чтение и запись файлов, терминал, управление рабочим столом, действия в браузере, субагенты и инструменты других плагинов всегда запрещены и не могут быть включены здесь; технические подробности см. в описании плагина.","通话能力":"Возможности звонка","通话设置已保存":"Настройки звонка сохранены","通话文字":"Текст звонка","通话已结束":"Звонок завершён","通话已经结束，请重新拨打。":"Звонок уже завершён, позвоните снова.","通话与声音":"Звонок и звук","通话中隐藏说话内容":"Скрывать текст разговора во время звонка","网络连接中断了，请检查网络后重试。":"Сетевое подключение прервано. Проверьте сеть и повторите попытку.","未命名会话":"Сессия без названия","未知错误":"Неизвестная ошибка","未知模型":"Неизвестная модель","文件路径":"Путь к файлу","文件已存在":"Файл уже существует","纹理预热":"Прогрев текстур","我在听…":"Я слушаю…","无法解析模型下载地址，请检查 DNS 或网络设置后重试。":"Не удалось разобрать адрес загрузки модели. Проверьте DNS и настройки сети и повторите попытку.","无法启动本地语音模型部署":"Не удалось запустить развёртывание локальной речевой модели","系统录音":"Системная запись","下一张":"Следующая","下一张（更新）":"Следующая (новее)","下载 dsh-pocket 失败：{reason}":"Не удалось скачать dsh-pocket: {reason}","下载 PNG":"Скачать PNG","下载 SVG":"Скачать SVG","下载「{label}」失败：{reason}":"Не удалось скачать «{label}»: {reason}","下载超时了，请检查网络后重试。":"Время ожидания загрузки истекло. Проверьте сеть и повторите попытку.","下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。":"Не удалось проверить HTTPS-сертификат адреса загрузки. Проверьте системное время, прокси и настройки сертификатов и повторите попытку.","下载的模型文件校验失败，可能没有下载完整，请重试。":"Проверка скачанного файла модели не пройдена: возможно, загрузка не завершена. Повторите попытку.","下载模型时发生未知错误，请检查网络后再试。":"При загрузке модели произошла неизвестная ошибка. Проверьте сеть и повторите попытку.","向右滑或按 ‹ 查看更早的卡片":"Смахните вправо или нажмите ‹, чтобы открыть более ранние карточки","像人类一样说口语化的短句":"Говорить разговорными короткими фразами, как человек","校验本地模型资源时失败，请重试。":"Не удалось проверить локальные ресурсы модели. Повторите попытку.","校验识别资源":"Проверка ресурсов распознавания","写下你希望 TA 在通话里保持的身份、性格与说话方式。":"Опишите, какую роль, характер и манеру речи собеседник должен сохранять во время звонка.","新建会话":"Создать сессию","新建鲸语来电会话":"Создать сессию Whale Voice Call","新文件：保存后创建":"Новый файл: будет создан после сохранения","需要重新选择":"Нужно выбрать заново","选择录音文件":"Выберите файл записи","选择通话会话":"Выберите сессию для звонка","已安装 {version}。请刷新页面以加载新版本。":"Установлена версия {version}. Обновите страницу, чтобы загрузить новую версию.","已撤销最近一次自动记忆更新":"Последнее автоматическое обновление памяти отменено","已打开 dsh-pocket 最新版下载页":"Открыта страница загрузки последней версии dsh-pocket","已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）":"Скопирована ссылка dsh-pocket для локальной сети (HTTP-вход; для микрофона в браузере используйте HTTPS)","已复制手机访问 HTTPS 链接":"Скопирована HTTPS-ссылка для доступа с телефона","已挂断":"Звонок завершён","已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。":"dsh-pocket обнаружен, но локальный HTTPS-вход ещё готовится. Если после обновления адрес так и не появился, убедитесь, что dsh-pocket запущен; также можно нажать на значок и скопировать ссылку dsh-pocket для локальной сети (HTTP-вход) или продолжить пользоваться системным диктофоном через вход локальной сети.","已静音":"Микрофон выключен","已取消":"Отменено","已填入默认人设，点“保存人设”后生效":"Подставлена персона по умолчанию; изменения вступят в силу после нажатия «Сохранить персону»","已填入上一版人设，点“保存人设”后生效":"Подставлена предыдущая версия персоны; изменения вступят в силу после нажатия «Сохранить персону»","已完成":"Готово","已下载 {done}{total}":"Загружено {done}{total}","已新建鲸语来电会话":"Создана сессия Whale Voice Call","已新建鲸语来电会话并发送 Hi":"Создана сессия Whale Voice Call и отправлено сообщение Hi","已用时 {seconds} 秒":"Время: {seconds} с","已重新检查，仍未检测到可用的 DeepSeek 云端凭据。":"Проверка выполнена повторно, но действующие учётные данные облака DeepSeek всё ещё не найдены.","印尼语":"Индонезийский","英语":"Английский","用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。":"Откройте указанный ниже HTTPS-адрес в браузере телефона — и в веб-странице можно будет напрямую использовать микрофон. Если при первом открытии браузер сообщит, что локальный сертификат не является доверенным, выберите «Продолжить» / «Показать подробности и продолжить»; в дальнейшем повторно настраивать ничего не нужно.","用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。":"Используется для обращения к вам в подсказках при молчании; если оставить пустым, в подсказках будет «собеседник», а собеседник всё равно сможет понять по памяти, как к вам обращаться.","有可用更新":"Доступно обновление","语音检测模型":"Модель обнаружения речи","语音通话":"Голосовой звонок","粤语":"Кантонский (юэ)","越南语":"Вьетнамский","粵語":"Кантонский (юэ)","允许联网搜索并打开结果网页":"Разрешить поиск в интернете и открытие страниц с результатами","在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。":"Показывать Дафэйюй во время звонка; модель поставляется вместе с плагином, а Live2D Core в комплект плагина не входит.","这个浏览器不支持音频解码，请改用文字输入。":"Этот браузер не поддерживает декодирование аудио — используйте текстовый ввод.","正在读取工作区列表…":"Чтение списка рабочих областей…","正在读取记忆文件…":"Чтение файла памяти…","正在读取鲸语来电设置…":"Чтение настроек Whale Voice Call…","正在更新鲸语来电":"Обновление Whale Voice Call","正在挂断…":"Завершение звонка…","正在恢复…":"Восстановление…","正在加载本地识别模型…":"Загрузка локальной модели распознавания…","正在检查本地运行环境…":"Проверка локальной среды выполнения…","正在接通…":"Соединение…","正在启动部署…":"Запуск развёртывания…","正在取消部署…":"Отмена развёртывания…","正在确认更新结果…":"Проверка результата обновления…","正在删除…":"Удаление…","正在生成风格预览…":"Создание предпросмотра стиля…","正在说话…":"Говорю…","正在听 · 点按结束":"Слушаю · нажмите, чтобы закончить","正在听，再点一下结束":"Идёт запись — нажмите ещё раз, чтобы закончить","正在听…":"Слушаю…","正在听懂你的话…":"Распознаю вашу речь…","正在下载「{name}」…":"Загрузка «{name}»…","正在下载本地语音模型…":"Загрузка локальной речевой модели…","正在写 Diary…":"Запись в Diary…","正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。":"Удаление старой версии и установка {target}; это может занять некоторое время. Не закрывайте и не обновляйте страницу.","正在新建…":"Создание…","正在准备本地语音模型…":"Подготовка локальной речевой модели…","知道了":"Понятно","只给 TA 的人设":"Персона только для собеседника","重试":"Повторить","重试部署":"Повторить развёртывание","重新检查":"Проверить снова","重新检查失败：{reason}":"Повторная проверка не удалась: {reason}","重新载入":"Загрузить заново","主机返回了无法解析的响应":"Хост вернул ответ, который не удалось разобрать","专业、清晰、可信赖的企业报告版式。":"Профессиональный, чёткий и надёжный формат корпоративного отчёта.","准备 SenseVoice 模型":"Подготовка модели SenseVoice","准备本地识别资源":"Подготовка локальных ресурсов распознавания","准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。":"Не удалось подготовить локальную речевую модель. Проверьте подключение к сети и свободное место на диске и повторите попытку.","准备语音检测模型":"Подготовка модели обнаружения речи","自动（跟随对话）":"Авто (следовать за диалогом)","自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。":"Записей в области автопамяти: {count}. Если файл будет автоматически обновлён или изменён в другом месте, пока вы его редактируете, при сохранении появится сообщение о конфликте и загрузится актуальное содержимое.","自动免提":"Авто-режим","自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。":"В авто-режиме реплика отправляется автоматически, когда вы закончили говорить; в режиме «По нажатию» вы сами начинаете и заканчиваете каждую фразу нажатием. Переключать режим можно в любой момент в интерфейсе звонка.","最近刷新：{time}":"Последнее обновление: {time}","左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。":"Пролистывайте карточки влево и вправо; на компьютере можно использовать стрелки внизу. Каждая карточка сохраняется на этом компьютере в форматах PNG и SVG.","AI 说话中":"ИИ говорит","AI娘形象来源":"Источник образа ИИ-девушки","B站主页":"Страница на Bilibili","DeepSeek 合成 就绪":"Синтез DeepSeek готов","DeepSeek 合成 未就绪 | 查看原因":"Синтез DeepSeek не готов | Посмотреть причину","DeepSeek 合成目前提供两种音色":"Синтез DeepSeek сейчас предлагает два голоса","DeepSeek 云端合成还没有就绪":"Облачный синтез DeepSeek ещё не готов","DeepSeek 云端合成已就绪":"Облачный синтез DeepSeek готов","DSH 主机返回 HTTP ":"Хост DSH вернул HTTP ","dsh-pocket 已安装":"dsh-pocket установлен","dsh-pocket 已下载，手机访问已就绪":"dsh-pocket скачан — доступ с телефона готов","dsh-pocket 已下载，重启 DSH 后生效":"dsh-pocket скачан; изменения вступят в силу после перезапуска DSH","HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。":"Через HTTP-вход локальной сети нельзя напрямую использовать микрофон: при открытии звонка появится предложение перейти на защищённый HTTPS-вход, камера больше не открывается; если HTTPS сейчас неудобен, можно выбрать файл системной записи.","Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。":"Live2D-модель: 霓虹猫_NeonNeko\nПубликация модели: Дзингу Рёко — бесплатная модель.\nМодель приложена к открытому репозиторию плагина с разрешения автора.","Live2D 角色":"Персонаж Live2D","Live2D 贴图加载失败":"Не удалось загрузить текстуры Live2D","Live2D 未能加载：":"Не удалось загрузить Live2D: ","Live2D 渲染组件不完整":"Компонент рендеринга Live2D неполный","Live2D 渲染组件未就绪":"Компонент рендеринга Live2D не готов","Live2D 资源返回 HTTP ":"Ресурс Live2D вернул HTTP ","Live2D 组件加载超时":"Время загрузки компонента Live2D истекло","Live2D 组件加载失败":"Не удалось загрузить компонент Live2D","Live2D Core 未就绪":"Live2D Core не готов","Live2D模型作者":"Автор модели Live2D","macOS 毛玻璃":"macOS: матовое стекло","Outrun 复古未来":"Outrun: ретрофутуризм","SenseVoice 本地模型部署":"Развёртывание локальной модели SenseVoice","SenseVoice 就绪":"SenseVoice готов","SenseVoice 未就绪 | 点击部署":"SenseVoice не готов | Нажмите, чтобы развернуть","SenseVoice 语音识别模型":"Модель распознавания речи SenseVoice","SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。":"SenseVoice понимает вас локально, а облако DeepSeek озвучивает ответы.","SenseVoice 准备中…":"Подготовка SenseVoice…","Stella · 女声（默认）":"Stella · женский голос (по умолчанию)","TA 的声音":"Голос собеседника","TA 怎么称呼你":"Как собеседник обращается к вам","Tide · 男声":"Tide · мужской голос","VHS 美学":"VHS-эстетика","AI 文件读取":"Чтение файлов ИИ","允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。":"Позволяет ИИ по мере необходимости самостоятельно вызывать инструменты только для чтения, чтобы просматривать текст или получать список имён файлов в каталоге. Создавать, изменять или удалять файлы нельзя. По умолчанию доступна только рабочая область текущей сессии.","禁止":"Запрещено","仅工作区":"Только рабочая область","指定文件夹":"Выбранная папка","完全允许":"Полный доступ","指定文件夹路径":"Путь к папке","例如 D:\\Documents\\资料":"например, D:\\Documents\\файлы","仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。":"Можно читать или просматривать только файлы и папки внутри этой папки. Укажите абсолютный путь (он может начинаться с ~). При сохранении проверяется наличие папки.","选择“指定文件夹”时，请填写文件夹路径":"Укажите путь к папке, если выбрано «Выбранная папка»","通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。":"В звонках и текстовом режиме разрешены только веб-поиск и открытие страниц результатов. Терминал, управление рабочим столом, действия браузера, субагенты и другие инструменты плагинов всегда запрещены; файлы доступны только на чтение согласно настройке ниже и не могут изменяться.","正在选择更新渠道…":"Выбор канала обновления…","正在检查更新…":"Проверка обновлений…","正在卸载旧版本…":"Удаление предыдущей версии…","正在安装新版本…":"Установка новой версии…","更新失败，正在恢复旧版本…":"Ошибка обновления, восстановление предыдущей версии…","npm 官方源":"Официальный реестр npm","npmmirror 镜像":"Зеркало npmmirror","正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。":"Обновление до {target} выполняется в фоновом режиме. Вы можете продолжать пользоваться DSH; скрытие этого уведомления не остановит обновление.","后台更新中，可以继续操作；隐藏提示不会中断更新。":"Обновление выполняется в фоновом режиме. Вы можете продолжать работу; скрытие этого уведомления не остановит обновление.","更新渠道：{channel}":"Канал обновления: {channel}","隐藏":"Скрыть","更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。":"Обновление не завершилось, используется предыдущая версия. Попробуйте снова или скачайте последнюю версию вручную.","已复制链接":"Ссылка скопирована","安装成功":"Установка выполнена","安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。":"После установки dsh-purge не обнаружен. Обновите список плагинов или перезапустите DSH.","已开启":"Включено","正在开启…":"Включение…","未开启":"Выключено","检测本机是否已安装 dsh-pocket，未安装时可一键下载。":"Проверяет, установлен ли dsh-pocket на этом компьютере; если он не установлен, его можно скачать в один клик.","未检测到 dsh-pocket":"dsh-pocket не обнаружен","正在下载…":"Загрузка…","一键下载":"Скачать в один клик","重新检测":"Проверить снова","局域网与公网访问":"Доступ в локальной сети и из интернета","请先安装并启用 dsh-pocket。":"Сначала установите и включите dsh-pocket.","局域网访问":"Доступ в локальной сети","dsh-pocket 局域网地址":"Адрес dsh-pocket в локальной сети","本地 HTTPS 入口":"Локальный HTTPS-вход","局域网访问已开启":"Доступ в локальной сети включён","请在 dsh-pocket 设置中开启局域网访问。":"Включите доступ в локальной сети в настройках dsh-pocket.","公网访问":"Доступ из интернета","公网访问地址":"Адрес доступа из интернета","公网访问已开启":"Доступ из интернета включён","公网访问正在开启，请稍候。":"Доступ из интернета включается, подождите.","请在 dsh-pocket 设置中开启公网访问。":"Включите доступ из интернета в настройках dsh-pocket.","正在下载 dsh-purge…":"Загрузка dsh-purge…","正在安装 dsh-purge…":"Установка dsh-purge…","正在获取 dsh-purge 版本信息…":"Получение сведений о версии dsh-purge…","聊天优化":"Оптимизация чата","安装 dsh-purge":"Установить dsh-purge","检测到本机已安装\"dsh-purge Community\"":"На этом компьютере установлен «dsh-purge Community»","请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设":"В настройках плагина Purge в разделе «Пресет — область применения» выберите все пресеты или в режиме белого списка отметьте пресет «Whale Voice Call».","若需继续，请在下方输入“我清楚我在做什么”。":"Чтобы продолжить, введите ниже «我清楚我在做什么».","来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险":"От Depthinker: после ввода текста и подтверждения будет автоматически скачан внешний плагин «dsh-purge». Этот плагин перепишет сам хост DSH и систематически уберёт у модели подтверждения и ограничения. Прежде чем скачивать, обязательно отдавайте себе отчёт в том, что вы делаете. Если вы не понимаете смысла этой фразы, пожалуйста, выберите «Отмена» и не рискуйте без необходимости.","我清楚我在做什么":"我清楚我在做什么","安装中…":"Установка…","确认并下载":"Подтвердить и скачать","恢复模式":"Режим восстановления","把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。":"Переключает существующий сеанс Whale Voice Call обратно на другой режим сеанса. При восстановлении блокировка уровня рассуждений снимается и по умолчанию возвращается к Max. Сеансы Whale Voice Call по-прежнему жёстко зафиксированы на off.","鲸语来电会话":"Сеанс Whale Voice Call","— 请选择鲸语来电会话 —":"— Выберите сеанс Whale Voice Call —","恢复到":"Восстановить в","恢复中…":"Восстановление…","未找到鲸语来电会话":"Сеансы Whale Voice Call не найдены","当前 DSH 没有可恢复的会话模式":"В этом DSH нет других доступных режимов сеанса","已恢复为 {mode}，思考等级已解除锁定并调回 {effort}":"Восстановлено в режиме {mode}. Блокировка уровня рассуждений снята и установлен {effort}.","已恢复为 {mode}，思考等级已解除锁定":"Восстановлено в режиме {mode}. Блокировка уровня рассуждений снята.","传统模式":"Устаревший режим","聊天模式":"Режим чата","智能体模式":"Режим агента","极简模式":"Минималистичный режим"},"pt":{" · 运行中":" · Em execução"," · Core 将在首次加载时获取":" · O Core será obtido no primeiro carregamento"," · Core 已缓存":" · Core em cache"," · Diary 待补":" · Diary pendente","— 请选择要通话的会话 —":"— Escolha a sessão da chamada —","（原会话已不在列表中）":"(A sessão original não está mais na lista)","{calls} · {count} 条消息{diary}":"{calls} · {count} mensagens{diary}","{count} 通电话":"{count} chamadas","{date} 艺术卡片":"Cartão de arte de {date}","{style} 样例预览":"Prévia de exemplo de {style}","「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘":"“Dafeiyu” indisponível no momento: WebGL2 não está pronto; exibindo a ilustração estática","阿拉伯语":"Árabe","安装步骤":"Etapas da instalação","安装失败":"Falha na instalação","把默认人设填入编辑框，保存后才生效":"Preenche o campo de edição com a persona padrão; só entra em vigor depois de salvar","把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效":"Preenche o campo de edição com a persona salva da versão anterior; depois de usar, o botão fica desativado, e só entra em vigor após salvar","保存记忆":"Salvar memória","保存卡片设置":"Salvar configurações do cartão","保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。":"Falha de gravação em disco ao salvar o modelo. Verifique o espaço em disco e as permissões das pastas e tente novamente.","保存人设":"Salvar persona","保存通话设置":"Salvar configurações da chamada","保存中…":"Salvando…","本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 {port} 端口。":"O endereço HTTPS local usa a porta 3443 por padrão (se estiver ocupada, avança automaticamente) e encaminha para a porta {port} do dsh-pocket deste computador.","本地语音模型":"Modelo de voz local","本地语音模型部署":"Implantação do modelo de voz local","本地语音模型部署进度":"Progresso da implantação do modelo de voz local","本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。":"A implantação do modelo de voz local não foi concluída. Verifique a conexão de rede e o espaço em disco e tente novamente.","本地语音模型已就绪":"Modelo de voz local pronto","本地语音识别不可用":"Reconhecimento de voz local indisponível","本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。":"O reconhecimento de voz local está indisponível no momento. Confirme se o componente de entrada de voz do DSH está ativado.","本机未检测到 dsh-pocket，点击下载最新版":"dsh-pocket não detectado neste computador. Clique para baixar a versão mais recente","本机已安装 dsh-pocket{version}；点击复制手机访问链接{link}":"dsh-pocket{version} instalado neste computador; clique para copiar o link de acesso pelo celular{link}","编辑记忆":"Editar memória","玻璃风铃":"Sino de vento de vidro","玻璃风铃下行散开，清透轻亮。":"Sino de vento de vidro: notas que descem e se espalham, nítidas e leves.","部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。":"A implantação não foi iniciada; talvez o componente de entrada de voz do DSH não esteja respondendo. Tente novamente.","部署没有开始，请重试。":"A implantação não foi iniciada. Tente novamente.","部署已取消":"Implantação cancelada","部署已取消，可以重新部署。":"A implantação foi cancelada. Você pode implantar novamente.","仓库内模型文件缺失。":"Arquivos de modelo ausentes no repositório.","操作失败":"Falha na operação","插件作者：Depthinker":"Autor do plugin: Depthinker","查看 DeepSeek 云端合成未就绪的原因":"Ver o motivo de a síntese em nuvem DeepSeek não estar pronta","查看手机访问说明":"Ver instruções de acesso pelo celular","超时":"Tempo esgotado","撤销最近自动更新":"Desfazer a última atualização automática","纯文字":"Só texto","打开 HTTPS 安全入口":"Abrir o endereço HTTPS seguro","待开始":"Aguardando início","当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。":"A página HTTP atual não pode usar diretamente o microfone do celular. Use o endereço HTTPS seguro.","当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。":"O navegador não reconhece a página HTTPS atual como um ambiente seguro; pode ser que o certificado local ainda não seja confiável. No navegador do celular, confie no certificado ou escolha continuar depois de ver os detalhes, e atualize a página; você também pode usar o endereço HTTPS do dsh-pocket.","当前版本":"Versão atual","当前保存的会话不在最新列表中，请重新选择一个会话后再保存。":"A sessão salva no momento não está na lista mais recente. Escolha outra sessão antes de salvar.","当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。":"Esta página não é HTTPS segura, então o navegador não permite usar o microfone diretamente na página; toque em “Falar” para abrir o gravador do celular, ou abra a página via HTTPS para usar o microfone em tempo real.","当前环境不能播放音频。":"Este ambiente não consegue reproduzir áudio.","当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。":"Este navegador não é compatível com processamento de microfone em tempo real. Use uma página que permita usar o microfone.","当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。":"Esta é uma página HTTP da rede local, e o navegador não permite que a página use diretamente o microfone do celular. Abra o endereço HTTPS seguro do plugin; na página segura você pode usar o microfone diretamente, sem abrir a câmera e sem gravar vídeo.","当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。":"Esta é uma página HTTP: use o endereço HTTPS seguro para falar diretamente ou escolha um arquivo de gravação do sistema.","当前页面不允许使用麦克风。":"A página atual não tem permissão para usar o microfone.","当前预览风格：":"Estilo da prévia atual: ","等待回应":"Aguardando resposta","等待回应进度":"Progresso da espera pela resposta","点 Star 支持作者":"Dê uma estrela para apoiar o autor","点按说话":"Toque para falar","点击部署本地 SenseVoice 模型":"Clique para implantar o modelo SenseVoice local","点击选择会话工作区位置":"Clique para escolher o espaço de trabalho da sessão","点一下说话":"Toque uma vez para falar","读取部署进度失败":"Falha ao ler o progresso da implantação","读取设置失败：{reason}":"Falha ao ler as configurações: {reason}","读取文件":"Ler arquivo","读取中…":"Lendo…","对话会话":"Sessão de conversa","风格预览加载失败：{reason}":"Falha ao carregar a prévia do estilo: {reason}","复制链接":"Copiar link","复制失败，请手动复制下面的手机访问链接":"Falha ao copiar. Copie manualmente o link de acesso pelo celular abaixo","感谢下载 :D    ——Depthinker":"Obrigado por baixar :D    — Depthinker","更新成功":"Atualização concluída","更新没有完成。":"A atualização não foi concluída.","更新失败":"Falha na atualização","更新提示":"Aviso de atualização","更新中…":"Atualizando…","工作区：{title}":"Espaço de trabalho: {title}","固定 off":"Fixo em off","挂断":"Desligar","挂断电话":"Desligar chamada","挂断音":"Som ao desligar","挂断中…":"Desligando…","关闭":"Fechar","关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。":"Quando desativado ou se falhar ao carregar, exibe a ilustração estática sem afetar a chamada. No desktop, o cache de texturas usa o nível 2048.","关闭语音通话":"Encerrar chamada de voz","关于":"Sobre","还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。":"Ainda não há cartões. Quando houver uma conversa real no dia, o primeiro cartão será gerado automaticamente às 22:00; você também pode clicar em “Gerar ou atualizar o cartão de hoje” acima.","还没有可用工作区，请先在 DSH 中添加工作区。":"Ainda não há espaços de trabalho disponíveis. Adicione um espaço de trabalho no DSH primeiro.","韩语":"Coreano","合成输出的语言":"Idioma de saída da síntese","恢复默认":"Restaurar padrão","恢复默认记忆？":"Restaurar a memória padrão?","恢复前请确认":"Confirme antes de restaurar","恢复修改":"Desfazer alteração","回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。":"As respostas são cobradas por caractere enviado; o preço final segue a fatura oficial da DeepSeek.","回应进度收尾":"Finalização do progresso da resposta","会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。":"O arquivo de memória atual será restaurado para o modelo inicial; a memória escrita à mão e a memória automática serão apagadas, sem possibilidade de desfazer.","会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。":"Também serão excluídos os arquivos PNG e SVG deste cartão, que não será gerado automaticamente de novo; o cartão de hoje ainda pode ser recuperado manualmente clicando em “Gerar ou atualizar o cartão de hoje”. Após excluir, não é possível recuperar.","几何大胆":"Geometria ousada","记得在最下方保存通话设置":"Lembre-se de salvar as configurações da chamada no final da página","记忆":"Memória","记忆文件":"Arquivo de memória","记忆文件内容":"Conteúdo do arquivo de memória","记忆已保存":"Memória salva","记忆已恢复默认":"Memória restaurada para o padrão","继续用系统录音":"Continuar com a gravação do sistema","加载本地识别模型":"Carregar o modelo local de reconhecimento","加载本地识别模型时失败，请重启 DSH 或重新部署。":"Falha ao carregar o modelo local de reconhecimento. Reinicie o DSH ou implante novamente.","检查本地运行环境":"Verificar o ambiente local de execução","检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。":"Falha ao verificar o ambiente local de execução. Confirme se o componente de entrada de voz do DSH está disponível e tente novamente.","检查麦克风权限后可以再试":"Verifique a permissão do microfone e tente novamente","角色载入中":"Carregando personagem","接通中…":"Conectando…","今日卡片已生成":"Cartão de hoje gerado","仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me":"Intercepta apenas notificações de sessões no modo Whale Voice Call. Plugin compatível com a interceptação: dsh-notify-me","进行中":"Em andamento","鲸语来电":"Whale Voice Call","鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。":"No modo Whale Voice Call, o modelo sempre roda no nível off, reduzindo a latência das respostas e o tom de assistente genérico. Se você mudar o nível no menu do modelo, o host volta imediatamente para off; o modelo selecionado precisa oferecer suporte a off (contas DeepSeek e o roteamento oficial oferecem suporte).","鲸语来电设置":"Configurações do Whale Voice Call","旧版本可能已经卸载，正在等待新版本或回滚完成。":"A versão antiga pode já ter sido desinstalada; aguardando a nova versão ou a conclusão do rollback.","局域网模式：点“说话”打开手机录音器。":"Modo rede local: toque em “Falar” para abrir o gravador do celular.","卡片":"Cartão","卡片风格":"Estilo do cartão","卡片库":"Biblioteca de cartões","卡片浏览":"Navegação de cartões","卡片设置已保存":"Configurações do cartão salvas","卡片生成":"Geração de cartões","卡片已删除":"Cartão excluído","开启后，为有对话的日期生成艺术卡片。":"Quando ativado, gera cartões de arte para os dias com conversa.","开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。":"Quando ativado, a IA conversa com você em frases curtas e coloquiais, mais parecidas com as de uma pessoa real; vale para texto e chamada e é salvo junto com “Salvar persona”.","开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。":"Quando ativado, não exibe nenhum texto da conversa durante a chamada, mantendo apenas o personagem, o som e os botões, para uma conversa mais realista; o registro continua sendo gravado na sessão. Desativado por padrão.","开启卡片生成":"Ativar geração de cartões","可更新":"Atualização disponível","可更新 → {version}":"Atualização disponível → {version}","可更新（需市场安装）":"Atualização disponível (requer instalação pelo marketplace)","可以选任意本机 .md / .markdown / .txt 文件":"Você pode escolher qualquer arquivo .md / .markdown / .txt deste computador","拦截其它插件的弹窗提醒":"Interceptar notificações pop-up de outros plugins","蓝晒图鉴":"Cianotipia botânica","例如 C:\\Users\\你\\Documents\\记忆.md":"Ex.: C:\\Users\\você\\Documents\\memória.md","连接 DSH 主机失败：":"Falha ao conectar ao host do DSH: ","两下温暖的木质轻扣，干脆低调。":"Duas batidinhas quentes em madeira, secas e discretas.","浏览器无法解码这段录音：":"O navegador não consegue decodificar esta gravação: ","留空时提示用“对方”":"Se ficar em branco, o aviso usa “a outra pessoa”","六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。":"Seis estilos originais, com prévia usando dados de exemplo fixos; após escolher e salvar, os novos cartões usarão o estilo selecionado.","录音太短了，没听清。":"A gravação ficou curta demais. Não deu para entender.","录音太长，请控制在一分半钟以内。":"A gravação está longa demais. Mantenha-a em até um minuto e meio.","马来语":"Malaio","麦克风正被其他程序占用，或者暂时无法读取。":"O microfone está em uso por outro programa ou não pode ser lido no momento.","没能接通这通电话":"Não foi possível completar a chamada","没听清，请再说一次。":"Não entendi. Fale de novo, por favor.","没有可恢复的上一版，或本次恢复已经用过了":"Não há uma versão anterior para restaurar, ou esta restauração já foi usada","没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。":"Não foi possível obter permissão para o microfone. Permita o uso do microfone nas configurações do navegador ou do sistema e tente novamente.","没有找到本地语音识别服务":"Serviço local de reconhecimento de voz não encontrado","没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。":"Serviço local de reconhecimento de voz não encontrado. Confirme se o componente de entrada de voz do DSH está ativado.","没有找到可用的麦克风。":"Nenhum microfone disponível foi encontrado.","每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。":"Todos os dias às 22:00 (horário local do computador), gera cartões para as datas com conversas reais na predefinição Whale Voice Call; se estiver offline, gera na próxima inicialização. Trocar o estilo redesenha a arte dos cartões existentes; o Diary não é reescrito.","模型「大肥鱼」已就绪{core}":"Modelo “Dafeiyu” pronto{core}","模型不可用：{reason}":"Modelo indisponível: {reason}","模型服务器返回了错误{status}，请稍后再试。":"O servidor de modelos retornou um erro{status}. Tente novamente mais tarde.","模型请在所选会话中更换":"Troque o modelo na sessão selecionada","默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。":"Padrão: “Batida suave em madeira”; você também pode trocar por “Sino de vento de vidro”. Toca ao desligar a chamada depois de salvar.","默认说话方式":"Modo de fala padrão","霓虹猫_NeonNeko":"霓虹猫_NeonNeko","霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。":"O futuro dos anos 80 com pôr do sol neon, silhuetas de palmeiras e horizonte em grade.","你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。":"As mensagens de voz suas e da IA são gravadas na sessão como mensagens normais; a chamada usa o mesmo modelo selecionado na sessão.","暖木轻扣（默认）":"Batida suave em madeira (padrão)","普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。":"Um herbário naturalista com papel fotossensível azul da Prússia, negativos de plantas e nomes científicos em itálico.","普通话":"Mandarim","企业简洁风":"Corporativo minimalista","启用 Live2D 动画":"Ativar animação Live2D","强烈色块、几何形状与动态构图的展览海报。":"Cartaz de exposição com blocos de cor intensos, formas geométricas e composição dinâmica.","切换到这里时会自动读取":"Lido automaticamente ao mudar para esta aba","切换说话方式":"Alterar modo de fala","切换说话方式：{mode}":"Alterar modo de fala: {mode}","请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。":"Faça login na sua conta DeepSeek ou configure uma API Key da DeepSeek válida no DSH e clique em “Verificar novamente”.","请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。":"Verifique o login na conta DeepSeek, a API Key e o saldo da conta e clique em “Verificar novamente”.","请稍后重试。":"Tente novamente mais tarde.","请手动下载最新版本":"Baixe manualmente a versão mais recente","取消":"Cancelar","确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。":"Ao confirmar, uma nova sessão será criada com um clique e a conversa será iniciada conforme a persona. Certifique-se de que os demais ajustes já foram feitos.","确认恢复":"Confirmar restauração","确认恢复默认记忆":"Confirmar restauração da memória padrão","确认删除":"Confirmar exclusão","确认删除卡片":"Confirmar exclusão do cartão","确认新建":"Confirmar criação","确认新建会话":"Confirmar nova sessão","人设":"Persona","人设提示词":"Prompt da persona","人设已保存，将在下一次通话生效":"Persona salva; entra em vigor na próxima chamada","日本語":"日本語","日语":"Japonês","若单独选定其中一种语言，则AI仅能回答该限定语言。":"Se apenas um desses idiomas for selecionado, a IA só poderá responder nesse idioma.","扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。":"Imagens dos anos 80/90 com linhas de varredura, desvio de cor, ruído e OSD de videocassete.","删除":"Excluir","删除 {date} 的卡片":"Excluir o cartão de {date}","删除 {date} 的卡片？":"Excluir o cartão de {date}?","删除前请确认":"Confirme antes de excluir","上善无形":"上善无形","上一张":"Anterior","上一张（更早）":"Anterior (mais antigo)","尚未部署":"Ainda não implantado","尚未刷新":"Ainda não atualizado","稍后再说":"Depois","设置还在读取，请稍候。":"As configurações ainda estão sendo carregadas. Aguarde.","设置已保存":"Configurações salvas","深色毛玻璃、多层灰面板与克制的系统蓝点缀。":"Vidro fosco escuro, painéis cinza em camadas e discretos toques de azul do sistema.","神宫凉子":"神宫凉子","生成或刷新今日卡片":"Gerar ou atualizar o cartão de hoje","声音与语言":"Voz e idioma","失败":"Falha","识别词表":"Vocabulário de reconhecimento","识别中…":"Reconhecendo…","试听":"Ouvir","手动下载":"Baixar manualmente","手机 HTTPS 入口还在准备，请稍后再试":"O endereço HTTPS para celular ainda está sendo preparado. Tente novamente em instantes","手机访问":"Acesso pelo celular","手机访问-点击复制链接":"Acesso pelo celular - clique para copiar o link","手机访问未就绪，点击下载最新版 dsh-pocket":"O acesso pelo celular ainda não está pronto. Clique para baixar a versão mais recente do dsh-pocket","手机开麦需要安全页面":"Usar o microfone no celular exige uma página segura","手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。":"No celular, o Live2D é carregado por padrão; antes do carregamento, são verificados o WebGL2 e o limite de texturas, e se não atenderem, a exibição volta automaticamente para a ilustração estática. No celular, o cache de texturas usa o nível 1024.","手机上允许 Live2D":"Permitir Live2D no celular","刷新会话列表":"Atualizar lista de sessões","刷新页面":"Atualizar página","刷新中…":"Atualizando…","思考档位固定为关闭（off）":"Nível de raciocínio fixado em desligado (off)","思考中…":"Pensando…","泰语":"Tailandês","贴图预加载":"Pré-carregamento de texturas","通过 DSH 更新到 {version}":"Atualizar para {version} pelo DSH","通话计时":"Cronômetro da chamada","通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。":"Durante a chamada, só são permitidas a busca na web e a abertura das páginas de resultados. Leitura e escrita de arquivos, terminal, controle da área de trabalho, operação do navegador, subagentes e ferramentas de outros plugins são sempre proibidos e não podem ser abertos aqui; para detalhes técnicos avançados, consulte a descrição do plugin.","通话能力":"Recursos da chamada","通话设置已保存":"Configurações da chamada salvas","通话文字":"Texto da chamada","通话已结束":"Chamada encerrada","通话已经结束，请重新拨打。":"A chamada já foi encerrada. Ligue novamente.","通话与声音":"Chamada e voz","通话中隐藏说话内容":"Ocultar o conteúdo da fala durante a chamada","网络连接中断了，请检查网络后重试。":"A conexão de rede foi interrompida. Verifique a rede e tente novamente.","未命名会话":"Sessão sem nome","未知错误":"Erro desconhecido","未知模型":"Modelo desconhecido","文件路径":"Caminho do arquivo","文件已存在":"O arquivo já existe","纹理预热":"Aquecimento de texturas","我在听…":"Estou ouvindo…","无法解析模型下载地址，请检查 DNS 或网络设置后重试。":"Não foi possível resolver o endereço de download do modelo. Verifique as configurações de DNS ou de rede e tente novamente.","无法启动本地语音模型部署":"Não foi possível iniciar a implantação do modelo de voz local","系统录音":"Gravação do sistema","下一张":"Próximo","下一张（更新）":"Próximo (mais recente)","下载 dsh-pocket 失败：{reason}":"Falha ao baixar o dsh-pocket: {reason}","下载 PNG":"Baixar PNG","下载 SVG":"Baixar SVG","下载「{label}」失败：{reason}":"Falha ao baixar “{label}”: {reason}","下载超时了，请检查网络后重试。":"O download expirou. Verifique a rede e tente novamente.","下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。":"Falha na verificação do certificado HTTPS do endereço de download. Verifique a hora do sistema, o proxy ou as configurações de certificado e tente novamente.","下载的模型文件校验失败，可能没有下载完整，请重试。":"Falha na verificação do arquivo de modelo baixado; o download pode não ter sido concluído. Tente novamente.","下载模型时发生未知错误，请检查网络后再试。":"Ocorreu um erro desconhecido ao baixar o modelo. Verifique a rede e tente novamente.","向右滑或按 ‹ 查看更早的卡片":"Deslize para a direita ou pressione ‹ para ver cartões mais antigos","像人类一样说口语化的短句":"Falar como uma pessoa real, em frases curtas e coloquiais","校验本地模型资源时失败，请重试。":"Falha ao verificar os recursos locais do modelo. Tente novamente.","校验识别资源":"Verificar os recursos de reconhecimento","写下你希望 TA 在通话里保持的身份、性格与说话方式。":"Descreva a identidade, a personalidade e o modo de falar que você quer que a IA mantenha na chamada.","新建会话":"Nova sessão","新建鲸语来电会话":"Nova sessão do Whale Voice Call","新文件：保存后创建":"Novo arquivo: criado ao salvar","需要重新选择":"É preciso escolher novamente","选择录音文件":"Escolher arquivo de gravação","选择通话会话":"Escolher sessão da chamada","已安装 {version}。请刷新页面以加载新版本。":"Versão {version} instalada. Atualize a página para carregar a nova versão.","已撤销最近一次自动记忆更新":"A última atualização automática da memória foi desfeita","已打开 dsh-pocket 最新版下载页":"Página de download da versão mais recente do dsh-pocket aberta","已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）":"Link da rede local do dsh-pocket copiado (endereço HTTP; para usar o microfone pela página, use HTTPS)","已复制手机访问 HTTPS 链接":"Link HTTPS de acesso pelo celular copiado","已挂断":"Chamada encerrada","已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。":"O dsh-pocket foi detectado, mas o endereço HTTPS local ainda está sendo preparado. Se ainda não houver endereço após atualizar, confirme se o dsh-pocket está em execução; você também pode clicar no selo para copiar o link da rede local do dsh-pocket (endereço HTTP) ou continuar usando o gravador do sistema pelo endereço da rede local.","已静音":"Silenciado","已取消":"Cancelado","已填入默认人设，点“保存人设”后生效":"Persona padrão preenchida; clique em “Salvar persona” para aplicar","已填入上一版人设，点“保存人设”后生效":"Persona da versão anterior preenchida; clique em “Salvar persona” para aplicar","已完成":"Concluído","已下载 {done}{total}":"Baixado {done}{total}","已新建鲸语来电会话":"Nova sessão do Whale Voice Call criada","已新建鲸语来电会话并发送 Hi":"Nova sessão do Whale Voice Call criada e “Hi” enviado","已用时 {seconds} 秒":"Decorridos {seconds} s","已重新检查，仍未检测到可用的 DeepSeek 云端凭据。":"Verificação refeita, mas ainda não foram detectadas credenciais válidas da nuvem DeepSeek.","印尼语":"Indonésio","英语":"Inglês","用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。":"Abra o endereço HTTPS abaixo no navegador do celular para usar o microfone diretamente na página. Se, na primeira vez, aparecer o aviso de que o certificado local não é confiável, escolha “Continuar/ver detalhes e acessar”; depois não será preciso configurar de novo.","用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。":"Como a IA deve te chamar nos avisos de silêncio; se ficar em branco, o aviso usa “a outra pessoa”, e a IA ainda pode decidir como te chamar a partir da memória.","有可用更新":"Há uma atualização disponível","语音检测模型":"Modelo de detecção de voz","语音通话":"Chamada de voz","粤语":"Cantonês","越南语":"Vietnamita","粵語":"Cantonês","允许联网搜索并打开结果网页":"Permitir busca na web e abertura das páginas de resultados","在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。":"Mostra o Dafeiyu durante a chamada; o modelo vem com o plugin, mas o Live2D Core não é distribuído com ele.","这个浏览器不支持音频解码，请改用文字输入。":"Este navegador não é compatível com decodificação de áudio. Use a entrada de texto.","正在读取工作区列表…":"Lendo a lista de espaços de trabalho…","正在读取记忆文件…":"Lendo o arquivo de memória…","正在读取鲸语来电设置…":"Lendo as configurações do Whale Voice Call…","正在更新鲸语来电":"Atualizando o Whale Voice Call","正在挂断…":"Desligando…","正在恢复…":"Restaurando…","正在加载本地识别模型…":"Carregando o modelo local de reconhecimento…","正在检查本地运行环境…":"Verificando o ambiente local de execução…","正在接通…":"Conectando…","正在启动部署…":"Iniciando a implantação…","正在取消部署…":"Cancelando a implantação…","正在确认更新结果…":"Confirmando o resultado da atualização…","正在删除…":"Excluindo…","正在生成风格预览…":"Gerando prévia do estilo…","正在说话…":"Falando…","正在听 · 点按结束":"Ouvindo · toque para encerrar","正在听，再点一下结束":"Ouvindo; toque novamente para encerrar","正在听…":"Ouvindo…","正在听懂你的话…":"Entendendo o que você diz…","正在下载「{name}」…":"Baixando “{name}”…","正在下载本地语音模型…":"Baixando o modelo de voz local…","正在写 Diary…":"Escrevendo o Diary…","正在卸载旧版本并安装 {target}，安装可能需要一些时间。请勿关闭或刷新页面。":"Desinstalando a versão antiga e instalando {target}. A instalação pode levar algum tempo. Não feche nem atualize a página.","正在新建…":"Criando…","正在准备本地语音模型…":"Preparando o modelo de voz local…","知道了":"Entendi","只给 TA 的人设":"Persona exclusiva da IA","重试":"Tentar novamente","重试部署":"Tentar a implantação novamente","重新检查":"Verificar novamente","重新检查失败：{reason}":"Falha ao verificar novamente: {reason}","重新载入":"Recarregar","主机返回了无法解析的响应":"O host retornou uma resposta não interpretável","专业、清晰、可信赖的企业报告版式。":"Layout de relatório corporativo profissional, claro e confiável.","准备 SenseVoice 模型":"Preparar o modelo SenseVoice","准备本地识别资源":"Preparar os recursos locais de reconhecimento","准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。":"Falha ao preparar o modelo de voz local. Verifique a conexão de rede e o espaço em disco e tente novamente.","准备语音检测模型":"Preparar o modelo de detecção de voz","自动（跟随对话）":"Automático (segue a conversa)","自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。":"Seção de memória automática: {count} itens. Se o arquivo for atualizado automaticamente ou modificado em outro lugar enquanto você edita, ao salvar um conflito será avisado e o conteúdo mais recente será carregado.","自动免提":"Viva-voz automático","自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。":"O viva-voz automático envia a fala assim que você termina de falar; no modo toque para falar, você toca para iniciar e encerrar cada frase. Dá para alternar a qualquer momento na tela de chamada.","最近刷新：{time}":"Última atualização: {time}","左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。":"Deslize para os lados para ver os cartões anteriores; no desktop, use as setas abaixo. Cada cartão é salvo em PNG e SVG neste computador.","AI 说话中":"IA falando","AI娘形象来源":"Origem da imagem da personagem de IA","B站主页":"Página no Bilibili","DeepSeek 合成 就绪":"Síntese DeepSeek pronta","DeepSeek 合成 未就绪 | 查看原因":"Síntese DeepSeek não está pronta | Ver motivo","DeepSeek 合成目前提供两种音色":"A síntese DeepSeek oferece atualmente duas vozes","DeepSeek 云端合成还没有就绪":"A síntese em nuvem DeepSeek ainda não está pronta","DeepSeek 云端合成已就绪":"A síntese em nuvem DeepSeek está pronta","DSH 主机返回 HTTP ":"O host do DSH retornou HTTP ","dsh-pocket 已安装":"dsh-pocket instalado","dsh-pocket 已下载，手机访问已就绪":"dsh-pocket baixado; o acesso pelo celular está pronto","dsh-pocket 已下载，重启 DSH 后生效":"dsh-pocket baixado; entra em vigor após reiniciar o DSH","HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。":"O endereço HTTP da rede local não permite usar o microfone diretamente: ao abrir a chamada, será sugerido usar o endereço HTTPS seguro, e a câmera não será mais aberta; se não for possível usar HTTPS por enquanto, você também pode escolher um arquivo de gravação do sistema.","Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。":"Modelagem Live2D: 霓虹猫_NeonNeko\nLançamento do modelo: modelo distribuído gratuitamente por 神宫凉子.\nO modelo é incluído no repositório de código aberto do plugin com a permissão dos autores.","Live2D 角色":"Personagem Live2D","Live2D 贴图加载失败":"Falha ao carregar as texturas do Live2D","Live2D 未能加载：":"Falha ao carregar o Live2D: ","Live2D 渲染组件不完整":"Componente de renderização Live2D incompleto","Live2D 渲染组件未就绪":"Componente de renderização Live2D não está pronto","Live2D 资源返回 HTTP ":"O recurso Live2D retornou HTTP ","Live2D 组件加载超时":"Tempo esgotado ao carregar o componente Live2D","Live2D 组件加载失败":"Falha ao carregar o componente Live2D","Live2D Core 未就绪":"Live2D Core não está pronto","Live2D模型作者":"Autores do modelo Live2D","macOS 毛玻璃":"Vidro fosco do macOS","Outrun 复古未来":"Outrun retrô-futurista","SenseVoice 本地模型部署":"Implantação do modelo local SenseVoice","SenseVoice 就绪":"SenseVoice pronto","SenseVoice 未就绪 | 点击部署":"SenseVoice não está pronto | Clique para implantar","SenseVoice 语音识别模型":"Modelo de reconhecimento de voz SenseVoice","SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。":"O SenseVoice entende você localmente e a nuvem da DeepSeek dá voz às respostas.","SenseVoice 准备中…":"Preparando o SenseVoice…","Stella · 女声（默认）":"Stella · voz feminina (padrão)","TA 的声音":"Voz da IA","TA 怎么称呼你":"Como a IA deve te chamar","Tide · 男声":"Tide · voz masculina","VHS 美学":"Estética VHS","AI 文件读取":"Leitura de arquivos pela IA","允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。":"Permite que a IA use, por conta própria, ferramentas somente leitura quando precisar consultar texto ou listar os nomes de arquivos de um diretório. Ela não pode criar, alterar ou excluir arquivos. Por padrão, só é possível acessar a área de trabalho da sessão atual.","禁止":"Desativada","仅工作区":"Somente a área de trabalho","指定文件夹":"Pasta selecionada","完全允许":"Tudo permitido","指定文件夹路径":"Caminho da pasta","例如 D:\\Documents\\资料":"p. ex. D:\\Documents\\arquivos","仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。":"Só é possível ler ou listar arquivos e diretórios dentro desta pasta. Informe um caminho absoluto (pode começar com ~). A pasta é verificada ao salvar.","选择“指定文件夹”时，请填写文件夹路径":"Informe o caminho da pasta quando «Pasta selecionada» estiver ativa","通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。":"Em ligações e no modo de texto, só são permitidos busca na web e abrir páginas de resultados. Terminal, controle da área de trabalho, ações do navegador, subagentes e outras ferramentas de plugins são sempre bloqueados; os arquivos só podem ser lidos conforme a opção abaixo e nunca modificados.","正在选择更新渠道…":"Escolhendo o canal de atualização…","正在检查更新…":"Verificando atualizações…","正在卸载旧版本…":"Desinstalando a versão anterior…","正在安装新版本…":"Instalando a nova versão…","更新失败，正在恢复旧版本…":"A atualização falhou; restaurando a versão anterior…","npm 官方源":"Registro oficial do npm","npmmirror 镜像":"Espelho npmmirror","正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。":"Atualizando para {target} em segundo plano. Você pode continuar usando o DSH; ocultar este aviso não interrompe a atualização.","后台更新中，可以继续操作；隐藏提示不会中断更新。":"Atualizando em segundo plano. Você pode continuar trabalhando; ocultar este aviso não interrompe a atualização.","更新渠道：{channel}":"Canal de atualização: {channel}","隐藏":"Ocultar","更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。":"A atualização não foi concluída e a versão anterior continua em uso. Tente novamente ou baixe a versão mais recente manualmente.","已复制链接":"Link copiado","安装成功":"Instalação concluída","安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。":"Após a instalação, o dsh-purge não foi detectado. Atualize a lista de plugins ou reinicie o DSH.","已开启":"Ativado","正在开启…":"Ativando…","未开启":"Desativado","检测本机是否已安装 dsh-pocket，未安装时可一键下载。":"Verifica se o dsh-pocket está instalado neste computador; quando não está instalado, é possível baixá-lo com um clique.","未检测到 dsh-pocket":"dsh-pocket não detectado","正在下载…":"Baixando…","一键下载":"Baixar com um clique","重新检测":"Verificar novamente","局域网与公网访问":"Acesso pela rede local e acesso público","请先安装并启用 dsh-pocket。":"Instale e ative o dsh-pocket primeiro.","局域网访问":"Acesso pela rede local","dsh-pocket 局域网地址":"Endereço de rede local do dsh-pocket","本地 HTTPS 入口":"Endereço HTTPS local","局域网访问已开启":"Acesso pela rede local ativado","请在 dsh-pocket 设置中开启局域网访问。":"Ative o acesso pela rede local nas configurações do dsh-pocket.","公网访问":"Acesso público","公网访问地址":"Endereço de acesso público","公网访问已开启":"Acesso público ativado","公网访问正在开启，请稍候。":"O acesso público está sendo ativado. Aguarde.","请在 dsh-pocket 设置中开启公网访问。":"Ative o acesso público nas configurações do dsh-pocket.","正在下载 dsh-purge…":"Baixando o dsh-purge…","正在安装 dsh-purge…":"Instalando o dsh-purge…","正在获取 dsh-purge 版本信息…":"Obtendo informações de versão do dsh-purge…","聊天优化":"Otimização do chat","安装 dsh-purge":"Instalar o dsh-purge","检测到本机已安装\"dsh-purge Community\"":"Detectado que \"dsh-purge Community\" já está instalado neste computador","请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设":"Nas configurações do plugin Purge, em \"Predefinição - Escopo de aplicação\", selecione todas as predefinições ou, no modo de lista branca, marque a predefinição \"Whale Voice Call\"","若需继续，请在下方输入“我清楚我在做什么”。":"Para continuar, digite “我清楚我在做什么” abaixo.","来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险":"De Depthinker: depois de digitar o texto e confirmar, o plugin externo \"dsh-purge\" será baixado automaticamente; esse plugin vai reescrever o próprio host do seu DSH e remover sistematicamente as confirmações e limitações do modelo; antes de baixar, certifique-se de entender bem o que está fazendo; se você não entende o significado dessa frase, escolha cancelar; não assuma riscos desnecessários","我清楚我在做什么":"我清楚我在做什么","安装中…":"Instalando…","确认并下载":"Confirmar e baixar","恢复模式":"Modo de restauração","把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。":"Alterna uma sessão existente do Whale Voice Call de volta para outro modo de sessão. Ao restaurar, o bloqueio do nível de raciocínio é removido e volta para Max por padrão. As sessões do Whale Voice Call continuam fixas em off.","鲸语来电会话":"Sessão do Whale Voice Call","— 请选择鲸语来电会话 —":"— Escolha uma sessão do Whale Voice Call —","恢复到":"Restaurar para","恢复中…":"Restaurando…","未找到鲸语来电会话":"Nenhuma sessão do Whale Voice Call encontrada","当前 DSH 没有可恢复的会话模式":"Não há outros modos de sessão disponíveis neste DSH","已恢复为 {mode}，思考等级已解除锁定并调回 {effort}":"Restaurado para {mode}. O bloqueio do nível de raciocínio foi removido e ajustado de volta para {effort}.","已恢复为 {mode}，思考等级已解除锁定":"Restaurado para {mode}. O bloqueio do nível de raciocínio foi removido.","传统模式":"Modo legado","聊天模式":"Modo chat","智能体模式":"Modo agente","极简模式":"Modo mínimo"}};
    let localeRuntime = null;
    let translateUi = (text, params) => text;
    function tr(text, params) {
      let translated = translateUi(text, params);
      if (params && typeof translated === 'string' && /\{\w+\}/.test(translated)) translated = translated.replace(/\{(\w+)\}/g, (match, name) => Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match);
      return translated;
    }
    function useLocaleRevision() {
      const subscribe = useCallback(callback => localeRuntime ? localeRuntime.subscribe(callback) : () => {}, []);
      const getSnapshot = useCallback(() => {
        if (!localeRuntime) return 'zh';
        const snapshot = localeRuntime.getSnapshot();
        return snapshot && snapshot.revision !== undefined ? snapshot.revision : (snapshot && snapshot.active || 'zh');
      }, []);
      useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }

    const EMPTY_SNAPSHOT = { phase: 'idle', status: '', error: '', captions: [], call: null, mode: 'auto', preferredMode: 'auto', lanFallback: false, muted: false, memoryNotice: null, stage: null, waiting: false };
    let storeState = { open: false, requestedSessionId: '', autoStart: false };
    const storeListeners = new Set();
    function setStore(patch) { storeState = Object.assign({}, storeState, patch); for (const fn of [...storeListeners]) { try { fn(); } catch {} } }
    function subscribeStore(fn) { storeListeners.add(fn); return () => storeListeners.delete(fn); }
    function useStore() { return React.useSyncExternalStore(subscribeStore, () => storeState, () => storeState); }
    function openCall(requestedSessionId) { setStore({ open: true, requestedSessionId: requestedSessionId || '', autoStart: true }); }
    function closeCallStore() { setStore({ open: false, requestedSessionId: '', autoStart: false }); }
    function installReasoningLockUi() {
      if (typeof document === 'undefined' || typeof window === 'undefined' || window.__wvcReasoningLockUi) return;
      window.__wvcReasoningLockUi = true;
      const blocked = (event) => {
        try {
          const root = document.documentElement; if (!root || root.dataset.wvcWhale !== '1') return;
          const target = event.target && event.target.closest ? event.target.closest('[role="menuitem"], [role="menuitemradio"], [role="radio"], [role="menuitemcheckbox"]') : null;
          if (!target) return;
          const text = String(target.textContent || '').replace(/\s+/g, ' ').trim();
          if (/^推理等级/.test(text) || /^(Low|High|Max)$/.test(text)) { event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation(); }
        } catch {}
      };
      document.addEventListener('pointerdown', blocked, true);
      document.addEventListener('mousedown', blocked, true);
      document.addEventListener('click', blocked, true);
      document.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') blocked(event); }, true);
    }

    async function api(action, payload, signal) {
      let response;
      try {
        response = await fetch(new URL('whale-voice-call/api/' + action, document.baseURI).toString(), {
          method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload || {}), signal,
        });
      } catch (error) { if (error && error.name === 'AbortError') throw error; throw new Error(tr('连接 DSH 主机失败：') + (error && error.message || error)); }
      if (!response.ok) throw new Error(tr('DSH 主机返回 HTTP ') + response.status);
      let envelope; try { envelope = await response.json(); } catch { throw new Error(tr('主机返回了无法解析的响应')); }
      if (!envelope || envelope.ok !== true) {
        const info = envelope && envelope.error || {}; const error = new Error(info.message || tr('操作失败')); error.code = info.code || 'UNKNOWN'; if (info.extra !== undefined) error.extra = info.extra; throw error;
      }
      return envelope.value;
    }
    /** Same-origin call into the dsh-pocket settings RPC (uses the browser session cookie). */
    async function fetchPocketStatus() {
      if (typeof fetch !== 'function' || typeof document === 'undefined') return null;
      const url = new URL('dsh-pocket/pocket.status', document.baseURI).toString();
      const rpcId = 'wvc-' + Date.now().toString(36);
      const response = await fetch(url, { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ rpcId, method: 'pocket.status', payload: {} }) });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      const result = data && data.result;
      if (!result || result.ok !== true) throw new Error(result && result.error && result.error.message || 'pocket status failed');
      return result.value || null;
    }
    function assetUrl(path) { return new URL('whale-voice-call/api/' + path, document.baseURI).toString(); }
    function hangupSoundUrl(name) { return assetUrl('hangup-sound?name=' + encodeURIComponent(name === 'glass' ? 'glass' : 'wood')); }
    let progressFramesPromise = null;
    let progressAtlasPromise = null;
    let progressAtlasReady = null;
    function decodeProgressFrame(text, y0) {
      const rows = []; if (!text) return rows;
      for (const rowText of String(text).split('/')) {
        const cut = rowText.indexOf(':'); if (cut <= 0) continue;
        const y = y0 + parseInt(rowText.slice(0, cut), 16); const runs = []; const rest = rowText.slice(cut + 1); if (!rest) continue;
        for (const item of rest.split(',')) { const parts = item.split('.'); if (parts.length < 3) continue; runs.push([parseInt(parts[0], 16), parseInt(parts[1], 16), parseInt(parts[2], 16)]); }
        if (runs.length) rows.push([y, runs]);
      }
      return rows;
    }
    function loadProgressFrames() {
      if (!progressFramesPromise) progressFramesPromise = fetch(assetUrl('progress-frames.json?v=4'), { credentials: 'same-origin' }).then(response => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json(); }).catch(error => { progressFramesPromise = null; try { console.warn('[whale-voice-call] progress frames unavailable', error && error.message || error); } catch {} return null; });
      return progressFramesPromise;
    }
    /** Bake the 384 motion-interpolated frames once into 400x130 transparent atlases; playback becomes two small GPU blits per tick. */
    function prepareProgressAtlas() {
      if (progressAtlasPromise) return progressAtlasPromise;
      progressAtlasPromise = loadProgressFrames().then(data => new Promise(resolve => {
        if (!data || !Array.isArray(data.frames) || !data.frames.length || typeof document === 'undefined') { resolve(null); return; }
        const cellW = 400, cellH = 130, cols = 4, rows = 12, perAtlas = 48, total = data.frames.length, y0 = Number(data.y0) || 170, levels = Number(data.levels) || 15;
        const vectorScale = Number(data.vectorScale) || 0.5;
        const atlasCount = Math.max(1, Math.ceil(total / perAtlas));
        const targets = [];
        for (let i = 0; i < atlasCount; i++) { const canvas = document.createElement('canvas'); canvas.width = cols * cellW; canvas.height = rows * cellH; const ctx = canvas.getContext('2d'); if (!ctx) { resolve(null); return; } targets.push({ canvas, ctx }); }
        const atlas = { cellW, cellH, cols, rows, perAtlas, total, y0, levels, atlases: targets.map(item => item.canvas) };
        let index = 0;
        const paint = (limit) => {
          const end = Math.min(total, index + limit);
          for (; index < end; index++) {
            const rowsData = decodeProgressFrame(data.frames[index], y0);
            const which = Math.floor(index / perAtlas); const local = index % perAtlas; const col = local % cols; const row = Math.floor(local / cols); const ctx = targets[which].ctx;
            ctx.save(); ctx.beginPath(); ctx.rect(col * cellW, row * cellH, cellW, cellH); ctx.clip(); ctx.translate(col * cellW, row * cellH); ctx.scale(vectorScale, vectorScale); ctx.fillStyle = '#ffffff';
            for (const [rowY, runs] of rowsData) for (const run of runs) { ctx.globalAlpha = run[2] / levels; ctx.fillRect(run[0], rowY - y0, run[1], 1); }
            ctx.restore();
          }
          if (index < total) setTimeout(() => paint(4), 0); else { progressAtlasReady = atlas; resolve(atlas); }
        };
        paint(4);
      })).catch(error => { progressAtlasPromise = null; try { console.warn('[whale-voice-call] progress atlas unavailable', error && error.message || error); } catch {} return null; });
      return progressAtlasPromise;
    }
    /** Progress combines real generated units (LLM characters + synthesized PCM bytes) with a slow visual creep while waiting. */
    function generationProgress(llmChars, ttsBytes, ttsExpectedBytes) {
      const llm = 1 - Math.exp(-Math.pow(Math.max(0, (Number(llmChars) || 0)) / 120, 1.6));
      const expected = Math.max(48000, Number(ttsExpectedBytes) || 96000);
      const tts = 1 - Math.exp(-Math.pow(Math.max(0, (Number(ttsBytes) || 0)) / expected * 1.2, 1.6));
      return Math.max(0, Math.min(0.985, 0.42 * llm + 0.56 * tts));
    }
    /** Advance displayed frames at most maxStep per tick so the fine sequence advances smoothly without visual jumps. */
    function advanceProgressFrame(current, target, maxStep = 1) {
      const from = Number.isFinite(current) ? current : 0; const to = Number.isFinite(target) ? target : from;
      return to > from ? Math.min(to, from + Math.max(0, Number(maxStep) || 0)) : from;
    }
    // Keep the original uniform first second and the original exponential ease. Its tail used to decay below
    // one visible frame per second after ~8s and then freeze at 0.78; a slow linear floor now keeps the bar
    // visibly alive through long waits without jumping to the finish before audio is ready.
    const PROGRESS_CREEP = Object.freeze({ cap: 0.98, initialCap: 0.78, tauSeconds: 2.25, linearSeconds: 1, floorSpeed: 0.005 });
    const PROGRESS_STEP_CAP = 2;
    const PROGRESS_FINISH_MULTIPLIER = 4;
    /** Live waiting crosses at most two fine frames per tick; once synthesis ends the finish runs at 4x that cap. */
    function progressStepCap(active) { return PROGRESS_STEP_CAP * (active ? 1 : PROGRESS_FINISH_MULTIPLIER); }
    const PROGRESS_CREEP_RATE = PROGRESS_CREEP.initialCap / PROGRESS_CREEP.tauSeconds;
    const PROGRESS_CREEP_EDGE = PROGRESS_CREEP_RATE * PROGRESS_CREEP.linearSeconds;
    const PROGRESS_CREEP_TAIL_TAU = (PROGRESS_CREEP.initialCap - PROGRESS_CREEP_EDGE) / PROGRESS_CREEP_RATE;
    const PROGRESS_CREEP_FLOOR_AT = PROGRESS_CREEP.linearSeconds + PROGRESS_CREEP_TAIL_TAU * Math.log(PROGRESS_CREEP_RATE / PROGRESS_CREEP.floorSpeed);
    const PROGRESS_CREEP_FLOOR_RATIO = PROGRESS_CREEP.initialCap - (PROGRESS_CREEP.initialCap - PROGRESS_CREEP_EDGE) * Math.exp(-(PROGRESS_CREEP_FLOOR_AT - PROGRESS_CREEP.linearSeconds) / PROGRESS_CREEP_TAIL_TAU);
    const PROGRESS_CREEP_CAP_AT = PROGRESS_CREEP_FLOOR_AT + (PROGRESS_CREEP.cap - PROGRESS_CREEP_FLOOR_RATIO) / PROGRESS_CREEP.floorSpeed;
    /** First second is a uniform-speed ramp; afterwards it eases asymptotically to the cap. */
    function progressCreepRatio(elapsedSeconds) {
      const elapsed = Math.max(0, Number(elapsedSeconds) || 0);
      if (elapsed <= PROGRESS_CREEP.linearSeconds) return PROGRESS_CREEP_RATE * elapsed;
      if (elapsed <= PROGRESS_CREEP_FLOOR_AT) return PROGRESS_CREEP.initialCap - (PROGRESS_CREEP.initialCap - PROGRESS_CREEP_EDGE) * Math.exp(-(elapsed - PROGRESS_CREEP.linearSeconds) / PROGRESS_CREEP_TAIL_TAU);
      if (elapsed >= PROGRESS_CREEP_CAP_AT) return PROGRESS_CREEP.cap;
      return Math.min(PROGRESS_CREEP.cap, PROGRESS_CREEP_FLOOR_RATIO + (elapsed - PROGRESS_CREEP_FLOOR_AT) * PROGRESS_CREEP.floorSpeed);
    }
    /** Instantaneous progress speed (per second); constant for 0..1s so the opening motion never accelerates from a crawl. */
    function progressCreepSpeed(elapsedSeconds) {
      const elapsed = Math.max(0, Number(elapsedSeconds) || 0);
      if (elapsed <= PROGRESS_CREEP.linearSeconds) return PROGRESS_CREEP_RATE;
      if (elapsed <= PROGRESS_CREEP_FLOOR_AT) return PROGRESS_CREEP_RATE * Math.exp(-(elapsed - PROGRESS_CREEP.linearSeconds) / PROGRESS_CREEP_TAIL_TAU);
      if (elapsed >= PROGRESS_CREEP_CAP_AT) return 0;
      return PROGRESS_CREEP.floorSpeed;
    }

    const HANGUP_SOUND_OPTIONS = [
      { id: 'wood', label: '暖木轻扣（默认）', description: '两下温暖的木质轻扣，干脆低调。' },
      { id: 'glass', label: '玻璃风铃', description: '玻璃风铃下行散开，清透轻亮。' },
    ];
    function cardUrl(date, format, download, version) {
      const url = new URL('whale-voice-call/api/card-file', document.baseURI);
      url.searchParams.set('date', date); url.searchParams.set('format', format || 'png');
      if (download) url.searchParams.set('download', '1');
      if (version) url.searchParams.set('v', String(version));
      return url.toString();
    }
    function formatClock(ms) {
      const sec = Math.max(0, Math.floor((Number(ms) || 0) / 1000)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
      return h > 0 ? h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') : String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }
    function formatRefreshTime(ms) {
      const value = Number(ms); if (!Number.isFinite(value) || value <= 0) return tr('尚未刷新');
      try {
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(value));
        const part = type => (parts.find(item => item.type === type) || {}).value || '';
        return part('month') + '-' + part('day') + ' ' + String(Number(part('hour')) || 0) + ':' + part('minute');
      } catch {
        const shifted = new Date(value + 8 * 3600 * 1000); const pad = n => String(n).padStart(2, '0');
        return pad(shifted.getUTCMonth() + 1) + '-' + pad(shifted.getUTCDate()) + ' ' + shifted.getUTCHours() + ':' + pad(shifted.getUTCMinutes());
      }
    }
    function sessionListItems(result) { if (Array.isArray(result)) return result; return result && Array.isArray(result.items) ? result.items : []; }
    function sessionListRefreshedAt(result) { if (!result || Array.isArray(result)) return 0; const value = Number(result.refreshedAt); return Number.isFinite(value) && value > 0 ? value : 0; }
    const DEPLOY_BUSY_PHASES = ['checking', 'downloading', 'loading', 'cancelling'];
    const DEPLOY_POLL_INTERVAL_MS = 900;
    /** Model downloads keep running on the Host; the settings UI only polls while it is visible and never steals focus. */
    function deployPollingPaused(doc = typeof document !== 'undefined' ? document : null) { try { return Boolean(doc && doc.visibilityState === 'hidden'); } catch { return false; } }
    const DEPLOY_STEP_LABELS = { check: '检查本地运行环境', model: '准备 SenseVoice 模型', vad: '准备语音检测模型', verify: '校验识别资源', load: '加载本地识别模型' };
    const DEPLOY_STEP_STATES = { pending: '待开始', running: '进行中', complete: '已完成', failed: '失败', cancelled: '已取消' };
    const DEPLOY_PHASE_TEXT = { unprepared: '尚未部署', checking: '正在检查本地运行环境…', downloading: '正在下载本地语音模型…', loading: '正在加载本地识别模型…', cancelling: '正在取消部署…', cancelled: '部署已取消', failed: '安装失败', missing: '没有找到本地语音识别服务', unavailable: '本地语音识别不可用', ready: '本地语音模型已就绪', standby: '本地语音模型已就绪', waking: '本地语音模型已就绪' };
    function deploymentPhase(speech) { if (!speech) return 'missing'; return speech.phase || (speech.preparation && speech.preparation.phase) || 'unprepared'; }
    function deploymentStepLabel(kind) { return tr(DEPLOY_STEP_LABELS[kind] || '准备本地识别资源'); }
    function formatBytes(bytes) {
      const value = Number(bytes); if (!Number.isFinite(value) || value <= 0) return '0 B';
      if (value < 1024) return Math.round(value) + ' B';
      const units = ['KB', 'MB', 'GB', 'TB']; let size = value, index = -1;
      do { size /= 1024; index++; } while (size >= 1024 && index < units.length - 1);
      let text = size >= 100 ? size.toFixed(0) : size >= 10 ? size.toFixed(1) : size.toFixed(2);
      text = text.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
      return text + ' ' + units[index];
    }
    function deploymentResourceLabel(resource) {
      const name = String(resource || '');
      if (/vad/i.test(name) && /\.onnx$/i.test(name)) return tr('语音检测模型');
      if (/tokens\.txt$/i.test(name)) return tr('识别词表');
      if (/\.onnx$/i.test(name)) return tr('SenseVoice 语音识别模型');
      return tr('本地语音模型');
    }
    function deploymentProgress(prep) {
      if (!prep || typeof prep !== 'object') return null;
      const phase = prep.phase; const steps = Array.isArray(prep.steps) ? prep.steps : []; const total = steps.length;
      if (phase === 'checking' || phase === 'cancelling' || phase === 'unprepared') return null;
      if (phase === 'ready' || phase === 'standby') return 1;
      if (phase === 'downloading' && !(Number(prep.totalBytes) > 0)) return null;
      if (total) {
        const done = steps.filter(step => step && step.status === 'complete').length;
        if (phase === 'downloading') {
          const ratio = Math.min(1, Math.max(0, Number(prep.completedBytes) || 0) / Number(prep.totalBytes));
          const running = steps.some(step => step && step.status === 'running');
          return Math.min(1, (done + (running ? ratio : 0)) / total);
        }
        return Math.min(1, done / total);
      }
      return phase === 'downloading' ? Math.min(1, Math.max(0, Number(prep.completedBytes) || 0) / Number(prep.totalBytes)) : null;
    }
    function deploymentFailureReason(prep, fallback) {
      if (fallback) return String(fallback);
      const info = prep && typeof prep === 'object' ? prep : {};
      const download = info.download && typeof info.download === 'object' ? info.download : null;
      if (download) {
        const label = deploymentResourceLabel(download.resource);
        const reasons = {
          network: tr('网络连接中断了，请检查网络后重试。'),
          dns: tr('无法解析模型下载地址，请检查 DNS 或网络设置后重试。'),
          timeout: tr('下载超时了，请检查网络后重试。'),
          certificate: tr('下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。'),
          http: tr('模型服务器返回了错误{status}，请稍后再试。', { status: download.status ? '（HTTP ' + download.status + '）' : '' }),
          integrity: tr('下载的模型文件校验失败，可能没有下载完整，请重试。'),
          storage: tr('保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。'),
          unknown: tr('下载模型时发生未知错误，请检查网络后再试。'),
        };
        return tr('下载「{label}」失败：{reason}', { label, reason: reasons[download.reason] || reasons.unknown });
      }
      const steps = Array.isArray(info.steps) ? info.steps : [];
      const failedStep = steps.find(step => step && step.status === 'failed');
      if (failedStep) {
        if (failedStep.kind === 'check') return tr('检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。');
        if (failedStep.kind === 'model' || failedStep.kind === 'vad') return tr('准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。');
        if (failedStep.kind === 'verify') return tr('校验本地模型资源时失败，请重试。');
        if (failedStep.kind === 'load') return tr('加载本地识别模型时失败，请重启 DSH 或重新部署。');
      }
      if (info.phase === 'unavailable') return tr('本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。');
      if (info.phase === 'missing') return tr('没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。');
      if (info.phase === 'cancelled') return tr('部署已取消，可以重新部署。');
      if (info.phase === 'unprepared') return tr('部署没有开始，请重试。');
      return tr('本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。');
    }
    function cloneSettings(settings) { return JSON.parse(JSON.stringify(settings)); }
    const VAD_CONFIG = Object.freeze({ silenceMs: 700, pollMs: 40, calibrateMs: 350, startGateMs: 320 });
    function modelText(model) { return model && model.model ? model.model : tr('未知模型'); }
    function pcm16ToBase64(pcm) {
      const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength); let binary = ''; const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      return btoa(binary);
    }
    function pcmBytesToInt16(bytes) {
      const view = bytes instanceof DataView ? bytes : new DataView(bytes.buffer, bytes.byteOffset || 0, bytes.byteLength);
      const count = Math.floor(view.byteLength / 2); const out = new Int16Array(count);
      for (let i = 0; i < count; i++) out[i] = view.getInt16(i * 2, true);
      return out;
    }
    function sliceFloatChunks(chunks, startFrame, endFrame) {
      const list = Array.isArray(chunks) ? chunks : []; const out = []; let cursor = 0;
      for (const chunk of list) { if (!chunk || !chunk.length) continue; const chunkStart = cursor; const chunkEnd = cursor + chunk.length; cursor = chunkEnd; if (chunkEnd <= startFrame || chunkStart >= endFrame) continue; const from = Math.max(0, startFrame - chunkStart); const to = Math.min(chunk.length, endFrame - chunkStart); if (to > from) out.push(chunk.subarray(from, to)); }
      return out;
    }
    function floatChunksToPcm16(chunks, sourceRate, targetRate) {
      targetRate = Number(targetRate) || 16000; const rate = Number(sourceRate) || targetRate;
      const list = Array.isArray(chunks) ? chunks : []; let total = 0; for (const chunk of list) total += chunk && chunk.length || 0;
      const frames = Math.max(1, Math.floor(total * targetRate / rate)); const out = new Int16Array(total ? frames : 0); if (!total) return out;
      const all = new Float32Array(total); let at = 0; for (const chunk of list) { if (chunk && chunk.length) { all.set(chunk, at); at += chunk.length; } }
      const ratio = rate / targetRate;
      for (let i = 0; i < frames; i++) { const pos = i * ratio; const i0 = Math.min(total - 1, Math.floor(pos)); const i1 = Math.min(total - 1, i0 + 1); const frac = pos - i0; let v = all[i0] * (1 - frac) + all[i1] * frac; if (!Number.isFinite(v)) v = 0; v = Math.max(-1, Math.min(1, v)); out[i] = v < 0 ? Math.round(v * 32768) : Math.round(v * 32767); }
      return out;
    }
    async function blobToPcm16(blob, targetRate) {
      targetRate = targetRate || 16000;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw new Error(tr('这个浏览器不支持音频解码，请改用文字输入。'));
      const ctx = new AC(); let decoded;
      try { const buffer = await blob.arrayBuffer(); decoded = await ctx.decodeAudioData(buffer); }
      catch (error) { throw new Error(tr('浏览器无法解码这段录音：') + (error && error.message || error)); }
      finally { try { await ctx.close(); } catch {} }
      const frames = Math.max(1, Math.floor(decoded.duration * targetRate)); const out = new Int16Array(frames);
      const channels = Math.min(2, decoded.numberOfChannels); const data = []; for (let c = 0; c < channels; c++) data.push(decoded.getChannelData(c));
      const ratio = decoded.sampleRate / targetRate; const len = decoded.length;
      for (let i = 0; i < frames; i++) { const pos = i * ratio; const i0 = Math.min(len - 1, Math.floor(pos)); const i1 = Math.min(len - 1, i0 + 1); const frac = pos - i0; let sum = 0; for (let c = 0; c < channels; c++) sum += data[c][i0] * (1 - frac) + data[c][i1] * frac; let v = sum / channels; if (!Number.isFinite(v)) v = 0; v = Math.max(-1, Math.min(1, v)); out[i] = v < 0 ? Math.round(v * 32768) : Math.round(v * 32767); }
      return out;
    }

    class VoiceCallEngine {
      constructor(options) {
        this.onSnapshot = options.onSnapshot; this.preferredMode = options.preferredMode === 'tap' ? 'tap' : 'auto';
        this.call = null; this.captions = []; this.phase = 'idle'; this.status = ''; this.error = ''; this.memoryNotice = null; this.muted = false;
        this.processing = false; this.ended = false; this.destroyed = false; this.lastMemorySeen = null; this.replyWaiting = false; this.waitingVisible = false; this.replyWaitTimer = null;
        this.playCtx = null; this.playAnalyser = null; this.playbackGen = 0; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = 0; this.audioStartedAt = 0; this.activeSources = 0;
        this.mouthEnv = 0; this.mouthPeak = 0.08; this.lastMouthAt = 0; this.mouthSamples = null;
        this.captionSeq = 0; this.reveal = null; this.revealTimer = null; this.stage = null;
        this.silenceTimers = []; this.silenceEpoch = 0; this.nudgeBusy = false; this.lastUserSpeechAt = 0;
        this.micStream = null; this.micCtx = null; this.micAnalyser = null; this.micSource = null; this.autoActive = false; this.vadTimer = null; this.mediaRecorder = null; this.pcmTap = null; this.pcmSink = null; this.pcmChunks = []; this.pcmFrames = 0; this.pcmCaptureActive = false; this.pcmSourceRate = 0;
        this.memoryTimer = null; this.noticeTimer = null; this.starting = false; this.startCancelled = false; this.startController = null;
        const secureContext = typeof window === 'undefined' || window.isSecureContext !== false;
        this.lanFallback = !(secureContext && typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
      }
      effectiveMode() { return this.lanFallback ? 'recorder' : this.preferredMode; }
      snapshot() { return { phase: this.phase, status: this.status, error: this.error, captions: this.captions.slice(-40), call: this.call, mode: this.effectiveMode(), preferredMode: this.preferredMode, lanFallback: this.lanFallback, muted: this.muted, memoryNotice: this.memoryNotice, stage: this.stage, waiting: this.replyWaiting === true && this.waitingVisible === true }; }
      emit() { if (!this.destroyed) { try { this.onSnapshot(this.snapshot()); } catch {} } }
      clearReplyWaitTimer() { if (this.replyWaitTimer) { clearTimeout(this.replyWaitTimer); this.replyWaitTimer = null; } }
      startReplyWaiting() {
        this.clearReplyWaitTimer(); this.replyWaiting = true; this.waitingVisible = false;
        this.replyWaitTimer = setTimeout(() => { this.replyWaitTimer = null; if (this.destroyed || !this.replyWaiting) return; this.waitingVisible = true; this.emit(); }, 500);
        if (this.replyWaitTimer && typeof this.replyWaitTimer.unref === 'function') this.replyWaitTimer.unref();
      }
      stopReplyWaiting() { this.clearReplyWaitTimer(); this.replyWaiting = false; this.waitingVisible = false; }
      ensurePlayCtx() {
        if (!this.playCtx) {
          const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
          this.playCtx = new AC();
          try {
            if (typeof this.playCtx.createAnalyser === 'function') {
              this.playAnalyser = this.playCtx.createAnalyser(); this.playAnalyser.fftSize = 512; this.playAnalyser.smoothingTimeConstant = 0;
              this.playAnalyser.connect(this.playCtx.destination);
            }
          } catch { this.playAnalyser = null; }
        }
        if (this.playCtx.state === 'suspended') { try { this.playCtx.resume().catch(() => {}); } catch {} }
        return this.playCtx;
      }
      pushCaption(role, text, options = {}) {
        const entry = { id: 'c' + (++this.captionSeq), role, text: String(text ?? ''), at: options.at || Date.now() };
        if (options.animate) entry.animate = true;
        if (options.visibleChars !== undefined) entry.visibleChars = options.visibleChars;
        this.captions.push(entry); this.captions = this.captions.slice(-40); return entry;
      }
      clearSilenceTimers() {
        this.silenceEpoch++;
        for (const timer of this.silenceTimers) { try { clearTimeout(timer); } catch {} }
        this.silenceTimers = [];
      }
      scheduleSilenceTimers({ freshStart = false, attach = false } = {}) {
        this.clearSilenceTimers();
        const call = this.call; if (!call || this.ended || this.destroyed) return;
        const epoch = this.silenceEpoch; const now = Date.now();
        const startedAt = Number(call.startedAt) || now;
        const lastUser = Number(this.lastUserSpeechAt) || Number(call.lastUserSpeechAt) || startedAt;
        this.lastUserSpeechAt = lastUser;
        const arm = (kind, fireAt) => {
          let delay = fireAt - now;
          if (delay <= 0) { if (attach) return; delay = 250; }
          const timer = setTimeout(() => {
            this.silenceTimers = this.silenceTimers.filter(item => item !== timer);
            if (epoch !== this.silenceEpoch || this.call !== call || this.destroyed || this.ended) return;
            this.handleSilenceDue(kind);
          }, Math.max(20, delay));
          if (timer && typeof timer.unref === 'function') timer.unref();
          this.silenceTimers.push(timer);
        };
        if (freshStart && !attach) arm('opener', startedAt + 5000);
        for (const [kind, ms] of [['silence-30', 30000], ['silence-60', 60000], ['silence-120', 120000]]) arm(kind, lastUser + ms);
      }
      noteUserSpeech() {
        this.lastUserSpeechAt = Date.now();
        if (this.call) this.call = Object.assign({}, this.call, { lastUserSpeechAt: this.lastUserSpeechAt });
        this.scheduleSilenceTimers({ freshStart: false, attach: false });
      }
      handleSilenceDue(kind) {
        if (this.destroyed || this.ended || !this.call || this.processing || this.nudgeBusy) return;
        if (['connecting', 'transcribing', 'thinking', 'speaking', 'ending', 'recording'].includes(this.phase)) return;
        if (this.phase === 'listening' && this.speechHeard) return;
        if (kind === 'opener') {
          const startedAt = Number(this.call.startedAt) || 0;
          if (startedAt && Date.now() - startedAt < 4500) return;
        } else {
          const expected = kind === 'silence-30' ? 30000 : kind === 'silence-60' ? 60000 : 120000;
          if (this.lastUserSpeechAt && Date.now() - this.lastUserSpeechAt + 500 < expected) return;
        }
        this.fireSilenceNudge(kind).catch(() => {});
      }
      async fireSilenceNudge(kind) {
        if (this.processing || this.nudgeBusy || this.ended || this.destroyed || !this.call) return;
        this.processing = true; this.nudgeBusy = true; this.stopMicWork(); this.error = ''; this.phase = 'thinking'; this.status = ''; this.emit();
        try {
          const result = await api('call.nudge', { callId: this.call.id, kind });
          if (this.destroyed || this.ended || !this.call || !result) return;
          if (result.speak) {
            const entry = this.pushCaption('assistant', result.assistantText || '', { animate: true, visibleChars: 0 });
            this.emit(); await this.speakSegments(result.segments || [], result.callId, { entry, stage: result.stage, text: result.assistantText || '' });
          }
        } catch (error) {
          if (!this.destroyed) {
            const code = error && error.code;
            if (!['TURN_BUSY', 'SESSION_BUSY', 'NO_ACTIVE_CALL', 'BAD_NUDGE'].includes(code)) { this.error = error && error.message || String(error); this.emit(); }
          }
        } finally {
          this.processing = false; this.nudgeBusy = false;
          if (!this.destroyed && !this.ended && this.call) await this.afterTurnReady();
        }
      }
      resetTurnState() {
        this.processing = false; this.ended = false; this.error = ''; this.captions = []; this.memoryNotice = null; this.muted = false; this.lastMemorySeen = null; this.stage = null;
        this.stopReplyWaiting();
        this.clearSilenceTimers(); this.stopReveal(true); clearInterval(this.memoryTimer); this.memoryTimer = null; clearTimeout(this.noticeTimer); this.noticeTimer = null; this.stopMicWork(); this.stopPlayback();
        this.captionSeq = 0; this.lastUserSpeechAt = 0;
      }
      async start(options) {
        if (this.processing) return false;
        this.resetTurnState(); this.call = null; this.phase = 'connecting'; this.status = tr('正在接通…'); this.emit(); this.ensurePlayCtx();
        this.starting = true; this.startCancelled = false; const controller = new AbortController(); this.startController = controller;
        try {
          const sessionId = options && options.sessionId; const response = await api('call.start', sessionId ? { sessionId } : {}, controller.signal);
          if (this.destroyed) return false;
          if (this.startCancelled) { if (response && response.call) { try { await api('call.end', { callId: response.call.id }); } catch {} } this.call = null; this.phase = 'idle'; this.status = ''; this.error = ''; this.emit(); return false; }
          this.call = response.call; this.captions = (response.call.transcript || []).slice(-40).map((entry, index) => ({ id: 'h' + index + '-' + (entry.at || ''), role: entry.role, text: entry.text, at: entry.at }));
          this.lastMemorySeen = response.call.lastMemoryUpdate && response.call.lastMemoryUpdate.id || null;
          this.lastUserSpeechAt = Number(response.call.lastUserSpeechAt) || Number(response.call.startedAt) || Date.now();
          this.emit(); this.chime(); this.startMemoryPoll(); await this.afterCallConnected();
          if (!this.destroyed && !this.ended && this.call) this.scheduleSilenceTimers({ freshStart: true });
          return true;
        } catch (error) {
          if (this.destroyed) return false;
          if (this.startCancelled) { this.call = null; this.phase = 'idle'; this.status = ''; this.error = ''; this.emit(); return false; }
          this.call = null; this.phase = 'idle'; this.status = ''; this.error = error && error.message || String(error); this.emit(); return false;
        } finally { if (this.startController === controller) this.startController = null; this.starting = false; }
      }
      async cancelStart() {
        if (!this.starting && this.phase !== 'connecting') return;
        this.startCancelled = true; const controller = this.startController; try { if (controller) controller.abort(); } catch {}
        await new Promise(resolve => setTimeout(resolve, 320));
        for (let i = 0; i < 4; i++) { try { const state = await api('state', {}); if (state && state.activeCall) { try { await api('call.end', { callId: state.activeCall.id }); } catch {} break; } } catch {} if (i < 3) await new Promise(resolve => setTimeout(resolve, 220)); }
        this.call = null; this.phase = 'idle'; this.status = ''; this.error = ''; this.processing = false; this.clearSilenceTimers(); this.emit();
      }
      async attach(call) {
        if (!call) return; this.resetTurnState(); this.call = call;
        this.captions = (call.transcript || []).slice(-40).map((entry, index) => ({ id: 'h' + index + '-' + (entry.at || ''), role: entry.role, text: entry.text, at: entry.at }));
        this.lastMemorySeen = call.lastMemoryUpdate && call.lastMemoryUpdate.id || null;
        this.lastUserSpeechAt = Number(call.lastUserSpeechAt) || Number(call.startedAt) || Date.now();
        this.phase = 'idle'; this.status = ''; this.ensurePlayCtx(); this.emit(); this.startMemoryPoll(); await this.afterCallConnected();
        if (!this.destroyed && !this.ended && this.call) this.scheduleSilenceTimers({ freshStart: false, attach: true });
      }
      async afterCallConnected() {
        if (!this.call || this.ended) return;
        if (this.lanFallback) { this.phase = 'idle'; this.status = tr('当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。'); this.emit(); return; }
        if (this.preferredMode === 'auto') await this.startAuto(); else { this.phase = 'idle'; this.status = tr('点一下说话'); this.emit(); }
      }
      chime() { const ctx = this.playCtx; if (!ctx) return; try { const now = ctx.currentTime + 0.03; const notes = [[660, 0, 0.11], [880, 0.14, 0.15]]; for (const note of notes) { const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = 'sine'; osc.frequency.value = note[0]; gain.gain.setValueAtTime(0.0001, now + note[1]); gain.gain.exponentialRampToValueAtTime(0.035, now + note[1] + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, now + note[1] + note[2]); osc.connect(gain); gain.connect(ctx.destination); osc.start(now + note[1]); osc.stop(now + note[1] + note[2] + 0.03); } } catch {} }
      async ensureMic() {
        if (this.lanFallback) { const message = tr('当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。'); this.error = message; throw new Error(message); }
        if (this.micStream) {
          const tracks = typeof this.micStream.getAudioTracks === 'function' ? this.micStream.getAudioTracks() : (typeof this.micStream.getTracks === 'function' ? this.micStream.getTracks() : []);
          const live = tracks.length > 0 && tracks.every(track => !track || track.readyState !== 'ended');
          if (live && this.micCtx && this.micAnalyser) {
            if (this.micCtx.state === 'suspended') { try { await this.micCtx.resume(); } catch {} }
            return;
          }
          try { for (const track of tracks) if (track && typeof track.stop === 'function') track.stop(); } catch {}
          this.micStream = null; this.micCtx = null; this.micAnalyser = null; this.micSource = null; this.pcmTap = null; this.pcmSink = null;
        }
        try { this.micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }, video: false }); }
        catch (error) { let message = tr('没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。'); if (error && error.name === 'NotFoundError') message = tr('没有找到可用的麦克风。'); else if (error && error.name === 'NotReadableError') message = tr('麦克风正被其他程序占用，或者暂时无法读取。'); else if (error && error.name === 'SecurityError') message = tr('当前页面不允许使用麦克风。'); this.error = message; throw new Error(message); }
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { const message = tr('当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。'); this.error = message; throw new Error(message); }
        this.micCtx = new AC(); try { await this.micCtx.resume(); } catch {}
        this.micSource = this.micCtx.createMediaStreamSource(this.micStream); this.micAnalyser = this.micCtx.createAnalyser(); this.micAnalyser.fftSize = 1024; this.micAnalyser.smoothingTimeConstant = 0.2; this.micSource.connect(this.micAnalyser);
      }
      installPcmTap() {
        if (this.pcmTap) return true;
        if (!this.micCtx || !this.micSource) return false;
        try {
          const create = this.micCtx.createScriptProcessor || this.micCtx.createJavaScriptNode;
          if (typeof create !== 'function') return false;
          const tap = create.call(this.micCtx, 2048, 1, 1);
          const sink = typeof this.micCtx.createGain === 'function' ? this.micCtx.createGain() : null; if (sink && sink.gain) sink.gain.value = 0;
          tap.onaudioprocess = (event) => {
            if (!this.pcmCaptureActive || this.destroyed || this.ended) return;
            try { const input = event && event.inputBuffer; const data = input && typeof input.getChannelData === 'function' ? input.getChannelData(0) : null; if (data && data.length) { this.pcmChunks.push(new Float32Array(data)); this.pcmFrames += data.length; } } catch {}
          };
          this.micSource.connect(tap); if (sink) { tap.connect(sink); sink.connect(this.micCtx.destination); }
          this.pcmTap = tap; this.pcmSink = sink; return true;
        } catch { this.pcmTap = null; this.pcmSink = null; return false; }
      }
      createRecorder(purpose) {
        const chunks = []; const mr = new MediaRecorder(this.micStream); mr.__wvcPurpose = purpose;
        mr.ondataavailable = (event) => { if (event.data && event.data.size > 0) chunks.push(event.data); };
        mr.onstop = () => {
          if (this.mediaRecorder === mr) this.mediaRecorder = null; if (this.destroyed) return;
          const finalPurpose = mr.__wvcPurpose || purpose; if (finalPurpose === 'abort') return;
          if (finalPurpose === 'auto-reset') { if (this.autoActive && !this.processing && !this.ended && this.call) { try { this.startAutoSegment(); this.scheduleVad(); } catch (error) { this.failMic(error); } } return; }
          const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); this.processRecorderBlob(blob);
        };
        this.mediaRecorder = mr; mr.start(); return mr;
      }
      failMic(error) { const message = error && error.message || String(error); this.error = message; this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.phase = 'idle'; this.status = tr('检查麦克风权限后可以再试'); this.emit(); }
      async startAuto() {
        if (this.processing || this.nudgeBusy || this.ended || !this.call || this.lanFallback || this.preferredMode !== 'auto' || this.muted) return;
        try { await this.ensureMic(); } catch (error) { this.phase = 'idle'; this.status = tr('检查麦克风权限后可以再试'); this.emit(); return; }
        if (this.micCtx && this.micCtx.state === 'suspended') { try { await this.micCtx.resume(); } catch {} }
        if (this.processing || this.nudgeBusy || this.ended || !this.call || this.preferredMode !== 'auto' || this.muted) return;
        try { this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.autoActive = true; this.startAutoSegment(); this.phase = 'listening'; this.status = tr('我在听…'); this.error = ''; this.emit(); this.scheduleVad(); }
        catch (error) { this.failMic(error); }
      }
      startAutoSegment() {
        if (!this.autoActive || !this.micStream || this.processing || this.ended) return;
        this.recStartedAt = performance.now(); this.speechHeard = false; this.speechStartedAt = 0; this.lastVoiceAt = 0; this.noiseFloor = 0.006; this.calibrateUntil = performance.now() + VAD_CONFIG.calibrateMs;
        if (this.installPcmTap()) { this.pcmChunks = []; this.pcmFrames = 0; this.pcmSourceRate = Number(this.micCtx && this.micCtx.sampleRate) || 48000; this.pcmCaptureActive = true; return; }
        this.pcmCaptureActive = false; this.createRecorder('auto');
      }
      scheduleVad() { if (this.vadTimer) clearTimeout(this.vadTimer); this.vadTimer = setTimeout(() => this.vadLoop(), VAD_CONFIG.pollMs); }
      vadLoop() {
        this.vadTimer = null; if (!this.autoActive || !this.micAnalyser || this.processing || this.ended) return;
        try {
          if (this.micCtx && this.micCtx.state === 'suspended') { try { this.micCtx.resume().catch(() => {}); } catch {} }
          const now = performance.now(); const samples = new Float32Array(this.micAnalyser.fftSize); this.micAnalyser.getFloatTimeDomainData(samples);
          let sum = 0; for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]; const rms = Math.sqrt(sum / samples.length);
          if (now < this.calibrateUntil) this.noiseFloor = Math.min(0.08, Math.max(0.003, this.noiseFloor * 0.8 + rms * 0.2));
          const threshold = Math.max(0.018, this.noiseFloor * 2.6 + 0.004);
          if (rms > threshold) { this.speechHeard = true; if (!this.speechStartedAt) this.speechStartedAt = now; this.lastVoiceAt = now; }
          const elapsed = now - this.recStartedAt;
          if (elapsed > VAD_CONFIG.startGateMs && this.speechHeard && this.lastVoiceAt && now - this.lastVoiceAt > VAD_CONFIG.silenceMs) { this.finishAutoSegment('auto'); return; }
          if (elapsed > 18000 && !this.speechHeard) { if (this.pcmTap) { this.startAutoSegment(); this.scheduleVad(); return; } const mr = this.mediaRecorder; this.mediaRecorder = null; if (mr) { mr.__wvcPurpose = 'auto-reset'; try { if (mr.state !== 'inactive') mr.stop(); else if (this.autoActive) { this.startAutoSegment(); this.scheduleVad(); } } catch { if (this.autoActive) { this.startAutoSegment(); this.scheduleVad(); } } } return; }
          if (elapsed > 26000) { this.finishAutoSegment('auto-max'); return; }
          this.scheduleVad();
        } catch (error) { this.failMic(error); }
      }
      finishAutoSegment(purpose) {
        if (!this.autoActive) return; this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; }
        const usedRaw = Boolean(this.pcmTap && this.pcmCaptureActive);
        if (usedRaw) {
          this.pcmCaptureActive = false; const chunks = this.pcmChunks; const rate = this.pcmSourceRate; const totalFrames = this.pcmFrames; const speechStart = this.speechStartedAt; const speechEnd = this.lastVoiceAt; const recStart = this.recStartedAt; this.pcmChunks = []; this.pcmFrames = 0;
          this.phase = 'transcribing'; this.status = tr('正在听懂你的话…'); this.error = ''; this.emit();
          let trimmed = chunks;
          if (speechStart && speechEnd && rate > 0) { const startFrame = Math.max(0, Math.floor((speechStart - recStart - 180) / 1000 * rate)); const endFrame = Math.min(totalFrames, Math.ceil((speechEnd - recStart + 220) / 1000 * rate)); if (endFrame - startFrame >= Math.floor(rate * 0.12)) trimmed = sliceFloatChunks(chunks, startFrame, endFrame); }
          const pcm = floatChunksToPcm16(trimmed, rate, 16000);
          this.processPcm16(pcm);
          return;
        }
        const mr = this.mediaRecorder; this.mediaRecorder = null; this.phase = 'transcribing'; this.status = tr('正在听懂你的话…'); this.error = ''; this.emit();
        if (!mr) { this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); return; } mr.__wvcPurpose = purpose; try { if (mr.state !== 'inactive') mr.stop(); else this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); } catch { this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); }
      }
      stopMicWork() {
        this.autoActive = false; this.pcmCaptureActive = false; this.pcmChunks = []; this.pcmFrames = 0; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } const mr = this.mediaRecorder; this.mediaRecorder = null;
        if (mr) { mr.__wvcPurpose = 'abort'; try { if (mr.state !== 'inactive') mr.stop(); } catch {} }
      }
      async startTap() {
        if (this.processing || this.nudgeBusy || this.ended || !this.call || this.lanFallback || this.muted || this.preferredMode !== 'tap') return;
        try { await this.ensureMic(); } catch { this.phase = 'idle'; this.status = tr('检查麦克风权限后可以再试'); this.emit(); return; }
        if (this.processing || this.nudgeBusy || this.ended || !this.call || this.preferredMode !== 'tap' || this.muted) return;
        try { this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.createRecorder('tap'); this.phase = 'recording'; this.status = tr('正在听，再点一下结束'); this.error = ''; this.emit(); } catch (error) { this.failMic(error); }
      }
      stopTap() { const mr = this.mediaRecorder; if (!mr || mr.__wvcPurpose !== 'tap') return; this.mediaRecorder = null; mr.__wvcPurpose = 'tap'; this.phase = 'transcribing'; this.status = tr('正在听懂你的话…'); this.error = ''; this.emit(); try { if (mr.state !== 'inactive') mr.stop(); else this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); } catch (error) { this.error = error && error.message || String(error); this.processing = false; this.phase = 'idle'; this.emit(); } }
      async completeTranscription(pcm) {
        if (this.destroyed || this.ended || !this.call) return;
        const result = await api('call.transcribe', { callId: this.call.id, audioBase64: pcm16ToBase64(pcm), sampleRate: 16000 });
        if (this.destroyed || this.ended || !this.call) return;
        if (!result.text) { this.processing = false; this.error = tr('没听清，请再说一次。'); this.emit(); await this.afterTurnReady(); return; }
        await this.runTurn(result.text);
      }
      async processPcm16(pcm) {
        if (this.destroyed || this.ended || !this.call || this.processing) return;
        this.processing = true; this.stopMicWork(); this.phase = 'transcribing'; this.status = tr('正在听懂你的话…'); this.error = ''; this.emit();
        try {
          if (!pcm || pcm.length > 110 * 16000) throw new Error(tr('录音太长，请控制在一分半钟以内。')); if (pcm.length < 2400) throw new Error(tr('录音太短了，没听清。'));
          await this.completeTranscription(pcm);
        } catch (error) { if (this.destroyed) return; this.processing = false; this.error = error && error.message || String(error); this.emit(); await this.afterTurnReady(); }
      }
      async processRecorderBlob(blob) {
        if (this.destroyed || this.ended || !this.call || this.processing) return; this.processing = true; this.stopMicWork(); this.phase = 'transcribing'; this.status = tr('正在听懂你的话…'); this.error = ''; this.emit();
        try {
          if (!blob || blob.size < 600) throw new Error(tr('录音太短了，没听清。'));
          const pcm = await blobToPcm16(blob, 16000);
          if (pcm.length > 110 * 16000) throw new Error(tr('录音太长，请控制在一分半钟以内。')); if (pcm.length < 2400) throw new Error(tr('录音太短了，没听清。'));
          await this.completeTranscription(pcm);
        } catch (error) { if (this.destroyed) return; this.processing = false; this.error = error && error.message || String(error); this.emit(); await this.afterTurnReady(); }
      }
      async sendText(text) {
        const value = String(text || '').trim(); if (!value || !this.call || this.processing || this.ended || this.destroyed) return false;
        this.stopMicWork(); await this.runTurn(value); return true;
      }
      async runTurn(text) {
        this.processing = true; this.error = ''; this.noteUserSpeech();
        this.startReplyWaiting();
        this.pushCaption('user', text, { animate: true });
        this.phase = 'thinking'; this.status = ''; this.emit();
        let assistantEntry = null;
        try {
          if (!this.call) throw new Error(tr('通话已经结束，请重新拨打。'));
          const result = await api('call.turn', { callId: this.call.id, text });
          if (this.destroyed || this.ended || !this.call || !result) return;
          assistantEntry = this.pushCaption('assistant', result.assistantText || '', { animate: true, visibleChars: 0 });
          this.emit();
          await this.speakSegments(result.segments || [], result.callId, { entry: assistantEntry, stage: result.stage, text: result.assistantText || '' });
        } catch (error) {
          if (!this.destroyed) {
            if (assistantEntry && assistantEntry.visibleChars === 0) assistantEntry.visibleChars = assistantEntry.text.length;
            this.stopReplyWaiting();
            this.error = error && error.message || String(error); this.emit();
          }
        } finally { if (!this.destroyed) { this.processing = false; this.stopReplyWaiting(); if (!this.ended && this.call) await this.afterTurnReady(); } }
      }
      async afterTurnReady() {
        if (this.ended || !this.call || this.processing) return;
        if (this.lanFallback) { this.phase = 'idle'; this.status = tr('局域网模式：点“说话”打开手机录音器。'); this.emit(); return; }
        if (this.preferredMode === 'auto' && !this.muted) { await this.startAuto(); }
        else { this.phase = 'idle'; this.status = this.muted ? tr('已静音') : tr('点一下说话'); this.emit(); }
      }
      stopReveal(full = false) {
        const rev = this.reveal;
        if (this.revealTimer) { try { clearInterval(this.revealTimer); } catch {} this.revealTimer = null; }
        if (rev) {
          const entry = this.captions.find(item => item.id === rev.entryId);
          if (entry) {
            if (full) entry.visibleChars = entry.text.length;
            else if (this.playCtx) { const chars = this.revealVisibleChars(this.playCtx.currentTime); if (chars > (entry.visibleChars || 0)) entry.visibleChars = chars; }
          }
        }
        this.reveal = null;
      }
      revealVisibleChars(now) {
        const rev = this.reveal; if (!rev) return 0;
        let visible = 0;
        for (const cue of rev.cues) {
          if (now <= cue.startAt) break;
          const frac = Math.max(0, Math.min(1, (now - cue.startAt) / cue.duration));
          const pos = frac >= 1 ? cue.end : cue.start + Math.floor((cue.end - cue.start) * frac);
          if (pos > visible) visible = pos;
        }
        return Math.min(rev.text.length, visible);
      }
      ensureRevealTimer() {
        if (this.revealTimer || !this.reveal) return;
        this.revealTimer = setInterval(() => {
          const rev = this.reveal; if (!rev || !this.playCtx) return;
          const entry = this.captions.find(item => item.id === rev.entryId); if (!entry) return;
          const chars = this.revealVisibleChars(this.playCtx.currentTime);
          if (chars > (entry.visibleChars || 0)) { entry.visibleChars = chars; this.emit(); }
        }, 16);
        if (this.revealTimer && typeof this.revealTimer.unref === 'function') this.revealTimer.unref();
      }
      finishReveal() { this.stopReveal(true); this.emit(); }
      stopPlayback() {
        this.stopReveal(false);
        this.playbackGen++;
        const sources = this.playbackSources; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = 0; this.activeSources = 0; this.mouthEnv = 0; this.audioStartedAt = 0;
        for (const source of sources) { try { source.stop(); } catch {} }
      }
      async speakSegments(segments, callId, options = {}) {
        const ctx = this.ensurePlayCtx(); if (!ctx) { this.error = tr('当前环境不能播放音频。'); this.emit(); return; }
        try { await ctx.resume(); } catch {}
        this.stopPlayback();
        const gen = ++this.playbackGen; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = ctx.currentTime + 0.015; this.activeSources = 0; this.audioStartedAt = 0;
        this.phase = 'speaking'; this.status = tr('正在说话…');
        if (options.stage) this.stage = Object.assign({}, options.stage, { at: Date.now() });
        const entry = options.entry || null;
        if (entry) { if (!entry.text && options.text) entry.text = String(options.text); entry.visibleChars = 0; }
        this.reveal = entry ? { entryId: entry.id, text: entry.text || '', cues: [], searchFrom: 0 } : null;
        this.emit();
        try {
          const raw = (segments || []).map(item => String(item || '').trim()).filter(Boolean);
          const fullText = String(options.text || (entry && entry.text) || raw.join('')).trim();
          if (!fullText) { this.stopReplyWaiting(); if (entry) this.finishReveal(); else this.emit(); return; }
          // Synthesize the complete reply as one uninterrupted buffer, then play it.
          const response = await api('call.speak', { callId: callId || this.call.id, text: fullText });
          if (gen !== this.playbackGen || this.ended || this.destroyed || !this.call) return;
          const info = this.enqueuePcm(ctx, response.audioBase64, response.sampleRate || 24000);
          this.stopReplyWaiting(); this.emit();
          const reveal = this.reveal;
          if (reveal) { reveal.cues.push({ start: 0, end: reveal.text.length, startAt: info.startAt, duration: Math.max(0.08, info.duration) }); reveal.searchFrom = reveal.text.length; this.ensureRevealTimer(); }
          const promises = this.playbackPromises.slice();
          if (promises.length > 0) {
            // Some mobile browsers suspend the AudioContext or drop onended after long speech or an interruption.
            // Never leave the turn stuck in "speaking": wait for onended, but force-stop shortly after the audio's
            // natural duration so the next listening turn can begin.
            let timer = 0;
            const expectedMs = Math.max(500, Math.round((Number(info.duration) || 0) * 1000) + 1200);
            const timeout = new Promise(resolve => { timer = setTimeout(() => resolve('timeout'), expectedMs); });
            const outcome = await Promise.race([Promise.all(promises).then(() => 'ended'), timeout]);
            clearTimeout(timer);
            if (outcome === 'timeout' && gen === this.playbackGen) { try { this.stopPlayback(); } catch {} }
            if (gen === this.playbackGen || outcome === 'timeout') this.finishReveal();
          } else if (gen === this.playbackGen) this.finishReveal();
        } catch (error) {
          if (!this.destroyed && gen === this.playbackGen) { this.stopReplyWaiting(); this.error = error && error.message || String(error); this.finishReveal(); this.emit(); }
        }
      }
      enqueuePcm(ctx, audioBase64, sampleRate) {
        const binary = atob(audioBase64); const bytes = new Uint8Array(binary.length); for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return this.enqueuePcmInt16(ctx, pcmBytesToInt16(bytes), sampleRate || 24000);
      }
      enqueuePcmInt16(ctx, samples, sampleRate) {
        const frames = samples ? samples.length : 0;
        if (!frames) return { startAt: Math.max(ctx.currentTime + 0.01, this.nextPlayAt || 0), duration: 0 };
        const buffer = ctx.createBuffer(1, frames, sampleRate || 24000); const channel = buffer.getChannelData(0);
        for (let i = 0; i < frames; i++) channel[i] = samples[i] / 32768;
        return this.enqueueAudioBuffer(ctx, buffer);
      }
      enqueueAudioBuffer(ctx, buffer) {
        const startAt0 = Math.max(ctx.currentTime + 0.01, this.nextPlayAt || 0);
        if (!buffer || !buffer.length) return { startAt: startAt0, duration: 0 };
        const source = ctx.createBufferSource(); source.buffer = buffer;
        try { if (this.playAnalyser) source.connect(this.playAnalyser); else source.connect(ctx.destination); } catch { try { source.connect(ctx.destination); } catch {} }
        const startAt = Math.max(ctx.currentTime + 0.01, this.nextPlayAt || 0); source.start(startAt); this.nextPlayAt = startAt + buffer.duration; if (!this.audioStartedAt) this.audioStartedAt = performance.now() + Math.max(0, (startAt - ctx.currentTime) * 1000);
        const gen = this.playbackGen; source.__wvcGen = gen; this.activeSources++;
        let settled = false;
        const promise = new Promise(resolve => { source.onended = () => { if (!settled) { settled = true; if (source.__wvcGen === this.playbackGen && this.activeSources > 0) this.activeSources--; } resolve(); }; });
        this.playbackSources.push(source); this.playbackPromises.push(promise);
        return { startAt, duration: buffer.duration };
      }
      togglePreferredMode() {
        if (this.lanFallback) { this.error = tr('当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。'); this.emit(); return; }
        const next = this.preferredMode === 'auto' ? 'tap' : 'auto'; this.preferredMode = next; this.stopMicWork(); this.error = ''; if (this.call && !this.ended && !this.processing) this.afterTurnReady(); this.emit();
        api('settings.save', { callMode: next }).catch(() => {});
      }
      toggleMute() { this.muted = !this.muted; this.error = ''; if (this.muted) { this.stopMicWork(); if (this.call && !this.ended) { this.phase = 'idle'; this.status = tr('已静音'); } this.emit(); } else if (this.call && !this.ended && !this.processing) { this.afterTurnReady(); } }
      startMemoryPoll() {
        clearInterval(this.memoryTimer);
        this.memoryTimer = setInterval(async () => {
          if (this.destroyed || this.ended || !this.call) return;
          try {
            const state = await api('state', {});
            if (this.destroyed || this.ended || !this.call) return;
            if (!state.activeCall || state.activeCall.id !== this.call.id) { this.markEndedFromHost(state); return; }
            const update = state.activeCall.lastMemoryUpdate;
            if (update && update.id && update.id !== this.lastMemorySeen) {
              this.lastMemorySeen = update.id;
              if (update.added && update.added.length > 0) { this.memoryNotice = { id: update.id, added: update.added, at: update.at }; this.emit(); clearTimeout(this.noticeTimer); this.noticeTimer = setTimeout(() => { if (this.memoryNotice && this.memoryNotice.id === update.id) { this.memoryNotice = null; this.emit(); } }, 7000); }
            }
          } catch {}
        }, 1100);
      }
      markEndedFromHost(state) {
        if (this.ended) return;
        this.ended = true; this.processing = false; this.stopReplyWaiting(); this.clearSilenceTimers(); this.stopMicWork(); this.stopPlayback(); clearInterval(this.memoryTimer); this.memoryTimer = null; this.phase = 'ended'; this.status = tr('通话已结束');
        try { const recent = state && state.recentCalls && state.recentCalls.find(item => item.id === this.call.id); if (recent && this.call) this.call = Object.assign({}, this.call, { status: 'ended', endedAt: recent.endedAt, durationMs: recent.durationMs }); } catch {}
        this.emit();
      }
      isMidReplyActive() {
        if (this.phase !== 'speaking') return false;
        if (this.processing) return true;
        if (this.activeSources > 0) return true;
        if (this.playCtx && (this.nextPlayAt || 0) > this.playCtx.currentTime + 0.02) return true;
        return false;
      }
      async end() {
        if (this.ended || !this.call || this.phase === 'ending') return;
        const callId = this.call.id; const midReply = this.isMidReplyActive();
        this.ended = true; this.phase = 'ending'; this.status = tr('正在挂断…'); this.stopReplyWaiting(); this.clearSilenceTimers(); this.stopMicWork(); this.stopPlayback(); clearInterval(this.memoryTimer); this.memoryTimer = null; this.processing = false; this.emit();
        try {
          const result = await api('call.end', { callId, midReply });
          const endedAt = result.call && result.call.endedAt || Date.now();
          const durationMs = result.call && result.call.durationMs != null ? result.call.durationMs : Math.max(0, endedAt - this.call.startedAt);
          this.call = Object.assign({}, this.call, { status: 'ended', endedAt, durationMs }); this.phase = 'ended'; this.status = tr('已挂断');
        } catch (error) { this.phase = 'ended'; this.status = tr('已挂断'); this.error = error && error.message || String(error); }
        this.emit();
      }
      readMouthOpen(dt) {
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const elapsed = dt && dt > 0 ? Math.min(0.12, dt) : Math.min(0.12, Math.max(0.001, (now - (this.lastMouthAt || now)) / 1000 || 0.016)); this.lastMouthAt = now;
        let target = 0;
        const ctx = this.playCtx; const analyser = this.playAnalyser;
        if (this.phase === 'speaking' && this.activeSources > 0 && ctx && ctx.state === 'running' && analyser && typeof analyser.getFloatTimeDomainData === 'function') {
          try {
            const size = Number(analyser.fftSize) || 512; if (!this.mouthSamples || this.mouthSamples.length !== size) this.mouthSamples = new Float32Array(size);
            analyser.getFloatTimeDomainData(this.mouthSamples);
            let sum = 0; for (let i = 0; i < this.mouthSamples.length; i++) sum += this.mouthSamples[i] * this.mouthSamples[i]; const rms = Math.sqrt(sum / this.mouthSamples.length);
            this.mouthPeak = Math.max(0.06, rms, this.mouthPeak * Math.pow(0.5, elapsed / 6));
            const normalized = Math.max(0, Math.min(1, (rms - 0.006) / Math.max(0.06, this.mouthPeak * 0.8)));
            target = Math.pow(normalized, 0.65);
          } catch { target = 0; }
        } else { this.mouthPeak = 0.08; }
        const tau = target > this.mouthEnv ? 0.045 : 0.11; const alpha = 1 - Math.exp(-elapsed / tau);
        this.mouthEnv += (target - this.mouthEnv) * alpha;
        if (target === 0 && this.mouthEnv < 0.004) this.mouthEnv = 0;
        return Math.max(0, Math.min(1, this.mouthEnv));
      }
      destroy() {
        this.destroyed = true; this.startCancelled = true; this.stopReplyWaiting(); try { if (this.startController) this.startController.abort(); } catch {}
        clearInterval(this.memoryTimer); this.memoryTimer = null; clearTimeout(this.noticeTimer); this.noticeTimer = null;
        this.clearSilenceTimers(); this.stopMicWork(); this.stopPlayback(); this.stopReveal(true);
        try { if (this.micStream) this.micStream.getTracks().forEach(track => track.stop()); } catch {}
        try { if (this.micCtx && this.micCtx.state !== 'closed') this.micCtx.close(); } catch {}
        try { if (this.playCtx && this.playCtx.state !== 'closed') this.playCtx.close(); } catch {}
        try { if (this.pcmTap) { this.pcmTap.onaudioprocess = null; this.pcmTap.disconnect(); } } catch {} try { if (this.pcmSink) this.pcmSink.disconnect(); } catch {} this.pcmTap = null; this.pcmSink = null; this.pcmChunks = []; this.pcmFrames = 0; this.micStream = null; this.micCtx = null; this.micAnalyser = null; this.micSource = null; this.playCtx = null; this.playAnalyser = null;
      }
    }

    const CSS = [
      "/* Shared surfaces follow DSH theme tokens; the telephone scene and generated card are artwork with their own palette. */",
      ".wvc-header-btn{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;flex:0 0 auto}",
      ".wvc-header-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}",
      ".wvc-header-btn svg{width:15px;height:15px;flex:0 0 auto}",
      ".wvc-side-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap}",
      ".wvc-side-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}",
      ".wvc-side-btn--wide{width:100%;justify-content:flex-start;padding:0 10px}",
      ".wvc-side-btn svg{width:17px;height:17px;flex:0 0 auto}",
      "@media(max-width:1023px){.wvc-header-btn{padding:0 11px;height:44px;min-width:44px}.wvc-side-btn{height:44px;min-width:44px}.wvc-header-label{display:none}}",
      ".wvc-settings{max-width:980px;margin:0 auto;padding:26px 28px 80px;color:var(--dsw-alias-label-primary);font-family:inherit;box-sizing:border-box}",
      ".wvc-settings *{box-sizing:border-box}",
      ".wvc-kicker{font-size:11px;font-weight:700;letter-spacing:.16em;color:var(--dsw-alias-label-tertiary);text-transform:uppercase}",
      ".wvc-title-block{display:flex;flex-direction:column;align-items:flex-start;min-width:0}",
      ".wvc-title-row{display:flex;align-items:flex-end;gap:9px;flex-wrap:wrap;min-width:0}",
      ".wvc-title-version{display:flex;align-items:center;gap:8px;padding-bottom:6px}",
      ".wvc-title{margin:7px 0 1px;font-size:28px;line-height:1.2;font-weight:700;letter-spacing:-.025em}",
      ".wvc-lede{margin:0;max-width:720px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.7}",
      ".wvc-tabs{display:flex;gap:24px;margin:22px 0 20px;border-bottom:1px solid var(--dsw-alias-border-l2);overflow-x:auto;scrollbar-width:none}",
      ".wvc-tabs::-webkit-scrollbar{display:none}",
      ".wvc-tab{appearance:none;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:14px;font-weight:600;padding:12px 4px 13px;cursor:pointer;white-space:nowrap;margin-bottom:-1px}",
      ".wvc-tab:hover{color:var(--dsw-alias-label-primary)}",
      ".wvc-tab--active{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-label-primary)}",
      ".wvc-toolbar{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}",
      ".wvc-toolbar-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wvc-section{border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-layer-1);padding:20px;margin-bottom:16px}",
      ".wvc-section-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:14px}",
      ".wvc-section-title{margin:0;font-size:15px;line-height:1.4;font-weight:700}",
      ".wvc-muted{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.65}",
      ".wvc-hint{margin:6px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.65}",
      ".wvc-status-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}",
      ".wvc-badge{display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:2px 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;font-size:11px;line-height:1.4;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base);white-space:nowrap}",
      ".wvc-badge__dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary)}",
      ".wvc-badge--bad .wvc-badge__dot{background:var(--dsw-alias-state-error-primary)}",
      ".wvc-badge--action{appearance:none;font:inherit;font-size:11px;font-weight:500;cursor:pointer;color:var(--dsw-alias-label-primary);transition:background .16s ease,border-color .16s ease}",
      ".wvc-badge--action:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3)}",
      ".wvc-badge--quiet{font-weight:400;color:var(--dsw-alias-label-secondary)}",
  ".wvc-badge--icon{padding:2px 7px;line-height:1.2}",
      ".wvc-badge--busy .wvc-badge__dot{background:var(--dsw-alias-state-business-primary);animation:wvc-blink 1.1s ease-in-out infinite}",
      "@keyframes wvc-blink{0%,100%{opacity:1}50%{opacity:.35}}",
      ".wvc-refresh-time{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}",
      ".wvc-grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px 18px}",
      ".wvc-field{display:flex;flex-direction:column;gap:7px;min-width:0}",
      ".wvc-label{font-size:12px;font-weight:650;color:var(--dsw-alias-label-primary)}",
      ".wvc-input,.wvc-select,.wvc-textarea{width:100%;font:inherit;font-size:14px;line-height:1.55;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:10px 12px;outline:none;min-width:0}",
      ".wvc-input:focus,.wvc-select:focus,.wvc-textarea:focus{border-color:var(--dsw-alias-border-selected);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-border-selected) 20%,transparent)}",
      ".wvc-textarea{min-height:112px;resize:vertical}",
      ".wvc-textarea--memory{min-height:310px;font-family:ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace;font-size:13px;line-height:1.65}",
      ".wvc-textarea--persona{min-height:340px}",
      ".wvc-row{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:13px 0;border-bottom:1px solid var(--dsw-alias-border-l2)}",
      ".wvc-row:last-child{border-bottom:0;padding-bottom:0}",
      ".wvc-row:first-child{padding-top:0}",
      ".wvc-row-copy{min-width:0;flex:1}",
      ".wvc-row-title{font-size:13px;font-weight:650;line-height:1.5}",
      ".wvc-row-desc{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);margin-top:3px}",
      ".wvc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:650;cursor:pointer;text-decoration:none;white-space:nowrap}",
      ".wvc-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}",
      ".wvc-btn--primary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);border-color:transparent}",
      ".wvc-btn--primary:hover{background:var(--dsw-alias-button-primary-hover)}",
      ".wvc-btn--ghost{background:transparent}",
      ".wvc-btn--danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent)}",
      ".wvc-btn--danger:hover{background:var(--dsw-alias-interactive-bg-hover-danger)}",
      ".wvc-btn--small{min-height:32px;padding:0 11px;font-size:12px;border-radius:8px}",
      ".wvc-btn:disabled{opacity:.42;cursor:not-allowed}",
      ".wvc-btn svg{display:block;flex:0 0 auto}",
      ".wvc-switch{position:relative;flex:0 0 auto;width:40px;height:24px;border-radius:999px;border:0;padding:0;background:var(--dsw-alias-border-l3);cursor:pointer;transition:background .16s ease}",
      ".wvc-switch::after{content:\"\";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:var(--dsw-alias-bg-base);box-shadow:0 1px 3px rgba(0,0,0,.22);transition:transform .16s ease}",
      ".wvc-switch[aria-checked=\"true\"]{background:var(--dsw-alias-state-business-primary)}",
      ".wvc-switch[aria-checked=\"true\"]::after{transform:translateX(16px)}",
      ".wvc-switch:disabled{opacity:.45;cursor:not-allowed}",
      ".wvc-toast{padding:10px 13px;border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.5;margin-bottom:14px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 28%,transparent)}",
      ".wvc-banner-error{padding:11px 13px;border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.6;margin-bottom:14px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 25%,transparent)}",
      ".wvc-inline-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px}",
      ".wvc-save-reminder{margin:0 0 14px;padding:10px 13px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,transparent);border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary);font-size:13px;font-weight:700;line-height:1.6}",
      ".wvc-modal-backdrop{position:fixed;inset:0;z-index:1800;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.48);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}",
      ".wvc-modal{width:min(540px,100%);max-height:min(80vh,640px);display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden;font-family:inherit;color:var(--dsw-alias-label-primary)}",
      ".wvc-modal-head{padding:18px 20px 10px}",
      ".wvc-modal-title{margin:0;font-size:16px;line-height:1.4;font-weight:700}",
      ".wvc-modal-hint{margin:6px 0 0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}",
      ".wvc-modal-body{min-height:0;overflow:auto;padding:4px 20px 12px;display:flex;flex-direction:column;gap:8px}",
      ".wvc-workspace-item{display:flex;flex-direction:column;gap:3px;width:100%;text-align:left;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer}",
      ".wvc-workspace-item:hover,.wvc-workspace-item:focus-visible{border-color:var(--dsw-alias-border-selected);background:var(--dsw-alias-interactive-bg-hover);outline:none}",
      ".wvc-workspace-name{font-size:13px;font-weight:650;line-height:1.5}",
      ".wvc-workspace-path{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);word-break:break-all}",
      ".wvc-modal-confirm{padding:6px 0;font-size:13px;line-height:1.8}",
      ".wvc-phone-url{display:block;padding:11px 12px;border-radius:11px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary);font-size:13px;line-height:1.5;word-break:break-all;text-decoration:none;font-family:ui-monospace,SFMono-Regular,Consolas,monospace}\n      .wvc-phone-url:hover{text-decoration:underline}",
      ".wvc-modal-foot{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding:12px 20px 18px;border-top:1px solid var(--dsw-alias-border-l2)}",
      ".wvc-modal-error{margin:4px 0 0;padding:9px 11px;border-radius:9px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 25%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));font-size:12px;line-height:1.6}",
      ".wvc-empty-state{padding:26px 16px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.7}",
      ".wvc-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:18px;margin-top:8px}",
      ".wvc-card-tile{min-width:0;display:flex;flex-direction:column;gap:9px}",
      ".wvc-card-tile img{width:100%;height:auto;display:block;border-radius:11px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);box-shadow:0 8px 24px rgba(0,0,0,.08)}",
      ".wvc-card-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".wvc-card-info{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);word-break:break-word}",
      ".wvc-cards-view{position:relative}",
      ".wvc-cards-track{position:relative;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;border-radius:18px;touch-action:pan-x pan-y}",
      ".wvc-cards-track::-webkit-scrollbar{display:none}",
      ".wvc-card-slide{flex:0 0 100%;min-width:0;scroll-snap-align:center;scroll-snap-stop:always;display:flex;flex-direction:column;align-items:center;gap:9px;padding:4px 0 6px}",
      ".wvc-card-frame{width:min(360px,84vw)}",
      ".wvc-card-frame img{width:100%;height:auto;display:block;border-radius:16px;border:1px solid var(--dsw-alias-border-l2);box-shadow:0 14px 40px rgba(0,0,0,.14);background:var(--dsw-alias-bg-base)}",
      ".wvc-card-caption{width:min(360px,84vw);display:flex;flex-direction:column;gap:8px;padding:0 2px}",
      ".wvc-card-date-row{display:flex;align-items:baseline;justify-content:space-between;gap:10px}",
      ".wvc-card-date{font-size:15px;font-weight:650;letter-spacing:.02em;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}",
      ".wvc-card-meta{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.5}",
      ".wvc-card-nav{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:8px}",
      ".wvc-card-counter{font-size:12px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;min-width:76px;text-align:center}",
      ".wvc-card-nav-btn{width:36px;height:36px;border-radius:50%;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:18px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}",
      ".wvc-card-nav-btn:disabled{opacity:.32;cursor:default}",
      ".wvc-card-hint{text-align:center;margin-top:8px;font-size:11px;color:var(--dsw-alias-label-secondary)}",
      ".wvc-btn--danger{border-color:#dc2626;background:#dc2626;color:#fff}",
      ".wvc-style-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:12px}",
      ".wvc-style-option{min-width:0;display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:14px;border:1.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);cursor:pointer;text-align:left;color:inherit;font:inherit;transition:border-color .16s ease,transform .16s ease,box-shadow .16s ease}",
      ".wvc-style-option:hover{transform:translateY(-1px)}",
      ".wvc-style-option--active{border-color:#2563eb;box-shadow:0 0 0 2px rgba(37,99,235,.22)}",
      ".wvc-style-option img{width:100%;height:auto;display:block;border-radius:9px;border:1px solid var(--dsw-alias-border-l2);background:#111}",
      ".wvc-style-name{display:flex;flex-direction:column;gap:2px;font-size:13px;font-weight:650;color:var(--dsw-alias-label-primary)}",
      ".wvc-style-name small{font-size:11px;font-weight:500;letter-spacing:.02em;color:var(--dsw-alias-label-secondary)}",
      ".wvc-style-desc{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary)}",
      ".wvc-style-selected{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;color:var(--dsw-alias-label-secondary)}",
      ".wvc-style-selected strong{color:var(--dsw-alias-label-primary)}",
      ".wvc-nav-label{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%}",
      ".wvc-nav-version{font-size:10px;line-height:1.2;font-weight:600;letter-spacing:.02em;opacity:.62;color:var(--dsw-alias-label-secondary)}",
      ".wvc-nav-update{display:inline-flex;align-items:center;padding:1px 6px;border-radius:999px;background:#16a34a;color:#fff;font-size:10px;line-height:1.5;font-weight:700;cursor:pointer;white-space:nowrap}",
      ".wvc-version-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base)}",
      ".wvc-version-main{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--dsw-alias-label-secondary)}",
      ".wvc-version-main strong{font-size:13px;color:var(--dsw-alias-label-primary)}",
      ".wvc-update-pill{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#16a34a;color:#fff}",
      ".wvc-about-section{display:flex;flex-direction:column;gap:12px}",
      ".wvc-about-heading{font-size:15px;font-weight:700;color:var(--dsw-alias-label-primary);margin:0}",
      ".wvc-about-links{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".wvc-about-thanks{margin:2px 0 0;font-size:12px;font-style:italic;color:var(--dsw-alias-label-secondary);white-space:pre-wrap}",
      ".wvc-about-credit{font-size:12px;line-height:1.7;color:var(--dsw-alias-label-secondary);margin:0;white-space:pre-wrap}",
      ".wvc-recent-list{display:flex;flex-direction:column;gap:0}",
      ".wvc-recent-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--dsw-alias-border-l2);font-size:12px;line-height:1.5}",
      ".wvc-recent-row:last-child{border-bottom:0}",
      ".wvc-recent-primary{color:var(--dsw-alias-label-primary);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wvc-recent-meta{color:var(--dsw-alias-label-secondary);text-align:right;white-space:nowrap}",
      ".wvc-deploy{margin:16px 0 0;padding:16px 18px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1)}",
      ".wvc-deploy-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px}",
      ".wvc-deploy-title{font-size:13px;font-weight:700;line-height:1.5}",
      ".wvc-deploy-status{margin-top:3px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}",
      ".wvc-deploy-bytes{margin-top:2px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;word-break:break-word}",
      ".wvc-progress{position:relative;height:8px;border-radius:999px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-border-l2) 65%,transparent)}",
      ".wvc-progress-fill{height:100%;min-width:24px;border-radius:inherit;background:linear-gradient(90deg,var(--dsw-alias-state-business-primary),color-mix(in srgb,var(--dsw-alias-state-business-primary) 45%,#8bd4ff),var(--dsw-alias-state-business-primary));background-size:200% 100%;animation:wvc-shimmer 1.6s linear infinite;transition:width .32s ease}",
      ".wvc-progress--indeterminate .wvc-progress-fill{width:38%;min-width:38%;animation:wvc-indeterminate 1.35s ease-in-out infinite,wvc-shimmer 1.6s linear infinite}",
      ".wvc-progress--error .wvc-progress-fill{background:linear-gradient(90deg,var(--dsw-alias-state-error-primary),color-mix(in srgb,var(--dsw-alias-state-error-primary) 55%,#ffb199),var(--dsw-alias-state-error-primary));background-size:200% 100%;animation:wvc-shimmer 1.6s linear infinite}",
      "@keyframes wvc-shimmer{to{background-position:-200% 0}}",
      "@keyframes wvc-indeterminate{0%{transform:translateX(-110%)}100%{transform:translateX(290%)}}",
      ".wvc-steps{list-style:none;margin:13px 0 0;padding:0;display:flex;flex-direction:column;gap:7px}",
      ".wvc-step{display:flex;align-items:center;gap:8px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary)}",
      ".wvc-step-marker{display:inline-grid;place-items:center;width:16px;height:16px;flex:0 0 auto;border-radius:50%;border:1px solid var(--dsw-alias-border-l2);font-size:10px;font-weight:700;line-height:1;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base)}",
      ".wvc-step-name{flex:1;min-width:0}",
      ".wvc-step-state{font-size:11px;white-space:nowrap}",
      ".wvc-step--complete .wvc-step-marker{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%,var(--dsw-alias-bg-base));border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}",
      ".wvc-step--running .wvc-step-marker{border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-state-business-primary);animation:wvc-blink 1.1s ease-in-out infinite}",
      ".wvc-step--running .wvc-step-name{color:var(--dsw-alias-label-primary);font-weight:600}",
      ".wvc-step--failed .wvc-step-marker{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}",
      ".wvc-step--failed .wvc-step-state{color:var(--dsw-alias-state-error-primary)}",
      ".wvc-step--cancelled .wvc-step-marker{opacity:.6}",
      ".wvc-deploy-error{margin-top:12px;padding:10px 12px;border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 25%,transparent);color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.65}",
      ".wvc-deploy-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}",
      ".wvc-cloud-notice{margin:14px 0 0;padding:13px 15px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;gap:8px}",
      ".wvc-cloud-title{font-size:13px;font-weight:700;line-height:1.5}",
      ".wvc-cloud-text{margin:0;font-size:12px;line-height:1.65;color:var(--dsw-alias-label-secondary)}",
      ".wvc-cloud-actions{display:flex;gap:8px;flex-wrap:wrap}",
      ".wvc-loading{display:flex;align-items:center;gap:10px;padding:30px 0;color:var(--dsw-alias-label-secondary);font-size:13px}",
      ".wvc-retry{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:26px 0}",
      "@media(max-width:720px){.wvc-settings{padding:18px 14px 70px}.wvc-title{font-size:24px}.wvc-grid2{grid-template-columns:1fr}.wvc-section{padding:16px;border-radius:14px}.wvc-row{align-items:flex-start}.wvc-tabs{gap:20px}.wvc-btn{min-height:44px}.wvc-gallery{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}}",
      "/* —— telephone scene artwork: deliberately independent from DSH theme tokens —— */",
      ".wvc-portal{position:fixed;inset:0;z-index:1500;display:flex;align-items:center;justify-content:center;padding:24px;background:#04060b;background-image:radial-gradient(1100px 520px at 50% 0%,rgba(59,130,246,.11),transparent 72%);font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;color:#f6f9ff;box-sizing:border-box}",
      ".wvc-portal *{box-sizing:border-box}",
      ".wvc-phone{position:relative;display:flex;flex-direction:column;width:min(420px,100%);height:min(820px,calc(100dvh - 32px));min-height:570px;border-radius:42px;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;background:radial-gradient(130% 75% at 50% 0%,#263d66 0%,#101a30 36%,#070b14 72%,#04060b 100%);box-shadow:0 40px 110px rgba(0,0,0,.62),0 0 0 1px rgba(255,255,255,.1),inset 0 1px 0 rgba(255,255,255,.14);isolation:isolate}",
      ".wvc-phone::before{content:\"\";position:absolute;z-index:0;left:50%;top:12%;width:360px;height:360px;transform:translateX(-50%);background:radial-gradient(circle,rgba(77,124,255,.36),rgba(29,154,207,.11) 45%,transparent 70%);pointer-events:none}",
      ".wvc-phone-top{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:calc(18px + env(safe-area-inset-top,0px)) 24px 0;flex:0 0 auto}",
      ".wvc-brand{font-size:10px;letter-spacing:.24em;font-weight:750;color:rgba(226,236,255,.58)}",
      ".wvc-close-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.07);color:rgba(235,243,255,.8);cursor:pointer}",
      ".wvc-close-btn:hover{background:rgba(255,255,255,.13)}",
      ".wvc-close-btn svg{width:16px;height:16px}",
      ".wvc-hero{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;text-align:center;padding:24px 24px 0;flex:0 0 auto}",
      ".wvc-avatar{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#5e86ff 0%,#2b68e6 48%,#1c9bc8 100%);box-shadow:0 15px 42px rgba(47,112,255,.42),inset 0 1px 1px rgba(255,255,255,.5)}",
      ".wvc-avatar svg{width:48px;height:48px;display:block}",
      ".wvc-name{margin-top:13px;font-size:23px;line-height:1.25;font-weight:650;letter-spacing:-.015em;color:#f8faff}",
      ".wvc-sub{margin-top:5px;max-width:326px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;line-height:1.5;color:rgba(218,230,251,.62)}",
      ".wvc-timer{font-variant-numeric:tabular-nums;margin-top:11px;font-size:39px;line-height:1.1;font-weight:280;letter-spacing:.015em;color:#f8faff}",
      ".wvc-phase{margin-top:7px;min-height:19px;font-size:13px;line-height:1.5;color:rgba(227,238,255,.76);max-width:340px}",
      ".wvc-wave{display:inline-flex;align-items:center;gap:3px;height:15px;margin-left:8px;vertical-align:-2px}",
      ".wvc-wave span{display:block;width:3px;height:6px;border-radius:2px;background:currentColor;animation:wvc-wave 1.1s ease-in-out infinite}",
      ".wvc-wave span:nth-child(2){animation-delay:.12s}",
      ".wvc-wave span:nth-child(3){animation-delay:.24s}",
      ".wvc-wave span:nth-child(4){animation-delay:.36s}",
      ".wvc-wave span:nth-child(5){animation-delay:.48s}",
      ".wvc-wave--quiet span{animation:none;height:3px;opacity:.35}",
      "@keyframes wvc-wave{0%,100%{height:5px;opacity:.48}50%{height:15px;opacity:1}}",
      ".wvc-memory-pill{margin-top:10px;max-width:330px;padding:6px 11px;border-radius:999px;background:rgba(94,205,255,.12);border:1px solid rgba(117,216,255,.2);color:#bfe9ff;font-size:11px;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;animation:wvc-in .24s ease}",
      ".wvc-bind-banner{margin:12px 24px 0;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.075);border:1px solid rgba(255,255,255,.07);font-size:12px;line-height:1.55;color:rgba(231,239,255,.82);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;position:relative;z-index:2}",
      ".wvc-bind-banner button{flex:0 0 auto;border:0;border-radius:999px;padding:6px 11px;background:#f1f5ff;color:#0c1322;font:inherit;font-size:11px;font-weight:700;cursor:pointer}",
      ".wvc-captions{position:relative;z-index:2;flex:1 1 auto;min-height:70px;overflow-y:auto;margin:14px 24px 6px;padding:4px 2px 2px;display:flex;flex-direction:column;gap:9px;scrollbar-width:none}",
      ".wvc-captions::-webkit-scrollbar{display:none}",
      ".wvc-empty{margin:auto 10px;text-align:center;font-size:12px;line-height:1.8;color:rgba(222,234,255,.55);white-space:pre-line}",
      ".wvc-bubble{max-width:87%;padding:9px 13px;border-radius:17px;font-size:14px;line-height:1.58;word-break:break-word;animation:wvc-in .22s ease}",
      ".wvc-bubble--user{align-self:flex-end;background:linear-gradient(135deg,#407cff,#2a61df);color:#fff;border-bottom-right-radius:5px}",
      ".wvc-bubble--assistant{align-self:flex-start;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.065);color:rgba(244,248,255,.96);border-bottom-left-radius:5px}",
      ".wvc-bubble-meta{display:block;margin-bottom:3px;font-size:9px;letter-spacing:.11em;opacity:.56;font-weight:600}",
      "@keyframes wvc-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}",
      ".wvc-error{position:relative;z-index:2;margin:0 24px 8px;padding:9px 12px;border-radius:12px;border:1px solid rgba(255,119,119,.24);background:rgba(255,73,73,.12);color:#ffc1bd;font-size:12px;line-height:1.55}",
      ".wvc-keyboard{position:relative;z-index:2;display:flex;align-items:center;gap:8px;margin:0 24px 6px;flex:0 0 auto}",
      ".wvc-keyboard input{flex:1;min-width:0;height:44px;padding:0 13px;border-radius:13px;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.09);color:#f6f9ff;font:inherit;font-size:16px;outline:none}",
      ".wvc-keyboard input::placeholder{color:rgba(221,233,255,.4)}",
      ".wvc-keyboard button{height:44px;padding:0 16px;border:0;border-radius:12px;background:#edf3ff;color:#0a1221;font:inherit;font-size:13px;font-weight:700;cursor:pointer}",
      ".wvc-keyboard button:disabled{opacity:.45;cursor:default}",
      ".wvc-controls{position:relative;z-index:2;flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:13px;padding:5px 22px calc(19px + env(safe-area-inset-bottom,0px))}",
      ".wvc-tool-row{display:flex;align-items:flex-start;justify-content:center;gap:18px;width:100%}",
      ".wvc-tool{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:67px;padding:0;border:0;background:transparent;color:#e9f0ff;font:inherit;font-size:10.5px;line-height:1.3;cursor:pointer}",
      ".wvc-tool-icon{display:grid;place-items:center;width:50px;height:50px;border-radius:50%;border:1px solid rgba(255,255,255,.085);background:rgba(255,255,255,.095);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .12s ease,background .16s ease}",
      ".wvc-tool:hover .wvc-tool-icon{background:rgba(255,255,255,.15)}",
      ".wvc-tool:active .wvc-tool-icon{transform:scale(.94)}",
      ".wvc-tool[aria-pressed=\"true\"] .wvc-tool-icon{background:#eef3ff;color:#0a1220;border-color:transparent}",
      ".wvc-tool:disabled{opacity:.38;cursor:default}",
      ".wvc-tool svg{width:22px;height:22px;display:block}",
      ".wvc-action{display:flex;flex-direction:column;align-items:center;gap:7px;min-height:96px;justify-content:center}",
      ".wvc-action-label{font-size:11px;line-height:1.4;color:rgba(223,235,255,.68)}",
      ".wvc-primary{display:grid;place-items:center;width:74px;height:74px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.11);color:#f4f8ff;cursor:pointer;box-shadow:0 10px 32px rgba(18,61,164,.28),inset 0 1px 0 rgba(255,255,255,.16);transition:transform .13s ease,background .16s ease}",
      ".wvc-primary:hover{background:rgba(255,255,255,.17)}",
      ".wvc-primary:active{transform:scale(.95)}",
      ".wvc-primary:disabled{opacity:.55;cursor:default}",
      ".wvc-primary svg{width:29px;height:29px;display:block}",
      "@keyframes wvc-pulse{0%{box-shadow:0 0 0 0 rgba(103,154,255,.32),0 10px 32px rgba(18,61,164,.28)}100%{box-shadow:0 0 0 23px rgba(103,154,255,0),0 10px 32px rgba(18,61,164,.28)}}",
      ".wvc-dial-btn{display:grid;place-items:center;width:76px;height:76px;border-radius:50%;border:0;background:#30d158;color:#fff;cursor:pointer;box-shadow:0 14px 36px rgba(40,201,89,.34),inset 0 1px 1px rgba(255,255,255,.38);transition:transform .13s ease,filter .16s ease}",
      ".wvc-dial-btn:hover{filter:brightness(1.06)}",
      ".wvc-dial-btn:active{transform:scale(.95)}",
      ".wvc-dial-btn:disabled{opacity:.42;cursor:not-allowed}",
      ".wvc-dial-btn svg{width:31px;height:31px;display:block}",
      ".wvc-hang-btn{display:grid;place-items:center;width:68px;height:68px;border-radius:50%;border:0;background:#ff453a;color:#fff;cursor:pointer;box-shadow:0 11px 28px rgba(236,55,48,.32),inset 0 1px 1px rgba(255,255,255,.28);transition:transform .13s ease,filter .16s ease}",
      ".wvc-hang-btn:hover{filter:brightness(1.05)}",
      ".wvc-hang-btn:active{transform:scale(.94)}",
      ".wvc-hang-btn:disabled{opacity:.5;cursor:default}",
      ".wvc-hang-btn svg{width:29px;height:29px;display:block}",
      ".wvc-spinner{width:25px;height:25px;border-radius:50%;border:2px solid rgba(255,255,255,.22);border-top-color:#eaf1ff;animation:wvc-spin .85s linear infinite}",
      "@keyframes wvc-spin{to{transform:rotate(360deg)}}",
      ".wvc-resume-card{display:flex;flex-direction:column;align-items:center;gap:10px;margin:22px 24px 0;padding:18px;border-radius:18px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.06);position:relative;z-index:2;text-align:center}",
      ".wvc-resume-card p{margin:0;font-size:12px;line-height:1.65;color:rgba(222,235,255,.7)}",
      ".wvc-resume-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}",
      ".wvc-ended-bar{display:flex;flex-direction:column;align-items:center;gap:9px}",
      ".wvc-ended-title{font-size:13px;color:rgba(231,239,255,.8)}",
      ".wvc-inline-btn{border:0;background:transparent;padding:0;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font:inherit}",
      "@media(max-width:620px){.wvc-portal{padding:0;backdrop-filter:none;-webkit-backdrop-filter:none;background:#04060b;align-items:stretch;justify-content:center;overflow:hidden}.wvc-phone{width:100%;max-width:100%;height:100%;max-height:none;min-height:0;margin:0 auto;border-radius:0;box-shadow:none}.wvc-hero{padding-top:20px}.wvc-avatar{width:78px;height:78px}.wvc-name{font-size:22px}.wvc-timer{font-size:38px}.wvc-captions{margin-left:18px;margin-right:18px}.wvc-controls{padding-left:18px;padding-right:18px}.wvc-bind-banner,.wvc-error,.wvc-keyboard{margin-left:18px;margin-right:18px}.wvc-tool-row{gap:8px}.wvc-tool{min-width:64px}}",
       "@media(max-width:1023px){.wvc-portal[data-wvc-portal][role=\"dialog\"][aria-modal=\"true\"]{width:auto!important;max-width:none!important;inset:0!important;margin:0!important}}",
       "@media(max-width:620px){.wvc-portal{padding:0;backdrop-filter:none;-webkit-backdrop-filter:none;background:#04060b;align-items:stretch;justify-content:center;overflow:hidden}.wvc-phone{width:100%;max-width:100%;height:100%;max-height:none;min-height:0;margin:0 auto;border-radius:0;box-shadow:none}.wvc-hero{padding-top:20px}.wvc-avatar{width:78px;height:78px}.wvc-name{font-size:22px}.wvc-timer{font-size:38px}.wvc-captions{margin-left:18px;margin-right:18px}.wvc-controls{padding-left:18px;padding-right:18px}.wvc-bind-banner,.wvc-error,.wvc-keyboard{margin-left:18px;margin-right:18px}.wvc-tool-row{gap:8px}.wvc-tool{min-width:64px}}",
      "@media(max-height:650px){.wvc-phone{height:100dvh;min-height:0}.wvc-hero{padding-top:12px}.wvc-avatar{width:62px;height:62px}.wvc-avatar svg{width:37px;height:37px}.wvc-name{margin-top:8px;font-size:19px}.wvc-timer{margin-top:5px;font-size:31px}.wvc-captions{margin-top:7px}.wvc-controls{gap:7px;padding-top:2px}.wvc-action{min-height:82px}}",
      ".wvc-switch::before{content:\"\";position:absolute;inset:-9px -2px}",
      ".wvc-btn--small{min-height:36px}",
      "@media(max-width:720px){.wvc-btn--small{min-height:40px}.wvc-style-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}}",
      "@media(prefers-reduced-motion:reduce){.wvc-wave span{animation:none;height:8px}.wvc-primary--listening{animation:none}.wvc-bubble{animation:none}.wvc-spinner{animation-duration:2.4s}.wvc-progress-fill,.wvc-progress--indeterminate .wvc-progress-fill,.wvc-progress--error .wvc-progress-fill,.wvc-badge--busy .wvc-badge__dot,.wvc-step--running .wvc-step-marker{animation:none}.wvc-progress--indeterminate .wvc-progress-fill{width:55%;min-width:55%}}",
      ".wvc-header-btn:focus-visible,.wvc-side-btn:focus-visible{outline:2px solid var(--dsw-alias-border-selected);outline-offset:2px}",
      ".wvc-settings button:focus-visible,.wvc-settings a:focus-visible,.wvc-settings input:focus-visible,.wvc-settings select:focus-visible,.wvc-settings textarea:focus-visible{outline:2px solid var(--dsw-alias-border-selected);outline-offset:2px}",
      ".wvc-phone button:focus-visible,.wvc-phone input:focus-visible,.wvc-phone select:focus-visible{outline:2px solid #a9c8ff;outline-offset:3px}",
      ".wvc-phone::-webkit-scrollbar{display:none}",
      "@media(max-width:620px){.wvc-close-btn{width:44px;height:44px}.wvc-keyboard input,.wvc-keyboard button{height:44px}}",
      "@media(max-width:720px){.wvc-refresh-time{white-space:normal}.wvc-deploy{padding:14px}.wvc-deploy-head{align-items:stretch}}",
      ".wvc-phone--call{overflow:hidden;background:#04060b}",
      ".wvc-phone--call::before{display:none}",
      ".wvc-close-btn--floating{position:absolute;top:calc(16px + env(safe-area-inset-top,0px));right:18px;z-index:6}",
      ".wvc-call-surface{position:relative;z-index:2;display:flex;flex-direction:column;flex:1 1 auto;min-height:0;padding:calc(14px + env(safe-area-inset-top,0px)) 20px calc(16px + env(safe-area-inset-bottom,0px));opacity:0;transform:translateY(10px);transition:opacity .55s ease, transform .55s cubic-bezier(.2,.75,.2,1);pointer-events:none;overflow:hidden}",
      ".wvc-call-surface--visible{opacity:1;transform:none;pointer-events:auto}",
      ".wvc-call-surface--leaving{opacity:0;transform:translateY(8px) scale(.985);pointer-events:none}",
      ".wvc-call-scrim{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(3,6,12,.58) 0%,rgba(3,6,12,.18) 12%,rgba(3,6,12,0) 26%,rgba(3,6,12,0) 46%,rgba(3,6,12,.6) 68%,rgba(3,6,12,.9) 100%)}",
      ".wvc-call-top{position:relative;z-index:3;flex:0 0 auto;display:flex;align-items:center;justify-content:center;height:26px;margin-bottom:2px}",
      ".wvc-call-top .wvc-timer{margin:0;font-size:25px;line-height:1;font-weight:300;letter-spacing:.06em;color:rgba(248,251,255,.92);text-shadow:0 2px 18px rgba(0,0,0,.6)}",
      ".wvc-call-spacer{flex:1 1 auto;min-height:0}",
      ".wvc-call-waiting{position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);width:min(100%,420px);aspect-ratio:800/260;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:10}",
      ".wvc-call-waiting-fade{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0}",
      ".wvc-call-waiting--visible .wvc-call-waiting-fade{animation:wvc-wait-in .5s cubic-bezier(.2,.75,.2,1) both}",
      ".wvc-call-waiting--leaving .wvc-call-waiting-fade{animation:wvc-wait-out .24s ease-in both}",
      "@keyframes wvc-wait-in{0%{opacity:0;transform:translateY(14px) scale(.96)}100%{opacity:1;transform:translateY(0) scale(1)}}",
      "@keyframes wvc-wait-out{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-6px) scale(.985)}}",
      ".wvc-call-waiting-glow{position:absolute;left:-14%;right:-14%;top:-22%;bottom:-22%;background:radial-gradient(62% 90% at 50% 50%,rgba(112,154,255,.32) 0%,rgba(73,109,215,.16) 42%,rgba(20,35,75,0) 74%);opacity:.65;animation:wvc-wait-glow 2.4s ease-in-out infinite alternate;pointer-events:none}",
      ".wvc-call-progress-canvas{position:relative;z-index:1;display:block;width:100%;height:100%;background:transparent}",
      "@keyframes wvc-wait-glow{0%{opacity:.3}100%{opacity:.8}}",
      ".wvc-stage{position:absolute;inset:0;z-index:0;min-height:0;border-radius:0;overflow:hidden;background:radial-gradient(120% 64% at 50% 16%,#2c4e8f 0%,#172744 38%,#080d17 74%,#04060b 100%)}",
      ".wvc-live2d-stage{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}",
      ".wvc-stage-fallback{position:absolute;left:50%;top:1.2%;width:54%;max-width:none;height:auto;transform:translateX(-50%);object-fit:contain;z-index:1;pointer-events:none;user-select:none;-webkit-user-drag:none;opacity:0;transition:opacity .65s ease;-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 56%,rgba(0,0,0,.55) 80%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0%,#000 56%,rgba(0,0,0,.55) 80%,transparent 100%)}",
      ".wvc-stage-fallback--ready{opacity:1}",
      ".wvc-stage-fallback--hidden{opacity:0}",
      ".wvc-live2d-host{position:absolute;inset:0;z-index:2;opacity:0;transition:opacity .7s ease}",
      ".wvc-live2d-host--live{opacity:1}",
      ".wvc-live2d-canvas{display:block;width:100%;height:100%}",
      ".wvc-stage-empty{position:absolute;inset:0;z-index:0;background:radial-gradient(46% 38% at 50% 46%,rgba(95,151,255,.28),transparent 72%)}",
      ".wvc-stage-loading{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);z-index:3;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:rgba(6,12,24,.4)}",
      ".wvc-stage-loading .wvc-spinner{width:16px;height:16px;border-width:1.5px}",
      ".wvc-stage-debug{position:absolute;left:50%;top:8%;transform:translateX(-50%);z-index:5;padding:5px 10px;border-radius:9px;background:rgba(0,0,0,.62);color:#fff;font-size:11px;line-height:1.4;white-space:nowrap;pointer-events:none}",
      ".wvc-call-captions-wrap{position:relative;z-index:4;flex:0 0 auto}",
      ".wvc-call-captions{position:relative;z-index:4;flex:0 0 auto;height:clamp(88px,21vh,156px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;margin:8px 2px 4px;padding:6px 2px;display:flex;flex-direction:column;gap:8px;scrollbar-width:none;-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 86%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0,#000 86%,transparent 100%)}",
      ".wvc-call-captions::-webkit-scrollbar{display:none}",
      ".wvc-call-bubble{max-width:88%;padding:8px 12px;border-radius:15px;font-size:13.5px;line-height:1.6;word-break:break-word;flex:0 0 auto;transform-origin:0 100%}",
      ".wvc-call-bubble--user{align-self:flex-end;background:linear-gradient(135deg,rgba(75,134,255,.97),rgba(39,93,214,.97));color:#fff;border-bottom-right-radius:5px;transform-origin:100% 100%}",
      ".wvc-call-bubble--assistant{align-self:flex-start;background:rgba(10,17,31,.76);border:1px solid rgba(255,255,255,.12);color:rgba(248,251,255,.97);border-bottom-left-radius:5px;text-shadow:0 1px 8px rgba(0,0,0,.35)}",
      ".wvc-call-bubble--enter{animation:wvc-call-pop-assistant .52s cubic-bezier(.16,1,.3,1) both;will-change:transform,opacity}",
      ".wvc-call-bubble--user.wvc-call-bubble--enter{animation:wvc-call-pop-user .5s cubic-bezier(.16,1,.3,1) both}",
      "@keyframes wvc-call-pop-user{0%{opacity:0;transform:translate3d(0,18px,0) scale(.86)}58%{opacity:1;transform:translate3d(0,-1.5px,0) scale(1.012)}80%{transform:translate3d(0,.5px,0) scale(.997)}100%{opacity:1;transform:none}}",
      "@keyframes wvc-call-pop-assistant{0%{opacity:0;transform:translate3d(-6px,12px,0) scale(.9)}58%{opacity:1;transform:translate3d(0,-1px,0) scale(1.01)}80%{transform:translate3d(0,.5px,0) scale(.998)}100%{opacity:1;transform:none}}",
      ".wvc-call-controls{position:relative;z-index:6;flex:0 0 auto;padding-top:2px}",
      ".wvc-controls-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:start;justify-items:center;gap:8px}",
      ".wvc-control-slot{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0}",
      ".wvc-control-slot .wvc-hang-btn,.wvc-control-slot .wvc-mode-btn{margin-top:12px}",
      ".wvc-control-label{font-size:11px;line-height:1.25;color:rgba(222,235,255,.58);white-space:nowrap}",
      ".wvc-mode-btn{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.075);color:#eaf2ff;cursor:pointer;transition:transform .13s ease,background .16s ease}",
      ".wvc-mode-btn:hover{background:rgba(255,255,255,.14)}",
      ".wvc-mode-btn:active{transform:scale(.95)}",
      ".wvc-mode-btn:disabled{opacity:.4;cursor:default}",
      ".wvc-mode-btn svg{width:21px;height:21px;display:block}",
      ".wvc-call-controls .wvc-primary{width:82px;height:82px;box-shadow:0 14px 36px rgba(18,61,164,.35),inset 0 1px 0 rgba(255,255,255,.18)}",
      ".wvc-call-controls .wvc-primary--ready{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.32);color:#ffffff;box-shadow:0 14px 36px rgba(18,61,164,.35),0 0 0 1px rgba(255,255,255,.12),inset 0 1px 0 rgba(255,255,255,.22)}",
      ".wvc-call-controls .wvc-primary--recording{background:linear-gradient(180deg,#ff6258,#df2f27);border-color:rgba(255,255,255,.32);color:#ffffff;box-shadow:0 0 0 0 rgba(255,69,58,.42),0 14px 36px rgba(236,55,48,.34);animation:wvc-record-pulse 1.35s ease-out infinite}",
      ".wvc-call-controls .wvc-primary--recording:hover{background:linear-gradient(180deg,#ff7067,#e93a32)}",
      ".wvc-call-controls .wvc-primary--listening{background:rgba(37,99,235,.5);border-color:rgba(147,197,253,.72);color:#eff7ff;box-shadow:0 0 0 0 rgba(96,165,250,.34),0 14px 36px rgba(29,78,216,.3);animation:wvc-listen-pulse 1.8s ease-out infinite}",
      ".wvc-call-controls .wvc-primary--busy,.wvc-call-controls .wvc-primary--speaking{background:rgba(255,255,255,.045);border-color:rgba(255,255,255,.08);color:rgba(222,235,255,.4);box-shadow:none;opacity:1}",
      ".wvc-call-controls .wvc-primary--busy:disabled,.wvc-call-controls .wvc-primary--speaking:disabled{opacity:1;cursor:default}",
      ".wvc-call-controls .wvc-primary .wvc-spinner{width:28px;height:28px;border-width:2.5px}",
      "@keyframes wvc-record-pulse{0%{box-shadow:0 0 0 0 rgba(255,69,58,.42),0 14px 36px rgba(236,55,48,.34)}100%{box-shadow:0 0 0 19px rgba(255,69,58,0),0 14px 36px rgba(236,55,48,.34)}}",
      "@keyframes wvc-listen-pulse{0%{box-shadow:0 0 0 0 rgba(96,165,250,.34),0 14px 36px rgba(29,78,216,.3)}100%{box-shadow:0 0 0 17px rgba(96,165,250,0),0 14px 36px rgba(29,78,216,.3)}}",
      ".wvc-control-label--recording{color:#ffb2ac;font-weight:650}",
      ".wvc-control-label--listening{color:#a9ccff;font-weight:600}",
      ".wvc-control-label--busy,.wvc-control-label--speaking{color:rgba(222,235,255,.42)}",
      ".wvc-call-controls .wvc-hang-btn{width:62px;height:62px}",
      ".wvc-call-controls .wvc-hang-btn svg{width:27px;height:27px}",
      ".wvc-error--inline{flex:0 0 auto;margin:0 2px 6px;padding:7px 10px;border-radius:10px;font-size:11px;line-height:1.5}",
      ".wvc-connecting-view{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:rgba(228,238,255,.8);font-size:13px;letter-spacing:.02em}",
      ".wvc-connecting-ring{position:relative;display:grid;place-items:center;width:68px;height:68px;border-radius:50%;border:1px solid rgba(167,201,255,.25)}",
      ".wvc-connecting-ring::after{content:\"\";position:absolute;inset:-11px;border-radius:50%;border:1px solid rgba(119,169,255,.22);animation:wvc-connect 1.9s ease-out infinite}",
      "@keyframes wvc-connect{0%{transform:scale(.84);opacity:.85}100%{transform:scale(1.36);opacity:0}}",
      ".wvc-fail{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:32px;text-align:center}",
      ".wvc-fail-title{font-size:17px;font-weight:650;color:#f6f9ff}",
      ".wvc-fail-text{font-size:13px;line-height:1.7;color:rgba(231,240,255,.7);max-width:300px;white-space:pre-line}",
      ".wvc-fail-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}",
      ".wvc-fail .wvc-btn{min-height:40px}",
      ".wvc-portal--leaving{background:rgba(1,4,10,0);transition:background .5s ease}",
      "@media(max-width:620px){.wvc-call-surface{padding-left:16px;padding-right:16px}.wvc-call-captions{height:clamp(86px,20vh,146px)}.wvc-call-controls .wvc-primary{width:84px;height:84px}}",
      "@media(max-height:650px){.wvc-call-top .wvc-timer{font-size:22px}.wvc-call-captions{height:84px;margin-top:4px;margin-bottom:2px}.wvc-control-slot .wvc-hang-btn,.wvc-control-slot .wvc-mode-btn{margin-top:8px}.wvc-call-controls .wvc-primary{width:74px;height:74px}}",
      "@media(prefers-reduced-motion:reduce){.wvc-call-bubble--enter,.wvc-call-bubble--user.wvc-call-bubble--enter{animation:none}.wvc-connecting-ring::after{animation:none}.wvc-call-surface{transition:none}.wvc-primary--recording,.wvc-primary--listening{animation:none}}"
    ].join('\n');

    function iconBase(size, children, stroke) {
      const props = { viewBox: '0 0 24 24', width: size || 22, height: size || 22, 'aria-hidden': true, focusable: false };
      if (stroke !== false) Object.assign(props, { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' });
      return h('svg', props, ...children);
    }
    function PhoneIcon(size) { return iconBase(size, [h('path', { key: 'p', d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.37 1.9.73 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.36 1.85.61 2.81.73A2 2 0 0 1 22 16.92z' })]); }
    function HangupIcon(size) { return iconBase(size, [h('path', { key: 'p', d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.37 1.9.73 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.36 1.85.61 2.81.73A2 2 0 0 1 22 16.92z', transform: 'rotate(135 12 12)' })]); }
    function MicIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z' }), h('path', { key: 'b', d: 'M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8' })]); }
    function StopIcon(size) { return iconBase(size, [h('rect', { key: 'r', x: 6.5, y: 6.5, width: 11, height: 11, rx: 2.4, fill: 'currentColor' })], false); }
    function WaveIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4' })]); }
    function CloseIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M6 6l12 12M18 6 6 18' })]); }
function Spinner() { return h('span', { className: 'wvc-spinner', 'aria-hidden': true }); }

    // The reference progress bar is traced frame by frame into transparent vector runs and baked
    // into two small atlases. Playback uses requestAnimationFrame (display refresh rate, up to
    // 180Hz) and cross-fades adjacent frames, so progress is continuous; while waiting at most one
    // old source frame (two fine frames) per tick is crossed. Once speech synthesis ends, the final
    // walk to the last frame runs at 4x that step cap so it completes quickly and cannot linger
    // into the next turn's progress bar.
    function WaitingProgress({ active, callId, onFinished }) {
      const canvasRef = useRef(null);
      const activeRef = useRef(active === true); activeRef.current = active === true;
      const onFinishedRef = useRef(onFinished); onFinishedRef.current = onFinished;
      useEffect(() => {
        prepareProgressAtlas();
        const canvas = canvasRef.current; if (!canvas || typeof canvas.getContext !== 'function') return undefined;
        const context = canvas.getContext('2d'); if (!context) return undefined;
        canvas.width = 400; canvas.height = 130;
        const clamp = (value, a, b) => Math.max(a, Math.min(b, value));
        let atlas = progressAtlasReady; let stopped = false; let reading = false; let pollTimer = 0; let fallbackFinishTimer = 0; let raf = 0; let last = 0;
        let displayFrame = 0; let velocity = 0; let finishStarted = false; let finishSpeed = 90; let done = false; let waitElapsed = 0;
        let counts = { llmChars: 0, ttsBytes: 0, ttsExpectedBytes: 0 };
        prepareProgressAtlas().then(result => { if (!stopped && result) atlas = result; });
        const readProgress = () => {
          if (stopped || reading || !callId) return;
          reading = true;
          api('call.progress', { callId }).then(value => { if (!stopped && value) counts = { llmChars: Math.max(0, Number(value.llmChars) || 0), ttsBytes: Math.max(0, Number(value.ttsBytes) || 0), ttsExpectedBytes: Math.max(0, Number(value.ttsExpectedBytes) || 0) }; }).catch(() => {}).finally(() => { reading = false; if (!stopped) pollTimer = setTimeout(readProgress, 120); });
        };
        const paintAtlas = frameValue => {
          if (!atlas) return;
          const maxIndex = atlas.total - 1; const value = clamp(frameValue, 0, maxIndex);
          const low = Math.floor(value); const high = Math.min(maxIndex, low + 1); const frac = value - low;
          context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, 400, 130); context.globalCompositeOperation = 'lighter';
          const draw = (index, alpha) => {
            if (alpha <= 0.001) return;
            const which = Math.floor(index / atlas.perAtlas); const local = index % atlas.perAtlas; const col = local % atlas.cols; const row = Math.floor(local / atlas.cols);
            context.globalAlpha = alpha;
            context.drawImage(atlas.atlases[which], col * atlas.cellW, row * atlas.cellH, atlas.cellW, atlas.cellH, 0, 0, atlas.cellW, atlas.cellH);
          };
          draw(low, 1 - frac); if (high !== low) draw(high, frac); context.globalAlpha = 1; context.globalCompositeOperation = 'source-over';
        };
        const paintFallback = progress => {
          context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, 400, 130); context.fillStyle = '#ffffff'; context.globalAlpha = 0.95;
          const erode = clamp((progress - 0.04) / 0.92, 0, 1); const front = 40 + erode * 320;
          if (front < 352) { context.strokeStyle = '#ffffff'; context.lineWidth = 8; context.lineCap = 'round'; context.beginPath(); context.moveTo(front + 4, 65); context.lineTo(356, 65); context.stroke(); }
          context.globalAlpha = 1;
        };
        const finish = () => {
          if (done) return; done = true; stopped = true; clearTimeout(pollTimer); clearTimeout(fallbackFinishTimer); if (raf) cancelAnimationFrame(raf);
          if (onFinishedRef.current) onFinishedRef.current();
        };
        const tick = (now) => {
          if (stopped) return;
          const dt = last ? Math.min(0.1, Math.max(0.001, (now - last) / 1000)) : 0.016; last = now;
          const activeNow = activeRef.current === true;
          if (activeNow) waitElapsed += dt;
          if (atlas) {
            clearTimeout(fallbackFinishTimer); fallbackFinishTimer = 0;
            const maxIndex = atlas.total - 1; let targetFrame; let desiredSpeed; let feedCreep = false;
            if (activeNow) {
              const live = Math.min(0.85, generationProgress(counts.llmChars, counts.ttsBytes, counts.ttsExpectedBytes));
              const liveFrame = clamp((live - 0.04) / 0.92, 0, 1) * maxIndex;
              // Even when generation stalls, let the bar keep creeping slowly toward the finish cap so waiting never looks frozen.
              const creepFrame = progressCreepRatio(waitElapsed) * maxIndex;
              targetFrame = Math.min(maxIndex, Math.max(liveFrame, creepFrame)); finishStarted = false;
              feedCreep = creepFrame >= liveFrame - 0.0001;
              const gap = Math.max(0, targetFrame - displayFrame);
              desiredSpeed = feedCreep ? progressCreepSpeed(waitElapsed) * maxIndex : (gap > 0.001 ? Math.min(360, gap * 14) : 0);
            } else {
              targetFrame = maxIndex;
              if (!finishStarted) { finishStarted = true; const remaining = Math.max(0, maxIndex - displayFrame); finishSpeed = remaining > 0 ? Math.min(1600, Math.max(720, remaining / 0.22)) : 720; }
              const gap = Math.max(0, targetFrame - displayFrame);
              desiredSpeed = gap > 0.001 ? finishSpeed : 0;
            }
            if (activeNow) {
              const tau = 0.10;
              if (feedCreep) velocity = desiredSpeed; else velocity += (desiredSpeed - velocity) * (1 - Math.exp(-dt / tau));
            } else {
              // Finish immediately at the elevated speed instead of easing up from the last live velocity.
              velocity = Math.max(velocity, desiredSpeed);
            }
            if (velocity < 0.02 && desiredSpeed === 0) velocity = 0;
            const gapNow = Math.max(0, targetFrame - displayFrame);
            // Two fine frames equal one old source frame; cap at 2 preserves the previous per-refresh speed on 60/120/180/240Hz screens.
            // When synthesis has ended, allow 4x that cap (8 fine frames per tick) to finish quickly.
            const maxStep = Math.min(progressStepCap(activeNow), Math.max(0, velocity * dt), gapNow);
            displayFrame = advanceProgressFrame(displayFrame, targetFrame, maxStep);
            if (targetFrame - displayFrame <= 0.0001) { displayFrame = targetFrame; if (!feedCreep) velocity = 0; }
            paintAtlas(displayFrame);
            if (!activeNow && displayFrame >= maxIndex - 0.0001) { finish(); return; }
          } else {
            const live = Math.min(0.85, generationProgress(counts.llmChars, counts.ttsBytes, counts.ttsExpectedBytes));
            const creep = progressCreepRatio(waitElapsed);
            const target = activeNow ? Math.max(live, creep) : 1;
            paintFallback(target);
            if (!activeNow) { if (!fallbackFinishTimer) fallbackFinishTimer = setTimeout(finish, 500); }
            else if (fallbackFinishTimer) { clearTimeout(fallbackFinishTimer); fallbackFinishTimer = 0; }
          }
          raf = requestAnimationFrame(tick);
        };
        pollTimer = setTimeout(readProgress, 120);
        raf = requestAnimationFrame(tick);
        return () => { stopped = true; clearTimeout(pollTimer); clearTimeout(fallbackFinishTimer); if (raf) cancelAnimationFrame(raf); };
      }, [callId]);
      return h('canvas', { ref: canvasRef, className: 'wvc-call-progress-canvas', width: 400, height: 130, role: 'img', 'aria-label': active ? tr('等待回应进度') : tr('回应进度收尾') });
    }

    function CallProgress({ active, callId }) {
      const [visible, setVisible] = useState(active === true);
      const [leaving, setLeaving] = useState(false);
      const [attempt, setAttempt] = useState(0);
      const hideTimer = useRef(0); const prevActive = useRef(active === true);
      useEffect(() => {
        if (active) {
          if (hideTimer.current) { clearTimeout(hideTimer.current); hideTimer.current = 0; }
          setLeaving(false); setVisible(true);
          if (!prevActive.current) setAttempt(value => value + 1);
        }
        prevActive.current = active === true;
      }, [active]);
      useEffect(() => () => { if (hideTimer.current) clearTimeout(hideTimer.current); }, []);
      if (!active && !visible) return null;
      function handleFinished() {
        setLeaving(true);
        if (hideTimer.current) clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => { hideTimer.current = 0; setVisible(false); setLeaving(false); }, 260);
      }
      const className = 'wvc-call-waiting' + (active ? ' wvc-call-waiting--visible' : (leaving ? ' wvc-call-waiting--leaving' : ' wvc-call-waiting--visible'));
      return h('div', { className, role: 'status', 'aria-label': tr('等待回应') },
        h('div', { className: 'wvc-call-waiting-fade' },
          h('div', { className: 'wvc-call-waiting-glow', 'aria-hidden': true }),
          h(WaitingProgress, { key: attempt, active: active === true, callId, onFinished: handleFinished })
        )
      );
    }

    const COMPOSER_CALL_CSS = [
      '.wvc-composer-call{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:0 0 auto}',
      '.wvc-composer-call:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.wvc-composer-call:focus-visible{outline:2px solid var(--dsw-alias-border-selected);outline-offset:2px}',
      '@media(max-width:1023px){.wvc-composer-call{width:40px;height:40px}}',
    ].join('\n');
    function createComposerCallAction(sessions) {
      return function ComposerCallAction(props) {
        useLocaleRevision();
        const sessionId = props && props.sessionId || '';
        const subscribe = useCallback(listener => sessions.list.subscribe(listener), [sessions]);
        const getSnapshot = useCallback(() => sessions.list.getSnapshot().byId[sessionId] || null, [sessions, sessionId]);
        const summary = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
        const preset = summary && summary.projectionValues && summary.projectionValues.agentPreset;
        const isWhale = Boolean(sessionId) && preset === 'whale-voice-call';
        useEffect(() => {
          if (!isWhale || typeof document === 'undefined' || !document.documentElement) return undefined;
          document.documentElement.dataset.wvcWhale = '1';
          return () => { try { if (document.documentElement && document.documentElement.dataset.wvcWhale === '1') delete document.documentElement.dataset.wvcWhale; } catch {} };
        }, [isWhale, sessionId]);
        if (!isWhale) return null;
        return h(React.Fragment, null,
          h('style', null, COMPOSER_CALL_CSS),
          h('button', { type: 'button', className: 'wvc-composer-call', style: { order: 1 }, title: tr('语音通话'), 'aria-label': tr('语音通话'), onClick: () => openCall(sessionId) }, PhoneIcon(18))
        );
      };
    }

    let live2dLoaderPromise = null;
    function loadLive2DScript(src, timeoutMs) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script'); let settled = false;
        const finish = (error) => { if (settled) return; settled = true; clearTimeout(timer); script.onload = null; script.onerror = null; if (error) { try { script.remove(); } catch {} reject(error); } else resolve(); };
        const timer = setTimeout(() => finish(new Error(tr('Live2D 组件加载超时'))), timeoutMs || 45000);
        script.async = true; script.src = src; script.onload = () => finish(); script.onerror = () => finish(new Error(tr('Live2D 组件加载失败')));
        (document.head || document.documentElement).appendChild(script);
      });
    }
    function loadLive2DScripts() {
      if (window.__wvcLive2DVendor && window.Live2DCubismCore) return Promise.resolve(window.__wvcLive2DVendor);
      if (live2dLoaderPromise) return live2dLoaderPromise;
      live2dLoaderPromise = (async () => {
        if (!window.Live2DCubismCore) await loadLive2DScript(assetUrl('live2d/core.js?v=1'));
        if (!window.__wvcLive2DVendor) await loadLive2DScript(assetUrl('live2d/vendor.js?v=2'));
        if (!window.Live2DCubismCore) throw new Error(tr('Live2D Core 未就绪'));
        if (!window.__wvcLive2DVendor) throw new Error(tr('Live2D 渲染组件未就绪'));
        return window.__wvcLive2DVendor;
      })().catch(error => { live2dLoaderPromise = null; throw error; });
      return live2dLoaderPromise;
    }
    async function fetchLive2DJson(url) {
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) throw new Error(tr('Live2D 资源返回 HTTP ') + response.status);
      return await response.json();
    }
    function withTimeout(promise, ms, label) {
      return new Promise((resolve, reject) => {
        let settled = false; const done = (fn, value) => { if (settled) return; settled = true; clearTimeout(timer); fn(value); };
        const timer = setTimeout(() => done(reject, new Error(label + tr('超时'))), ms);
        Promise.resolve(promise).then(value => done(resolve, value), error => done(reject, error));
      });
    }
    function rewriteLive2DModel(raw, cap) {
      const json = JSON.parse(JSON.stringify(raw || {}));
      const refs = json.FileReferences = json.FileReferences || {};
      const fileUrl = rel => assetUrl('live2d/file?path=' + encodeURIComponent(String(rel)));
      if (refs.Moc) refs.Moc = fileUrl(refs.Moc);
      if (refs.Physics) refs.Physics = fileUrl(refs.Physics);
      if (refs.DisplayInfo) refs.DisplayInfo = fileUrl(refs.DisplayInfo);
      if (refs.Pose) refs.Pose = fileUrl(refs.Pose);
      refs.Textures = (Array.isArray(refs.Textures) ? refs.Textures : []).map(rel => assetUrl('live2d/texture?cap=' + cap + '&file=' + encodeURIComponent(String(rel).split('/').pop())));
      if (Array.isArray(refs.Expressions)) for (const item of refs.Expressions) if (item && item.File) item.File = fileUrl(item.File);
      if (refs.Motions && typeof refs.Motions === 'object') for (const group of Object.values(refs.Motions)) if (Array.isArray(group)) for (const item of group) if (item && item.File) item.File = fileUrl(item.File);
      json.url = assetUrl('live2d/model3');
      return json;
    }
    function isMobileViewport() {
      try {
        if (window.matchMedia && window.matchMedia('(max-width: 767px), (pointer: coarse)').matches) return true;
        return /Android|iPhone|iPad|iPod|Mobile/i.test(String(navigator.userAgent || ''));
      } catch { return false; }
    }
    function canUseLive2D(cap) {
      if (typeof document === 'undefined' || typeof window === 'undefined') return false;
      try {
        const test = document.createElement('canvas'); const gl = test.getContext('webgl2');
        if (!gl) return false;
        const max = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0;
        try { const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch {}
        return max >= cap;
      } catch { return false; }
    }
    /** Smooth, deterministic organic drift in [-1, 1], continuous through its knots. */
    function smoothNoise(t, seed) { const x = t + seed; const i = Math.floor(x); const f = x - i; const hash = n => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; const u = f * f * f * (f * (f * 6 - 15) + 10); return hash(i) * (1 - u) + hash(i + 1) * u; }
    function smootherStep(p) { p = Math.max(0, Math.min(1, p)); return p * p * p * (p * (p * 6 - 15) + 10); }
    /** Semi-implicit spring-damper used for body follow-through and speech accents. */
    function springUpdate(position, velocity, target, stiffness, damping, dt) {
      const steps = Math.max(1, Math.ceil(dt / 0.02)); const h = dt / steps; let p = position, v = velocity;
      for (let i = 0; i < steps; i++) { v += ((target - p) * stiffness - v * damping) * h; p += v * h; }
      return [p, v];
    }
    const MOOD_RECIPES = {
      neutral: { idle: 'idle', energy: 0.5, smile: 0.14, eyeSmile: 0.10, blush: 0, fang: 0, tears: 0, sweat: 0, smug: 0, squeeze: 0, brow: 0.06 },
      shy: { idle: 'relax', energy: 0.35, smile: 0.20, eyeSmile: 0.16, blush: 0.62, fang: 0.10, tears: 0, sweat: 0, smug: 0, squeeze: 0, brow: 0.08 },
    };
    /** After user review only neutral and shy remain; shyness is recognized, everything else stays neutral. */
    function selectLive2DMood(replyText, userText, stage) {
      const user = String(userText || '').replace(/\s+/g, ''); const reply = String(replyText || '').replace(/\s+/g, ''); const emotion = stage && stage.emotion || 'neutral';
      if (emotion === 'shy') return 'shy';
      if (/喜欢你|爱你|想你|好看|漂亮|可爱|亲亲|抱抱|害羞|脸红|不好意思|羞死|别看我/.test(user + reply)) return 'shy';
      return 'neutral';
    }
    /** Idle/relax is chosen from the current mood and how long the user has been quiet, not by a fixed animation loop. */
    function chooseIdleMode(moodName, silentMs, userSpeaking) {
      if (userSpeaking) return 'idle';
      const recipe = MOOD_RECIPES[moodName] || MOOD_RECIPES.neutral;
      return recipe.idle === 'relax' || Number(silentMs) >= 10000 ? 'relax' : 'idle';
    }
    /**
     * The main conversation model may self-direct its avatar with the hidden stage comment.
     * Valid values from the model win; missing or invalid values fall back to the local mood logic.
     * The avatar no longer performs hand or body gestures: only natural idle posture and micro-motion remain.
     */
    function resolveReplyDirection(stage, replyText, userText) {
      const fromModel = Boolean(stage && stage.source === 'model');
      const modelFace = fromModel && typeof stage.face === 'string' && Object.prototype.hasOwnProperty.call(MOOD_RECIPES, stage.face) ? stage.face : '';
      const moodName = modelFace || selectLive2DMood(replyText, userText, stage);
      const idlePreference = fromModel && (stage.idle === 'idle' || stage.idle === 'relax') ? stage.idle : '';
      return { moodName, idlePreference, source: fromModel ? 'model' : 'infer' };
    }
    class Live2DDriver {
      constructor({ vendor, model, engine, stageAssets }) {
        this.vendor = vendor; this.model = model; this.engine = engine; this.stageAssets = stageAssets || {};
        this.im = model.internalModel; this.cm = this.im.coreModel;
        this.present = new Set();
        try { const count = this.cm.getParameterCount(); for (let i = 0; i < count; i++) { const id = this.cm.getParameterId(i); const name = id && typeof id.getString === 'function' ? id.getString().s : ''; if (name) this.present.add(name); } } catch {}
        const idManager = vendor.CubismFramework && typeof vendor.CubismFramework.getIdManager === 'function' ? vendor.CubismFramework.getIdManager() : null;
        const getHandle = name => { if (!idManager || !this.present.has(name)) return null; try { return idManager.getId(name); } catch { return null; } };
        this.paramHandles = {}; for (const name of ['ParamMouthOpenY', 'ParamEyeLOpen', 'ParamEyeROpen', 'ParamBreath', 'ParamEyeBallX', 'ParamEyeBallY', 'ParamBodyAngleX', 'ParamBodyAngleY', 'ParamBodyAngleZ', 'ParamAngleX', 'ParamAngleY', 'ParamAngleZ', 'ParamBrowLY', 'ParamBrowRY', 'ParamMouthForm', 'EyeSmile', 'ShoulderY']) { const handle = getHandle(name); if (handle) this.paramHandles[name] = handle; }
        this.keyHandles = {}; for (let i = 1; i <= 13; i++) { const handle = getHandle('key' + i); if (handle) this.keyHandles['key' + i] = handle; }
        this.blinkStart = 0; this.nextBlinkAt = performance.now() + 2400 + Math.random() * 3000; this.blinkOpen = 1; this.writeState = null;
        this.speakEnergy = 0; this.lastSpeaking = false; this.mouthSmooth = 0; this.eyeSmoothX = 0; this.eyeSmoothY = 0; this.breathPhaseValue = 0;
        this.face = { smile: 0.14, eyeSmile: 0.10, blush: 0, fang: 0, tears: 0, sweat: 0, smug: 0, squeeze: 0, brow: 0.06, energy: 0.5 };
        this.moodName = 'neutral'; this.idleMode = 'idle'; this.idleRelax = 0; this.lastActivityAt = performance.now(); this.stageSeenAt = 0;
        this.idlePreference = '';
        // Smooth state blends, listening/thinking latches, speech tail and spring-damper motion state.
        this.listeningWeight = 0; this.thinkingWeight = 0; this.listeningLatched = false; this.thinkingLatched = false; this.listeningTilt = 0; this.nextListenNodAt = 0; this.listenNodStart = 0; this.thinkingSide = 1;
        this.speechTail = 0; this.tailStart = 0;
        this.followX = 0; this.followVX = 0; this.followY = 0; this.followVY = 0; this.followZ = 0; this.followVZ = 0;
        this.onBeforeModelUpdate = () => this.writeParameters();
        this.im.on('beforeModelUpdate', this.onBeforeModelUpdate);
      }
      beginStage(_stage, _now) { /* Expressions stay neutral; liveliness is driven only by natural posture, breathing and smooth micro-motion. */ }
      startReply(now) {
        const reply = this.engine && this.engine.reveal && this.engine.reveal.text || '';
        const captions = this.engine && Array.isArray(this.engine.captions) ? this.engine.captions : []; let userText = '';
        for (let i = captions.length - 1; i >= 0; i--) { const item = captions[i]; if (item && item.role === 'user' && item.text) { userText = String(item.text); break; } }
        const stage = this.engine && this.engine.stage || null;
        const direction = resolveReplyDirection(stage, reply, userText);
        this.moodName = direction.moodName; this.idlePreference = direction.idlePreference;
      }
      update(dtMs) {
        const dt = Math.max(0.001, Math.min(0.05, (Number(dtMs) || 16.7) / 1000)); const now = performance.now();
        const phase = this.engine && this.engine.phase; const audioAt = Number(this.engine && this.engine.audioStartedAt) || 0;
        const speaking = phase === 'speaking' && audioAt > 0 && now >= audioAt; const wasSpeaking = this.lastSpeaking;
        if (speaking && !wasSpeaking) this.startReply(now);
        // A streamed reply delivers its model-directed stage after audio starts; apply it as soon as it arrives.
        const lateStage = this.engine && this.engine.stage; if (lateStage && lateStage.at && lateStage.at !== this.stageSeenAt) { this.stageSeenAt = lateStage.at; const lateDirection = resolveReplyDirection(lateStage, '', ''); this.moodName = lateDirection.moodName; this.idlePreference = lateDirection.idlePreference; }
        if (speaking) this.speechTail = 0;
        else if (!wasSpeaking && this.speechTail > 0) {
          const tp = Math.max(0, Math.min(1, (now - this.tailStart) / 600));
          this.speechTail = tp >= 1 ? 0 : 1 - smootherStep(tp);
        }
        if (!speaking && wasSpeaking) {
          this.speechTail = 1; this.tailStart = now;
        }
        this.lastSpeaking = speaking;
        const listening = !speaking && Boolean(this.engine && this.engine.autoActive && this.engine.speechHeard);
        const waiting = !speaking && (phase === 'transcribing' || phase === 'thinking' || (phase === 'speaking' && !audioAt));
        if (speaking) {
          this.lastActivityAt = now;
          const preferred = ((this.idlePreference || (MOOD_RECIPES[this.moodName] || MOOD_RECIPES.neutral).idle) === 'relax') ? 0.45 : 0.15;
          this.idleRelax += (preferred - this.idleRelax) * (1 - Math.exp(-dt / 0.8));
        } else {
          const silentMs = now - (this.lastActivityAt || now);
          this.idleMode = listening ? 'idle' : (this.idlePreference || chooseIdleMode(this.moodName, silentMs, false));
          const goalRelax = this.idleMode === 'relax' ? 1 : 0;
          this.idleRelax += (goalRelax - this.idleRelax) * (1 - Math.exp(-dt / (listening ? 0.35 : 1.5)));
        }
        // State weights are exponentially blended (~0.35s), and the 0.6s speech tail finishes before a new state takes over.
        const stateGate = this.speechTail > 0.01 ? 0 : 1;
        const listeningGoal = listening && stateGate ? 1 : 0;
        const thinkingGoal = waiting && stateGate ? 1 : 0;
        if (listeningGoal && !this.listeningLatched) {
          this.listeningLatched = true; this.listeningTilt = (Math.random() < 0.5 ? -1 : 1) * (2.4 + Math.random() * 1.6);
          this.nextListenNodAt = now + 2000 + Math.random() * 1500;
        } else if (!listeningGoal) { this.listeningLatched = false; this.listenNodStart = 0; }
        if (thinkingGoal && !this.thinkingLatched) { this.thinkingLatched = true; this.thinkingSide = Math.random() < 0.5 ? -1 : 1; }
        else if (!thinkingGoal) this.thinkingLatched = false;
        this.listeningWeight += (listeningGoal - this.listeningWeight) * (1 - Math.exp(-dt / 0.35));
        this.thinkingWeight += (thinkingGoal - this.thinkingWeight) * (1 - Math.exp(-dt / 0.35));
        if (listeningGoal && this.listeningWeight > 0.35 && !this.listenNodStart && now >= this.nextListenNodAt) {
          this.listenNodStart = now; this.nextListenNodAt = now + 2000 + Math.random() * 2000;
        }
        let listenNod = 0;
        if (this.listenNodStart) { const np = (now - this.listenNodStart) / 400; if (np >= 1) this.listenNodStart = 0; else listenNod = Math.sin(Math.PI * Math.max(0, np)); }
        this.speakEnergy += ((speaking ? 1 : 0) - this.speakEnergy) * (1 - Math.exp(-dt / (speaking ? 0.32 : 0.55)));
        if (!this.blinkStart && now >= this.nextBlinkAt) this.blinkStart = now;
        if (this.blinkStart) {
          const p = (now - this.blinkStart) / 250;
          if (p >= 1) { this.blinkStart = 0; this.blinkOpen = 1; this.nextBlinkAt = now + 2700 + this.idleRelax * 1100 + (this.face.energy < 0.35 ? 700 : 0) + Math.random() * 3000; }
          else { const amount = p < 0.38 ? Math.sin((p / 0.38) * Math.PI / 2) : Math.cos(((p - 0.38) / 0.62) * Math.PI / 2); this.blinkOpen = 1 - 0.9 * Math.max(0, Math.min(1, amount)); }
        } else this.blinkOpen = 1;
        let mouth = 0; try { mouth = this.engine && typeof this.engine.readMouthOpen === 'function' ? this.engine.readMouthOpen(dt) : 0; } catch {}
        this.mouthSmooth += (mouth - this.mouthSmooth) * (1 - Math.exp(-dt / 0.16));
        const t = now / 1000; const energy = (1 + 0.45 * this.speakEnergy) * (0.86 + 0.28 * this.face.energy); const mouthLift = this.mouthSmooth * this.speakEnergy;
        // Mood drives facial micro-expression targets; all changes are low-pass filtered to avoid expression pops.
        const recipe = MOOD_RECIPES[this.moodName] || MOOD_RECIPES.neutral;
        const specialTarget = recipe.smug > 0.01 ? 'smug' : recipe.squeeze > 0.01 ? 'squeeze' : 'none';
        const faceTargets = {
          smile: recipe.smile + 0.035 * smoothNoise(t / 2.7, 31.4) + (speaking ? 0.05 * this.mouthSmooth : 0),
          eyeSmile: recipe.eyeSmile + 0.025 * smoothNoise(t / 3.1, 32.8) + (speaking ? 0.06 * this.mouthSmooth : 0),
          blush: recipe.blush + Math.max(0, smoothNoise(t / 4.3, 34.9)) * 0.10,
          fang: recipe.fang, tears: recipe.tears, sweat: recipe.sweat, brow: recipe.brow + 0.05 * smoothNoise(t / 2.2, 33.6) + (speaking ? 0.05 * this.mouthSmooth : 0),
          energy: recipe.energy, smug: specialTarget === 'smug' ? recipe.smug : 0, squeeze: specialTarget === 'squeeze' ? recipe.squeeze : 0,
        };
        const faceAlpha = 1 - Math.exp(-dt / 0.55);
        for (const key of ['smile', 'eyeSmile', 'blush', 'fang', 'tears', 'sweat', 'brow', 'energy', 'smug', 'squeeze']) this.face[key] += ((faceTargets[key] || 0) - (this.face[key] || 0)) * faceAlpha;
        // Only one special-eye texture may be active at a time.
        let eyeSpecial = null;
        if (specialTarget === 'smug' && this.face.smug > 0.01) eyeSpecial = ['smug', this.face.smug]; else if (specialTarget === 'squeeze' && this.face.squeeze > 0.01) eyeSpecial = ['squeeze', this.face.squeeze];
        // Non-periodic organic motion: C2 smooth noise only, so the idle never repeats like a fixed loop.
        const relax = this.idleRelax; const lw = this.listeningWeight; const tw = this.thinkingWeight;
        const amp = energy * (1 - 0.16 * relax) * (1 - 0.35 * lw - 0.12 * tw);
        const driftBodyX = smoothNoise(t / 5.2, 1.3) * 2.4 + smoothNoise(t / 2.6, 4.7) * 0.9;
        const driftBodyZ = smoothNoise(t / 6.1, 2.1) * 1.2;
        const driftHeadX = smoothNoise(t / 4.3, 3.7) * 3.2 + smoothNoise(t / 2.1, 5.2) * 1.2;
        const driftHeadY = smoothNoise(t / 4.8, 6.4) * 1.8;
        const driftHeadZ = smoothNoise(t / 3.9, 7.8) * 2.8 + smoothNoise(t / 1.9, 8.3) * 0.8;
        const breathPeriod = 3.8 + 0.6 * relax;
        // Accumulate phase from dt so a tiny period change can never rewind the phase by t/period (which caused frame-rate tremors after long uptime).
        this.breathPhaseValue = (this.breathPhaseValue + dt * 2 * Math.PI / breathPeriod) % (2 * Math.PI);
        const breathPhase = this.breathPhaseValue + 0.18 * smoothNoise(t / 5.3, 11.2);
        const breath = 0.5 + 0.5 * Math.sin(breathPhase);
        const breathWave = Math.sin(breathPhase - 0.15 * 2 * Math.PI / breathPeriod);
        let sway = driftBodyX * amp;
        let swayZ = driftBodyZ * amp;
        let bodyY = -0.45 * this.speakEnergy + smoothNoise(t / 6.5, 12.6) * 0.3 + relax * 0.55;
        let headX = driftHeadX * amp;
        let headY = driftHeadY * amp * 0.8 + relax * 1.1;
        let headZ = driftHeadZ * amp * 0.9 + relax * 1.7;
        // Breathing peak lifts head and ShoulderY with a 0.15s lag; listening and thinking blend in with state weights.
        headY += 1.5 * breathWave;
        const shoulderY = 0.2 * breathWave;
        if (lw > 0.001) { headZ += this.listeningTilt * lw; headY -= 0.6 * lw + 4.0 * listenNod * lw; bodyY -= 0.35 * lw; }
        if (tw > 0.001) { headY += 1.6 * tw + 0.35 * smoothNoise(t / 2.6, 61.7) * tw; headZ += 0.9 * smoothNoise(t / 3.1, 62.4) * tw; bodyY += 0.15 * tw; }
        headX = Math.max(-9, Math.min(9, headX)); headY = Math.max(-10, Math.min(10, headY)); headZ = Math.max(-9, Math.min(9, headZ));
        // Head leads and the torso follows through an underdamped spring; eyes counter the final head/torso pose.
        const followX = springUpdate(this.followX, this.followVX, headX * 0.20, 36, 10.8, dt);
        const followY = springUpdate(this.followY, this.followVY, headY * 0.15, 36, 10.8, dt);
        const followZ = springUpdate(this.followZ, this.followVZ, headZ * 0.18, 36, 10.8, dt);
        this.followX = followX[0]; this.followVX = followX[1]; this.followY = followY[0]; this.followVY = followY[1]; this.followZ = followZ[0]; this.followVZ = followZ[1];
        sway += followX[0]; bodyY += followY[0]; swayZ += followZ[0];
        // Low-frequency saccades keep the gaze alive; listening suppresses them, thinking looks up-left/up-right.
        const saccadeScale = 1 - 0.9 * lw;
        const saccadeX = 0.08 * (0.75 * smoothNoise(t / 2.3, 51.7) + 0.25 * smoothNoise(t / 1.15, 52.3)) * saccadeScale;
        const saccadeY = 0.065 * (0.75 * smoothNoise(t / 2.7, 53.1) + 0.25 * smoothNoise(t / 1.35, 54.2)) * saccadeScale;
        let targetEyeX = -(headX / 30 + sway / 10) + saccadeX + this.thinkingSide * 0.24 * tw;
        let targetEyeY = -(headY / 30 + bodyY / 15) + saccadeY + 0.16 * tw;
        targetEyeX = Math.max(-0.6, Math.min(0.6, targetEyeX)); targetEyeY = Math.max(-0.45, Math.min(0.45, targetEyeY));
        this.eyeSmoothX += (targetEyeX - this.eyeSmoothX) * (1 - Math.exp(-dt / 0.12)); this.eyeSmoothY += (targetEyeY - this.eyeSmoothY) * (1 - Math.exp(-dt / 0.12));
        const browBase = Math.max(0.02, Math.min(0.42, this.face.brow + 0.08 * mouthLift + 0.05 * tw));
        const browL = browBase + 0.018 * smoothNoise(t / 2.4, 41.3); const browR = browBase + 0.018 * smoothNoise(t / 2.7, 42.1);
        const mouthForm = Math.max(-0.35, Math.min(0.62, this.face.smile + 0.06 * mouthLift));
        const eyeSmile = Math.max(0, Math.min(0.5, this.face.eyeSmile + 0.06 * mouthLift));
        const eyeKeys = { key1: 0, key2: this.face.tears, key3: 0, key4: 0, key5: eyeSpecial && eyeSpecial[0] === 'squeeze' ? eyeSpecial[1] : 0, key6: eyeSpecial && eyeSpecial[0] === 'smug' ? eyeSpecial[1] : 0, key7: this.face.blush, key8: 0, key9: this.face.fang, key10: 0, key11: 0, key12: 0, key13: this.face.sweat };
        this.writeState = { mouth, breath, shoulderY, eyeOpen: this.blinkOpen, eyeX: this.eyeSmoothX, eyeY: this.eyeSmoothY, sway, swayZ, bodyY, headX, headY, headZ, browL, browR, mouthForm, eyeSmile, eyeKeys, idleMode: this.idleMode, mood: this.moodName, listeningWeight: lw, thinkingWeight: tw, speechTail: this.speechTail };
      }
      writeParameters() {
        const state = this.writeState; if (!state) return; const cm = this.cm;
        const set = (name, value) => { const handle = this.paramHandles[name]; if (handle) { try { cm.setParameterValueById(handle, value); } catch {} } };
        set('ParamMouthOpenY', state.mouth); set('ParamEyeLOpen', state.eyeOpen); set('ParamEyeROpen', state.eyeOpen); set('ParamBreath', state.breath); set('ParamEyeBallX', state.eyeX); set('ParamEyeBallY', state.eyeY); set('ParamBrowLY', state.browL); set('ParamBrowRY', state.browR); set('ParamMouthForm', state.mouthForm); set('EyeSmile', state.eyeSmile);
        for (const [id, handle] of Object.entries(this.keyHandles)) { try { cm.setParameterValueById(handle, (state.eyeKeys && state.eyeKeys[id]) || 0); } catch {} }
        try {
          const add = (name, value) => { const handle = this.paramHandles[name]; if (handle) cm.addParameterValueById(handle, value); };
          add('ParamBodyAngleX', state.sway); add('ParamBodyAngleY', state.bodyY); add('ParamBodyAngleZ', state.swayZ * 0.6); add('ParamAngleX', state.headX); add('ParamAngleY', state.headY); add('ParamAngleZ', state.headZ); add('ShoulderY', state.shoulderY || 0);
        } catch {}
      }
      destroy() { try { this.im.off('beforeModelUpdate', this.onBeforeModelUpdate); } catch {} }
    }
    function Live2DStage({ engine, settings, live2dInfo }) {
      const hostRef = useRef(null);
      const [status, setStatus] = useState('static');
      const [previewReady, setPreviewReady] = useState(false);
      const [stageNote, setStageNote] = useState('');
      const mobile = isMobileViewport();
      const live2d = settings && settings.live2d || {};
      const previewAvailable = Boolean(live2dInfo && live2dInfo.available);
      const previewUrl = previewAvailable ? assetUrl('live2d/preview?v=' + encodeURIComponent(live2dInfo.fingerprint || '1')) : '';
      const cap = mobile ? 1024 : 2048;
      const shouldLive = Boolean(engine && live2d.enabled !== false && previewAvailable && (!mobile || live2d.mobileEnabled === true));
      useEffect(() => {
        if (!previewAvailable) { setPreviewReady(false); return undefined; }
        let cancelled = false; let done = false; setPreviewReady(false);
        const finish = () => { if (done || cancelled) return; done = true; setPreviewReady(true); };
        const img = new Image();
        img.onload = () => { if (typeof img.decode === 'function') img.decode().then(finish, finish); else finish(); };
        img.onerror = finish;
        img.src = previewUrl;
        return () => { cancelled = true; img.onload = null; img.onerror = null; };
      }, [previewAvailable, previewUrl]);
      useEffect(() => {
        if (!shouldLive) { setStatus('static'); return undefined; }
        let cancelled = false; let app = null; let model = null; let driver = null; let tickerCallback = null; let resizeObserver = null; let onVisibility = null; let onContextLost = null; let canvas = null;
        setStatus('loading'); setStageNote('');
        function cleanup() {
          try { if (resizeObserver) resizeObserver.disconnect(); } catch {}
          try { if (onVisibility) document.removeEventListener('visibilitychange', onVisibility); } catch {}
          try { if (onContextLost && canvas) canvas.removeEventListener('webglcontextlost', onContextLost); } catch {}
          try { if (driver) driver.destroy(); } catch {}
          try { if (app && tickerCallback) app.ticker.remove(tickerCallback); } catch {}
          try { if (model) { if (typeof model.removeFromParent === 'function') model.removeFromParent(); else if (model.parent) model.parent.removeChild(model); model.destroy({ texture: true, baseTexture: true }); } } catch {}
          try { if (app) app.destroy(true, { children: true, texture: true, baseTexture: true }); } catch {}
          try { if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas); } catch {}
          model = null; app = null; driver = null; canvas = null; tickerCallback = null; resizeObserver = null; onVisibility = null; onContextLost = null;
        }
        (async () => {
          try {
            if (!canUseLive2D(cap)) { if (!cancelled) { setStageNote(tr('「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘')); setStatus('static'); } return; }
            const vendor = await loadLive2DScripts();
            if (cancelled || !hostRef.current) return;
            const PIXI = vendor.PIXI; if (!PIXI || !vendor.Live2DModel) throw new Error(tr('Live2D 渲染组件不完整'));
            if (!vendor.__wvcPluginAdded) { PIXI.extensions.add(vendor.Live2DPlugin); vendor.__wvcPluginAdded = true; }
            if (!vendor.__wvcConfigured) { if (typeof vendor.configureCubismSDK === 'function') vendor.configureCubismSDK({ memorySizeMB: 64 }); vendor.__wvcConfigured = true; }
            const [raw, assets] = await Promise.all([fetchLive2DJson(assetUrl('live2d/model3')), fetchLive2DJson(assetUrl('live2d/stage'))]);
            if (cancelled || !hostRef.current) return;
            const rewritten = rewriteLive2DModel(raw, cap);
            try { await withTimeout(fetchLive2DJson(assetUrl('live2d/warm?cap=' + cap)), 5000, tr('纹理预热')); } catch (error) { try { console.warn('[whale-voice-call] Live2D texture warm skipped', error && error.message || error); } catch {} }
            if (cancelled || !hostRef.current) return;
            const textureUrls = Array.isArray(rewritten.FileReferences && rewritten.FileReferences.Textures) ? rewritten.FileReferences.Textures : [];
            try { await withTimeout(Promise.all(textureUrls.map(url => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(); img.onerror = () => reject(new Error(tr('Live2D 贴图加载失败'))); img.src = url; }))), 7000, tr('贴图预加载')); } catch (error) { try { console.warn('[whale-voice-call] Live2D texture preload skipped', error && error.message || error); } catch {} }
            if (cancelled || !hostRef.current) return;
            const Host = hostRef.current; const rect = Host.getBoundingClientRect(); const width = Math.max(120, Math.round(rect.width || 320)); const height = Math.max(160, Math.round(rect.height || 360));
            app = new PIXI.Application();
            await app.init({ preference: 'webgl', width, height, backgroundAlpha: 0, antialias: !mobile, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2) });
            if (cancelled) { cleanup(); return; }
            app.ticker.maxFPS = mobile ? 30 : 60;
            canvas = app.canvas; canvas.className = 'wvc-live2d-canvas'; Host.appendChild(canvas);
            model = await vendor.Live2DModel.from(rewritten, { autoUpdate: false, autoHitTest: false, autoFocus: false, idleMotionGroup: '__wvc_no_idle__', motionPreload: 'NONE', anchorMode: 'canvas' });
            if (cancelled) { cleanup(); return; }
            const im = model.internalModel; im.lipSync = false; im.eyeBlink = undefined; im.breath = undefined;
            model.anchor.set(0.5, 0.5); app.stage.addChild(model);
            const fit = () => {
              if (!model || !app) return; const w = app.screen.width, h = app.screen.height;
              const mw = (model.internalModel && Number(model.internalModel.width)) || Number(model.width) || 852; const mh = (model.internalModel && Number(model.internalModel.height)) || Number(model.height) || 852;
              if (!(w > 0 && h > 0 && mw > 0 && mh > 0)) return;
              // Reference framing: large but not a face close-up — shoulders about 85% of the screen width, head near the top.
              const scale = (w / mw) * 1.85;
              model.scale.set(scale);
              const canvasH = mh * scale;
              model.position.set(w / 2, h * 0.04 + canvasH * 0.42);
            };
            fit();
            try {
              if (typeof ResizeObserver === 'function') {
                resizeObserver = new ResizeObserver(() => { if (!app || !model) return; const host = hostRef.current; if (!host) return; const r = host.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; app.renderer.resize(Math.round(r.width), Math.round(r.height)); fit(); });
                resizeObserver.observe(Host);
              }
            } catch {}
            driver = new Live2DDriver({ vendor, model, engine, stageAssets: assets });
            // Prime neutral parameters before the first visible frame so the model's default "loading" expression never flashes.
            try { driver.update(16); model.update(16); } catch {}
            tickerCallback = () => { if (!driver || !model || !app) return; const raw = Number(app.ticker.deltaMS) || 16.7; const delta = raw > 120 ? 16.7 : Math.max(0.001, Math.min(50, raw)); driver.update(delta); model.update(delta); };
            app.ticker.add(tickerCallback, null, (PIXI.UPDATE_PRIORITY && PIXI.UPDATE_PRIORITY.HIGH) || 0);
            onVisibility = () => { if (!app) return; try { if (document.hidden) app.ticker.stop(); else app.ticker.start(); } catch {} };
            document.addEventListener('visibilitychange', onVisibility);
            onContextLost = (event) => { try { event.preventDefault(); } catch {} try { if (app) app.ticker.stop(); } catch {} if (!cancelled) setStatus('static'); };
            canvas.addEventListener('webglcontextlost', onContextLost);
            try { app.renderer.render(app.stage); } catch {}
            await new Promise(resolve => {
              let settled = false; const finish = () => { if (settled) return; settled = true; resolve(); };
              const timer = setTimeout(finish, 400);
              if (typeof requestAnimationFrame !== 'function') { finish(); return; }
              requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(timer); finish(); }));
            });
            if (cancelled) { cleanup(); return; }
            try { app.renderer.render(app.stage); } catch {}
            if (!cancelled) { setStageNote(''); setStatus('live'); }
          } catch (error) {
            try { console.warn('[whale-voice-call] Live2D unavailable', error && error.message || error); } catch {}
            if (!cancelled) { setStageNote(tr('Live2D 未能加载：') + (error && error.message || String(error))); setStatus('static'); }
            try { cleanup(); } catch {}
          }
        })();
        return () => { cancelled = true; cleanup(); };
      }, [shouldLive, cap, engine]);
      return h('div', { className: 'wvc-live2d-stage' },
        previewAvailable ? h('img', { className: 'wvc-stage-fallback' + (previewReady ? ' wvc-stage-fallback--ready' : '') + (status === 'live' ? ' wvc-stage-fallback--hidden' : ''), src: previewUrl, alt: '', 'aria-hidden': true, draggable: false }) : h('div', { className: 'wvc-stage-empty', 'aria-hidden': true }),
        h('div', { className: 'wvc-live2d-host' + (status === 'live' ? ' wvc-live2d-host--live' : ''), ref: hostRef, 'aria-hidden': true }),
        status === 'loading' && !previewReady ? h('div', { className: 'wvc-stage-loading', role: 'status', 'aria-label': tr('角色载入中') }, Spinner()) : null,
        stageNote ? h('div', { className: 'wvc-stage-debug', role: 'status' }, stageNote) : null
      );
    }

    function CallOverlay() {
      useLocaleRevision();
      const ui = useStore();
      const [boot, setBoot] = useState(null); const [snap, setSnap] = useState(EMPTY_SNAPSHOT); const [hasEngine, setHasEngine] = useState(false);
      const [loadError, setLoadError] = useState(''); const [dialogError, setDialogError] = useState(''); const [busyAction, setBusyAction] = useState(false);
      const [nowTick, setNowTick] = useState(Date.now()); const [leaving, setLeaving] = useState(false); const [insecureRecorder, setInsecureRecorder] = useState(false);
      const engineRef = useRef(null); const fileInputRef = useRef(null); const overlayRef = useRef(null); const captionsRef = useRef(null); const bootRef = useRef(null);
      const autoStartedRef = useRef(false); const leavingRef = useRef(false); const closedRef = useRef(false); const pinnedRef = useRef(true); const closeTimerRef = useRef(null); const hangupAudioRef = useRef(null);
      bootRef.current = boot;
      const snapshot = snap || EMPTY_SNAPSHOT;
      const enginePresent = Boolean(hasEngine && engineRef.current);
      const call = snapshot.call || (boot && boot.activeCall) || null;
      const ended = snapshot.phase === 'ended';
      const errorText = loadError || dialogError || (enginePresent && !call && snapshot.error) || '';
      const phoneHttpsUrl = boot && boot.phoneAccess && boot.phoneAccess.httpsUrl ? String(boot.phoneAccess.httpsUrl) : '';
      const insecurePhone = typeof window !== 'undefined' && window.isSecureContext === false && phoneHttpsUrl !== '';
      const secureGate = Boolean(boot && insecurePhone && !insecureRecorder);
      const connecting = !secureGate && !errorText && (!boot || !enginePresent || snapshot.phase === 'connecting');
      const inlineError = dialogError || (call ? snapshot.error : '') || '';
      const connected = Boolean(enginePresent && call && !ended && !leaving && snapshot.phase !== 'connecting' && snapshot.phase !== 'ending');
      const activeCall = Boolean(enginePresent && call && !ended && !leaving);
      const hideCaptions = Boolean(boot && boot.settings && boot.settings.hideTranscriptInCall);
      const captions = Array.isArray(snapshot.captions) ? snapshot.captions : [];
      const visibleCaptions = captions.map(entry => {
        const full = String(entry.text == null ? '' : entry.text);
        const count = entry.visibleChars === undefined ? full.length : Math.max(0, Math.min(full.length, Number(entry.visibleChars) || 0));
        return { id: entry.id || (entry.role + '-' + (entry.at || '') + '-' + full.slice(0, 8)), role: entry.role === 'user' ? 'user' : 'assistant', shown: full.slice(0, count), animate: entry.animate === true, fullLength: full.length };
      }).filter(entry => entry.shown.length > 0);
      const lastCaptionLength = visibleCaptions.length ? visibleCaptions[visibleCaptions.length - 1].shown.length : 0;
      const elapsed = call ? Math.max(0, (ended || call.status === 'ended' ? (call.durationMs != null ? call.durationMs : Math.max(0, (call.endedAt || Date.now()) - call.startedAt)) : nowTick - call.startedAt)) : 0;
      const timerText = call ? formatClock(elapsed) : '00:00';

      function destroyEngine() {
        const engine = engineRef.current; if (engine) { try { engine.destroy(); } catch {} engineRef.current = null; }
        setHasEngine(false);
      }
      function closeOverlay() {
        if (closedRef.current) return;
        closedRef.current = true;
        clearTimeout(closeTimerRef.current);
        try { if (hangupAudioRef.current) hangupAudioRef.current.pause(); } catch {}
        destroyEngine(); setSnap(EMPTY_SNAPSHOT); setBoot(null); setLoadError(''); setDialogError(''); setBusyAction(false); setLeaving(false); leavingRef.current = false;
        closeCallStore();
      }
      function makeEngine() {
        if (engineRef.current) return engineRef.current;
        const preferred = bootRef.current && bootRef.current.settings && bootRef.current.settings.callMode === 'tap' ? 'tap' : 'auto';
        const engine = new VoiceCallEngine({ preferredMode: preferred, onSnapshot: (value) => { if (!engine.destroyed) { setSnap(value); setHasEngine(true); } } });
        engineRef.current = engine; setHasEngine(true); setSnap(engine.snapshot()); return engine;
      }
      function playHangupSound() {
        try {
          let audio = hangupAudioRef.current;
          if (!audio) {
            const name = bootRef.current && bootRef.current.settings && bootRef.current.settings.hangupSound === 'glass' ? 'glass' : 'wood';
            audio = new Audio(hangupSoundUrl(name)); audio.preload = 'auto'; audio.volume = 0.9; hangupAudioRef.current = audio;
          }
          try { audio.pause(); audio.currentTime = 0; } catch {}
          const play = audio.play(); if (play && typeof play.catch === 'function') play.catch(() => {});
        } catch {}
      }
      async function startCall() {
        if (busyAction || leavingRef.current) return;
        const currentBoot = bootRef.current; if (!currentBoot) { setDialogError(tr('设置还在读取，请稍候。')); return; }
        setDialogError(''); setLoadError(''); setBusyAction(true);
        const engine = engineRef.current || makeEngine();
        try {
          const sessionId = ui.requestedSessionId || (currentBoot.settings && currentBoot.settings.sessionId) || '';
          await engine.start(sessionId ? { sessionId } : {});
        } catch (error) { setDialogError(error && error.message || String(error)); }
        finally { setBusyAction(false); }
      }
      async function retryOverlay() {
        if (busyAction) return;
        setLoadError(''); setDialogError(''); setBoot(null); autoStartedRef.current = false;
        try { const value = await api('bootstrap', { includeSessions: false }); setBoot(value); }
        catch (error) { setLoadError(error && error.message || String(error)); }
      }
      async function handleHangup() {
        if (leavingRef.current) return;
        const engine = engineRef.current;
        playHangupSound();
        leavingRef.current = true; setLeaving(true); setDialogError('');
        const startedAt = Date.now();
        try {
          if (engine) {
            const phase = engine.snapshot().phase;
            const ending = engine.starting || phase === 'connecting' ? engine.cancelStart() : engine.end();
            await Promise.race([Promise.resolve(ending).catch(() => {}), new Promise(resolve => setTimeout(resolve, 2600))]);
          }
        } catch {}
        const remaining = 560 - (Date.now() - startedAt);
        if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
        closeOverlay();
      }
      function handlePrimary() {
        const engine = engineRef.current; if (!engine || leavingRef.current || busyAction) return;
        const phase = snapshot.phase;
        if (phase === 'speaking') return;
        if (phase === 'transcribing' || phase === 'thinking' || phase === 'ending' || phase === 'connecting') return;
        if (snapshot.lanFallback) {
          if (fileInputRef.current) { fileInputRef.current.value = ''; pinnedRef.current = true; fileInputRef.current.click(); }
          return;
        }
        if (snapshot.preferredMode === 'tap') {
          if (phase === 'idle') { pinnedRef.current = true; engine.startTap(); }
          else if (phase === 'recording') { pinnedRef.current = true; engine.stopTap(); }
          return;
        }
        if (snapshot.preferredMode === 'auto' && phase === 'idle' && !snapshot.muted) { pinnedRef.current = true; engine.startAuto(); }
      }
      function handleToggleMode() {
        if (snapshot.lanFallback) { setDialogError(tr('当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。')); return; }
        if (['thinking', 'transcribing', 'ending', 'connecting'].includes(snapshot.phase)) return;
        const engine = engineRef.current; if (engine && !leavingRef.current) engine.togglePreferredMode();
      }
      function handleFileChange(event) {
        const file = event.target.files && event.target.files[0]; event.target.value = '';
        const engine = engineRef.current; if (!engine || !file || leavingRef.current) return;
        setDialogError(''); pinnedRef.current = true;
        engine.processRecorderBlob(file).catch(error => setDialogError(error && error.message || String(error)));
      }
      function handleScroll(event) {
        const node = event.currentTarget; pinnedRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 36;
      }

      useEffect(() => {
        if (!ui.open) return undefined;
        let cancelled = false;
        prepareProgressAtlas();
        autoStartedRef.current = false; leavingRef.current = false; closedRef.current = false; pinnedRef.current = true;
        setBoot(null); setSnap(EMPTY_SNAPSHOT); setHasEngine(false); setLoadError(''); setDialogError(''); setBusyAction(false); setLeaving(false); setNowTick(Date.now());
        api('bootstrap', { includeSessions: false }).then(value => { if (!cancelled) setBoot(value); }).catch(error => { if (!cancelled) setLoadError(error && error.message || String(error)); });
        const timer = setTimeout(() => { try { if (overlayRef.current) overlayRef.current.focus(); } catch {} }, 80);
        const tick = setInterval(() => setNowTick(Date.now()), 500);
        return () => { cancelled = true; clearTimeout(timer); clearInterval(tick); clearTimeout(closeTimerRef.current); };
      }, [ui.open]);
      useEffect(() => () => { clearTimeout(closeTimerRef.current); try { if (hangupAudioRef.current) hangupAudioRef.current.pause(); } catch {}; destroyEngine(); }, []);
      useEffect(() => {
        if (!ui.open || !boot || autoStartedRef.current) return;
        if (secureGate) return;
        autoStartedRef.current = true;
        if (boot.activeCall) {
          const engine = engineRef.current || makeEngine();
          engine.attach(boot.activeCall).catch(error => setDialogError(error && error.message || String(error)));
          return;
        }
        startCall();
      }, [ui.open, boot]);
      useEffect(() => {
        if (!ui.open || !boot || !insecureRecorder || autoStartedRef.current || leavingRef.current) return undefined;
        autoStartedRef.current = true;
        startCall();
        return undefined;
      }, [ui.open, boot, insecureRecorder]);
      useEffect(() => {
        if (!ui.open || !boot) return undefined;
        try {
          const name = boot.settings && boot.settings.hangupSound === 'glass' ? 'glass' : 'wood';
          const audio = new Audio(hangupSoundUrl(name)); audio.preload = 'auto'; audio.volume = 0.9; hangupAudioRef.current = audio;
        } catch {}
        return () => { try { if (hangupAudioRef.current) hangupAudioRef.current.pause(); } catch {} };
      }, [ui.open, boot && boot.settings && boot.settings.hangupSound]);
      useEffect(() => {
        const node = captionsRef.current; if (!node || hideCaptions) return;
        if (pinnedRef.current) node.scrollTop = node.scrollHeight;
      }, [visibleCaptions.length, lastCaptionLength, hideCaptions, ui.open]);
      useEffect(() => {
        if (!ui.open) return undefined;
        const handler = (event) => {
          if (event.key !== 'Escape' || leavingRef.current) return;
          const engine = engineRef.current;
          if (engine && engine.call && !engine.starting && engine.snapshot().phase !== 'connecting') return;
          if (engine && (engine.starting || engine.snapshot().phase === 'connecting')) handleHangup(); else closeOverlay();
        };
        document.addEventListener('keydown', handler); return () => document.removeEventListener('keydown', handler);
      }, [ui.open]);
      useEffect(() => {
        if (!ui.open || !hasEngine || leavingRef.current) return;
        if (snapshot.phase === 'ended') {
          leavingRef.current = true; setLeaving(true); playHangupSound();
          clearTimeout(closeTimerRef.current);
          closeTimerRef.current = setTimeout(() => closeOverlay(), 620);
        }
      }, [ui.open, hasEngine, snapshot.phase]);

      function renderSecureEntry() {
        const isHttps = typeof window !== 'undefined' && window.location && window.location.protocol === 'https:';
        const text = isHttps
          ? tr('当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。')
          : tr('当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。');
        return h('div', { className: 'wvc-fail' },
          h('div', { className: 'wvc-fail-title' }, tr('手机开麦需要安全页面')),
          h('div', { className: 'wvc-fail-text' }, text + (phoneHttpsUrl ? '\n' + phoneHttpsUrl : '')),
          h('div', { className: 'wvc-fail-actions' },
            (!isHttps && phoneHttpsUrl) ? h('a', { className: 'wvc-btn wvc-btn--primary', href: phoneHttpsUrl, style: { color: '#0c1322', textDecoration: 'none' } }, tr('打开 HTTPS 安全入口')) : null,
            isHttps ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', style: { color: '#0c1322' }, onClick: () => { if (typeof window !== 'undefined' && window.location) window.location.reload(); } }, tr('刷新页面')) : null,
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: () => setInsecureRecorder(true), style: { color: '#f2f7ff', borderColor: 'rgba(255,255,255,.2)' } }, tr('继续用系统录音'))
          )
        );
      }
      function renderConnecting() {
        return h('div', { className: 'wvc-connecting-view' },
          h('div', { className: 'wvc-connecting-ring' }, Spinner()),
          h('div', { role: 'status' }, tr('接通中…')),
          h('button', { type: 'button', className: 'wvc-close-btn wvc-close-btn--floating', 'aria-label': tr('关闭语音通话'), title: tr('关闭'), onClick: () => { const engine = engineRef.current; if (engine && (engine.starting || engine.snapshot().phase === 'connecting')) handleHangup(); else closeOverlay(); } }, CloseIcon(16))
        );
      }
      function renderFailure() {
        return h('div', { className: 'wvc-fail' },
          h('div', { className: 'wvc-fail-title' }, tr('没能接通这通电话')),
          h('div', { className: 'wvc-fail-text' }, errorText || tr('请稍后重试。')),
          h('div', { className: 'wvc-fail-actions' },
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: retryOverlay, disabled: busyAction, style: { color: '#0c1322' } }, tr('重试')),
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: closeOverlay, style: { color: '#f2f7ff', borderColor: 'rgba(255,255,255,.2)' } }, tr('关闭'))
          )
        );
      }
      function renderStage() {
        return h('div', { className: 'wvc-stage' }, h(Live2DStage, { engine: engineRef.current, settings: boot && boot.settings, live2dInfo: boot && boot.live2d }));
      }
      function renderCaptions() {
        return h('div', { className: 'wvc-call-captions-wrap' },
          h(CallProgress, { active: snapshot.waiting === true, callId: call && call.id }),
          hideCaptions ? null : h('div', { className: 'wvc-call-captions', ref: captionsRef, onScroll: handleScroll, role: 'log', 'aria-label': tr('通话文字') },
            visibleCaptions.map(entry => h('div', { key: entry.id, className: 'wvc-call-bubble wvc-call-bubble--' + entry.role + (entry.animate ? ' wvc-call-bubble--enter' : '') }, entry.shown))
          )
        );
      }
      function renderControls() {
        const phase = snapshot.phase;
        const speaking = phase === 'speaking';
        const busyPhase = ['transcribing', 'thinking', 'connecting', 'ending'].includes(phase);
        const tapMode = !snapshot.lanFallback && snapshot.preferredMode === 'tap';
        const listening = phase === 'listening'; const recording = phase === 'recording';
        let primaryState = 'ready';
        if (recording) primaryState = 'recording';
        else if (speaking) primaryState = 'speaking';
        else if (busyPhase) primaryState = 'busy';
        else if (listening) primaryState = 'listening';
        else if (snapshot.muted) primaryState = 'busy';
        let centerLabel = tapMode ? tr('点按说话') : tr('自动免提');
        if (recording) centerLabel = tr('正在听 · 点按结束');
        else if (listening) centerLabel = tr('正在听…');
        else if (speaking) centerLabel = tr('AI 说话中');
        else if (phase === 'transcribing') centerLabel = tr('识别中…');
        else if (phase === 'thinking') centerLabel = tr('思考中…');
        else if (phase === 'connecting') centerLabel = tr('接通中…');
        else if (phase === 'ending') centerLabel = tr('挂断中…');
        else if (snapshot.muted) centerLabel = tr('已静音');
        else if (snapshot.lanFallback) centerLabel = tr('选择录音文件');
        const primaryIcon = (speaking || busyPhase) ? Spinner() : (recording ? StopIcon(28) : (listening ? WaveIcon(30) : MicIcon(30)));
        const primaryDisabled = snapshot.muted || (tapMode ? !(phase === 'idle' || phase === 'recording') : phase !== 'idle');
        const modeLabel = snapshot.lanFallback ? tr('系统录音') : (snapshot.preferredMode === 'tap' ? tr('点按说话') : tr('自动免提'));
        const modeIcon = snapshot.lanFallback || snapshot.preferredMode === 'tap' ? MicIcon(22) : WaveIcon(22);
        return h('div', { className: 'wvc-call-controls' },
          h('div', { className: 'wvc-controls-row' },
            h('div', { className: 'wvc-control-slot' }, h('button', { type: 'button', className: 'wvc-hang-btn', onClick: handleHangup, disabled: leaving, 'aria-label': tr('挂断电话'), title: tr('挂断') }, HangupIcon(28)), h('span', { className: 'wvc-control-label' }, tr('挂断'))),
            h('div', { className: 'wvc-control-slot wvc-control-slot--center' },
              h('button', { type: 'button', className: 'wvc-primary wvc-primary--' + primaryState, onClick: handlePrimary, disabled: primaryDisabled, 'aria-label': centerLabel, title: centerLabel, 'data-state': primaryState }, primaryIcon),
              h('span', { className: 'wvc-control-label' + (primaryState !== 'ready' ? ' wvc-control-label--' + primaryState : ''), role: 'status', 'aria-live': 'polite' }, centerLabel)
            ),
            h('div', { className: 'wvc-control-slot' }, h('button', { type: 'button', className: 'wvc-mode-btn', onClick: handleToggleMode, disabled: snapshot.lanFallback || busyPhase, 'aria-label': tr('切换说话方式：{mode}', { mode: modeLabel }), title: tr('切换说话方式') }, modeIcon), h('span', { className: 'wvc-control-label' }, modeLabel))
          )
        );
      }
      let portal = null;
      if (ui.open) {
        let body;
        if (secureGate) body = renderSecureEntry();
        else if (errorText && !call && !leaving) body = renderFailure();
        else if (connecting) body = renderConnecting();
        else {
          body = h(React.Fragment, null,
            h('div', { className: 'wvc-call-surface' + (connected || leaving ? ' wvc-call-surface--visible' : '') + (leaving ? ' wvc-call-surface--leaving' : '') },
              renderStage(),
              h('div', { className: 'wvc-call-scrim', 'aria-hidden': true }),
              h('div', { className: 'wvc-call-top' }, h('div', { className: 'wvc-timer', 'aria-label': tr('通话计时') }, timerText)),
              h('div', { className: 'wvc-call-spacer', 'aria-hidden': true }),
              renderCaptions(),
              inlineError && connected ? h('div', { className: 'wvc-error wvc-error--inline', role: 'alert' }, inlineError) : null,
              renderControls(),
              h('input', { type: 'file', accept: 'audio/*', ref: node => { fileInputRef.current = node; }, className: 'wvc-file-input', style: { display: 'none' }, onChange: handleFileChange, tabIndex: -1, 'aria-hidden': true })
            )
          );
        }
        portal = h('div', { className: 'wvc-portal' + (leaving ? ' wvc-portal--leaving' : ''), 'data-wvc-portal': '1', ref: overlayRef, role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('语音通话'), tabIndex: -1 },
          h('div', { className: 'wvc-phone wvc-phone--call' }, body)
        );
      }
      return h(React.Fragment, null, h('style', null, CSS), portal && typeof document !== 'undefined' && document.body ? createPortal(portal, document.body) : portal);
    }

    const PERSONA_FIELDS = [
      { key: 'prompt', label: '人设提示词', placeholder: '写下你希望 TA 在通话里保持的身份、性格与说话方式。' },
    ];

    const GITHUB_MARK = 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';
    function GitHubMark({ size }) { return h('svg', { viewBox: '0 0 24 24', width: size || 16, height: size || 16, fill: 'currentColor', 'aria-hidden': 'true' }, h('path', { d: GITHUB_MARK })); }
    let updateInfoPromise = null; let updateInfoAt = 0;
    function loadUpdateInfo(force) {
      if (!force && updateInfoPromise && Date.now() - updateInfoAt < 300000) return updateInfoPromise;
      updateInfoAt = Date.now();
      updateInfoPromise = api('update.check').then(result => result || { current: '', updateAvailable: false }).catch(error => ({ current: '', updateAvailable: false, updatable: false, reason: error && error.message || String(error) }));
      return updateInfoPromise;
    }
    function compareClientVersions(left, right) {
      const parse = value => { const m = String(value || '').replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/); return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] || ''] : null; };
      const a = parse(left), b = parse(right); if (!a || !b) return String(left || '').localeCompare(String(right || ''));
      for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1; }
      if (a[3] === b[3]) return 0; if (!a[3]) return 1; if (!b[3]) return -1; return a[3] > b[3] ? 1 : -1;
    }
    const UPDATE_ACTIVE_PHASES = ['starting', 'checking', 'removing', 'installing', 'restoring', 'confirming'];
    const UPDATE_PHASE_LABELS = { starting: '正在选择更新渠道…', checking: '正在检查更新…', removing: '正在卸载旧版本…', installing: '正在安装新版本…', restoring: '更新失败，正在恢复旧版本…', confirming: '正在确认更新结果…' };
    let updateOverlay = null; let updateOverlayTimer = null; let activeUpdate = null; let updateToastHidden = false; let lastUpdateTarget = '';
    function isUpdatePhaseActive(phase) { return UPDATE_ACTIVE_PHASES.indexOf(phase) !== -1; }
    function updateRegistryLabel(registry) {
      const value = String(registry || ''); let host = '';
      try { host = new URL(value).host.toLowerCase(); } catch {}
      if (host === 'registry.npmjs.org') return tr('npm 官方源');
      if (host === 'registry.npmmirror.com') return tr('npmmirror 镜像');
      return host || value;
    }
    function updateOverlayElement(tag, style, text) {
      const node = document.createElement(tag);
      if (style) node.style.cssText = style;
      if (text !== undefined) node.textContent = String(text);
      return node;
    }
    function removeUpdateToastNode() {
      if (updateOverlayTimer) { clearInterval(updateOverlayTimer); updateOverlayTimer = null; }
      if (updateOverlay && updateOverlay.parentNode) updateOverlay.parentNode.removeChild(updateOverlay);
      updateOverlay = null;
    }
    function closeUpdateOverlay() { updateToastHidden = false; removeUpdateToastNode(); }
    function hideUpdateToast() { updateToastHidden = true; removeUpdateToastNode(); }
    function ensureUpdateOverlay() {
      if (typeof document === 'undefined' || !document.body) return null;
      if (updateOverlay && updateOverlay.parentNode) return updateOverlay;
      if (document.head && !document.getElementById('wvc-update-toast-style')) {
        const styleNode = document.createElement('style'); styleNode.id = 'wvc-update-toast-style';
        styleNode.textContent = '@keyframes wvc-update-spin{to{transform:rotate(360deg)}}';
        document.head.appendChild(styleNode);
      }
      updateOverlay = document.createElement('div');
      updateOverlay.id = 'wvc-update-toast'; updateOverlay.setAttribute('role', 'status'); updateOverlay.setAttribute('aria-live', 'polite');
      updateOverlay.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:99999;max-width:min(380px,calc(100vw - 36px));pointer-events:none;';
      document.body.appendChild(updateOverlay);
      return updateOverlay;
    }
    function showUpdateOverlay(state) {
      if (updateOverlayTimer) { clearInterval(updateOverlayTimer); updateOverlayTimer = null; }
      if (state && state.target) lastUpdateTarget = String(state.target);
      const phase = state && state.phase ? String(state.phase) : 'installing';
      const active = isUpdatePhaseActive(phase) || phase === 'running';
      if (active && updateToastHidden) return;
      if (!active) updateToastHidden = false;
      const root = ensureUpdateOverlay(); if (!root) return;
      while (root.firstChild) root.removeChild(root.firstChild);
      const cardStyle = 'pointer-events:auto;box-sizing:border-box;padding:16px 18px;border-radius:16px;background:var(--dsw-alias-bg-layer-1,#151b2b);color:var(--dsw-alias-label-primary,#f5f7fb);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.16));box-shadow:0 18px 48px rgba(0,0,0,.42);font-family:inherit;text-align:left;';
      const card = updateOverlayElement('div', cardStyle);
      const iconStyle = 'width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:700;margin-bottom:10px;';
      const titleStyle = 'margin:0 0 6px;font-size:15px;line-height:1.4;font-weight:650;';
      const textStyle = 'margin:0;font-size:12.5px;line-height:1.6;color:var(--dsw-alias-label-secondary,#b7c0d4);white-space:pre-wrap;word-break:break-word;';
      const actions = updateOverlayElement('div', 'display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px;');
      const primaryStyle = 'appearance:none;border:0;border-radius:9px;padding:7px 12px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;background:var(--dsw-alias-brand-primary,#4f6ef7);color:#fff;text-decoration:none;display:inline-flex;align-items:center;';
      const ghostStyle = 'appearance:none;border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.22));border-radius:9px;padding:6px 11px;font:inherit;font-size:12.5px;font-weight:500;cursor:pointer;background:transparent;color:inherit;';
      const addButton = (label, style, onClick) => { const button = updateOverlayElement('button', style, label); button.type = 'button'; button.addEventListener('click', onClick); actions.appendChild(button); };
      if (active) {
        const spinner = updateOverlayElement('div', iconStyle + 'border:3px solid rgba(255,255,255,.16);border-top-color:var(--dsw-alias-brand-primary,#6ea8ff);animation:wvc-update-spin 1s linear infinite;box-sizing:border-box;');
        card.appendChild(spinner);
        const labelKey = phase === 'running' ? '正在更新鲸语来电' : (UPDATE_PHASE_LABELS[phase] || '正在更新鲸语来电');
        card.appendChild(updateOverlayElement('h3', titleStyle, tr(labelKey)));
        const target = state && state.target ? 'v' + state.target : '';
        const description = phase === 'confirming' ? tr('旧版本可能已经卸载，正在等待新版本或回滚完成。') : (target ? tr('正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。', { target }) : tr('后台更新中，可以继续操作；隐藏提示不会中断更新。'));
        card.appendChild(updateOverlayElement('p', textStyle, description));
        const channel = state && state.registry ? updateRegistryLabel(state.registry) : '';
        if (channel) card.appendChild(updateOverlayElement('p', 'margin:8px 0 0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary,#9aa5bc);', tr('更新渠道：{channel}', { channel })));
        const elapsed = updateOverlayElement('p', 'margin:8px 0 0;font-size:12px;color:var(--dsw-alias-label-secondary,#9aa5bc);', '');
        card.appendChild(elapsed);
        const startedAt = state && state.startedAt || Date.now();
        const paintElapsed = () => { elapsed.textContent = tr('已用时 {seconds} 秒', { seconds: String(Math.max(0, Math.round((Date.now() - startedAt) / 1000))) }); };
        paintElapsed(); updateOverlayTimer = setInterval(paintElapsed, 1000);
        addButton(tr('隐藏'), ghostStyle, hideUpdateToast);
      } else if (phase === 'success') {
        card.appendChild(updateOverlayElement('div', iconStyle + 'background:rgba(52,199,123,.18);color:#34c77b;', '✓'));
        card.appendChild(updateOverlayElement('h3', titleStyle, tr('更新成功')));
        card.appendChild(updateOverlayElement('p', textStyle, tr('已安装 {version}。请刷新页面以加载新版本。', { version: state.installed ? 'v' + state.installed : '' })));
        addButton(tr('刷新页面'), primaryStyle, () => { try { window.location.reload(); } catch {} });
        addButton(tr('稍后再说'), ghostStyle, closeUpdateOverlay);
      } else {
        card.appendChild(updateOverlayElement('div', iconStyle + 'background:rgba(255,99,99,.18);color:#ff7878;', '!'));
        card.appendChild(updateOverlayElement('h3', titleStyle, tr('更新失败')));
        card.appendChild(updateOverlayElement('p', textStyle, state.message || tr('更新没有完成。')));
        const channel = state && state.registry ? updateRegistryLabel(state.registry) : '';
        if (channel) card.appendChild(updateOverlayElement('p', 'margin:8px 0 0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary,#9aa5bc);', tr('更新渠道：{channel}', { channel })));
        const manual = updateOverlayElement('p', 'margin:12px 0 0;font-size:13px;line-height:1.6;font-weight:600;color:var(--dsw-alias-label-primary,#f5f7fb);', tr('请手动下载最新版本'));
        card.appendChild(manual);
        const retryTarget = String((state && state.target) || lastUpdateTarget || '');
        if (retryTarget) addButton(tr('重试'), primaryStyle, () => {
          if (activeUpdate) return;
          showUpdateOverlay({ phase: 'starting', target: retryTarget, registry: '', startedAt: Date.now() });
          runPluginUpdate(retryTarget, '').catch(error => { showUpdateOverlay({ phase: 'failure', target: retryTarget, registry: '', message: error && error.message || tr('更新没有完成。') }); });
        });
        const linkStyle = primaryStyle + 'background:transparent;color:var(--dsw-alias-brand-primary,#6ea8ff);border:1px solid var(--dsw-alias-border-l2,rgba(255,255,255,.22));text-decoration:none;';
        const download = updateOverlayElement('a', linkStyle, tr('手动下载')); download.href = 'https://github.com/Depthinker925/whale-voice-call/releases/latest'; download.target = '_blank'; download.rel = 'noreferrer'; actions.appendChild(download);
        addButton(tr('关闭'), ghostStyle, closeUpdateOverlay);
      }
      card.appendChild(actions); root.appendChild(card);
    }
    function updateSleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
    async function confirmUpdateOutcome(target, registry, startedAt) {
      const wanted = String(target || '');
      for (let i = 0; i < 200; i++) {
        await updateSleep(1500);
        let job = null; let statusOk = false;
        try { job = await fetchUpdateStatus(); statusOk = true; } catch {}
        if (job) {
          if (job.phase === 'success') return { ok: true, installed: job.installed || job.target || wanted };
          if (job.phase === 'failure') return { ok: false, error: job.error || tr('更新没有完成。') };
          if (isUpdatePhaseActive(job.phase)) showUpdateOverlay({ phase: job.phase, target: job.target || wanted, registry: job.registry || registry, startedAt: job.startedAt || startedAt });
          continue;
        }
        try {
          const current = await api('update.current');
          const version = current && current.version ? String(current.version) : '';
          if (version && wanted && compareClientVersions(version, wanted) >= 0) return { ok: true, installed: version };
          if (statusOk && version && i >= 2) return { ok: false, error: tr('更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。') };
        } catch {}
      }
      return { ok: false, error: tr('更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。') };
    }
    async function fetchUpdateStatus() {
      const result = await api('update.status');
      return result && result.job ? result.job : null;
    }
    async function followUpdateJob(initialJob, requestedTarget) {
      if (activeUpdate) return activeUpdate;
      const target = String(requestedTarget || (initialJob && initialJob.target) || '');
      if (target) lastUpdateTarget = target;
      activeUpdate = (async () => {
        let job = initialJob || null; let startedAt = (job && job.startedAt) || Date.now(); let lastRegistry = (job && job.registry) || '';
        let installed = ''; let succeeded = false; let failure = null; let transientErrors = 0;
        try {
          while (true) {
            if (job && (job.phase === 'success' || job.phase === 'failure')) break;
            if (job) {
              startedAt = job.startedAt || startedAt;
              lastRegistry = job.registry || lastRegistry;
              showUpdateOverlay({ phase: job.phase || 'starting', target: job.target || target, registry: lastRegistry, startedAt });
            }
            await updateSleep(900);
            let next = null;
            try { next = await fetchUpdateStatus(); transientErrors = 0; }
            catch (error) {
              transientErrors++;
              if (transientErrors < 4) continue;
              showUpdateOverlay({ phase: 'confirming', target, registry: lastRegistry, startedAt });
              const confirmed = await confirmUpdateOutcome(target, lastRegistry, startedAt);
              if (confirmed && confirmed.ok) { installed = confirmed.installed; succeeded = true; } else failure = new Error(confirmed && confirmed.error || tr('更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。'));
              break;
            }
            if (next) { job = next; continue; }
            showUpdateOverlay({ phase: 'confirming', target, registry: lastRegistry, startedAt });
            const confirmed = await confirmUpdateOutcome(target, lastRegistry, startedAt);
            if (confirmed && confirmed.ok) { installed = confirmed.installed; succeeded = true; } else failure = new Error(confirmed && confirmed.error || tr('更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。'));
            break;
          }
          if (job && job.phase === 'success') { installed = job.installed || job.target || target; succeeded = true; }
          else if (job && job.phase === 'failure') { failure = new Error(job.error || tr('更新没有完成。')); failure.code = job.errorCode || 'UPDATE_FAILED'; }
          if (succeeded) {
            updateInfoAt = 0; updateInfoPromise = null;
            showUpdateOverlay({ phase: 'success', target, installed });
            try { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('wvc-plugin-updated', { detail: installed })); } catch {}
            return { ok: true, version: installed, error: '' };
          }
          showUpdateOverlay({ phase: 'failure', target, registry: lastRegistry, message: failure && failure.message || tr('更新没有完成。') });
          return { ok: false, version: '', error: failure && failure.message || '' };
        } finally { activeUpdate = null; }
      })();
      return activeUpdate;
    }
    async function runPluginUpdate(targetVersion, registry) {
      if (activeUpdate) return activeUpdate;
      const target = String(targetVersion || '');
      lastUpdateTarget = target;
      let started;
      try { started = await api('update.apply', { version: target, registry: String(registry || '') }); }
      catch (error) { showUpdateOverlay({ phase: 'failure', target, message: error && error.message || tr('更新没有完成。') }); return { ok: false, version: '', error: error && error.message || '' }; }
      if (started && started.job) return followUpdateJob(started.job, target);
      if (started && started.updated) {
        const installed = String(started.version || target);
        updateInfoAt = 0; updateInfoPromise = null;
        showUpdateOverlay({ phase: 'success', target, installed });
        try { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('wvc-plugin-updated', { detail: installed })); } catch {}
        return { ok: true, version: installed, error: '' };
      }
      showUpdateOverlay({ phase: 'failure', target, message: tr('更新没有完成。') });
      return { ok: false, version: '', error: tr('更新没有完成。') };
    }
    async function resumeUpdateJob() {
      if (activeUpdate) return activeUpdate;
      try { const status = await api('update.status'); const job = status && status.job; if (job && isUpdatePhaseActive(job.phase)) return followUpdateJob(job, job.target); } catch {}
      return null;
    }
    function VersionStatus({ compact }) {
      useLocaleRevision();
      const [info, setInfo] = useState(null); const [currentVersion, setCurrentVersion] = useState(''); const [busy, setBusy] = useState(false); const [note, setNote] = useState('');
      useEffect(() => {
        let cancelled = false;
        const refreshVersion = () => {
          api('update.current').then(result => { if (!cancelled && result && result.version) setCurrentVersion(String(result.version)); }).catch(() => {});
        };
        const applyUpdated = (event) => {
          const version = event && event.detail ? String(event.detail) : '';
          if (version) {
            setCurrentVersion(version); setNote(tr('更新成功'));
            setInfo(previous => previous ? Object.assign({}, previous, { current: version, latest: version, updateAvailable: false }) : previous);
          }
          updateInfoAt = 0; updateInfoPromise = null;
          loadUpdateInfo(true).then(value => { if (!cancelled) setInfo(value); });
        };
        refreshVersion();
        loadUpdateInfo(false).then(value => { if (!cancelled) { setInfo(value); if (value && value.current) setCurrentVersion(previous => previous || String(value.current)); } });
        resumeUpdateJob();
        if (typeof window !== 'undefined') { window.addEventListener('focus', refreshVersion); window.addEventListener('wvc-plugin-updated', applyUpdated); }
        if (typeof document !== 'undefined') document.addEventListener('visibilitychange', refreshVersion);
        const timer = setInterval(refreshVersion, 15000);
        return () => { cancelled = true; clearInterval(timer); if (typeof window !== 'undefined') { window.removeEventListener('focus', refreshVersion); window.removeEventListener('wvc-plugin-updated', applyUpdated); } if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', refreshVersion); };
      }, []);
      async function runUpdate(event) {
        if (event) { try { event.preventDefault(); event.stopPropagation(); } catch {} }
        if (busy || !info || !info.updateAvailable) return;
        setBusy(true); setNote('');
        try {
          const outcome = await runPluginUpdate(info.latest, info.registry);
          if (outcome && outcome.ok) {
            setCurrentVersion(outcome.version || info.latest);
            setInfo(Object.assign({}, info, { current: outcome.version || info.latest, latest: outcome.version || info.latest, updateAvailable: false }));
            setNote(tr('更新成功'));
          } else setNote(outcome && outcome.error || tr('更新失败'));
        } catch (error) { showUpdateOverlay({ phase: 'failure', target: info.latest, message: error && error.message || String(error) }); setNote(error && error.message || String(error)); }
        finally { setBusy(false); }
      }
      const current = currentVersion || (info && info.current) || '';
      if (compact) {
        return h(React.Fragment, null,
          h('small', { className: 'wvc-nav-version' }, current),
          info && info.updateAvailable ? h('span', { className: 'wvc-nav-update', role: 'button', tabIndex: 0, title: info.updatable ? (tr('通过 DSH 更新到 {version}', { version: info.latest }) + (info.registry ? ' · ' + updateRegistryLabel(info.registry) : '')) : (info.reason || tr('有可用更新')), onClick: runUpdate, onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') runUpdate(event); } }, busy ? tr('更新中…') : tr('可更新')) : null,
          note ? h('small', { className: 'wvc-nav-version', title: note }, tr('更新提示')) : null
        );
      }
      return h('div', { className: 'wvc-version-row' },
        h('div', { className: 'wvc-version-main' },
          h('span', null, tr('当前版本')), h('strong', null, current),
          info && info.updateAvailable ? h('span', { className: 'wvc-update-pill' }, tr('可更新 → {version}', { version: info.latest })) : null,
          note ? h('span', null, note) : null
        ),
        info && info.updateAvailable ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--primary', disabled: busy, onClick: runUpdate }, busy ? tr('更新中…') : (info.updatable ? tr('可更新') : tr('可更新（需市场安装）'))) : (info && info.reason && !info.updateAvailable ? h('span', { className: 'wvc-muted', style: { fontSize: 12 } }, info.reason) : null)
      );
    }
    function NavLabel() { useLocaleRevision(); return h('span', { className: 'wvc-nav-label' }, h('span', null, tr('鲸语来电')), h(VersionStatus, { compact: true })); }
    function computeNotificationMutes({ enabled, whaleIds, currentMuted, managed }) {
      const current = Array.isArray(currentMuted) ? currentMuted.filter(id => typeof id === 'string' && id) : [];
      const previousManaged = Array.isArray(managed) ? managed.filter(id => typeof id === 'string' && id) : [];
      const base = current.filter(id => previousManaged.indexOf(id) === -1);
      if (!enabled) return { next: base.slice(0, 200), managed: [] };
      const wanted = Array.from(new Set((Array.isArray(whaleIds) ? whaleIds : []).filter(id => typeof id === 'string' && id))).slice(0, 200);
      const added = wanted.filter(id => base.indexOf(id) === -1);
      const next = Array.from(new Set(base.concat(added))).slice(0, 200);
      return { next, managed: added };
    }
    function NotificationGuard({ sessions }) {
      const [enabled, setEnabled] = useState(true);
      const subscribe = useCallback(listener => sessions.list.subscribe(listener), [sessions]);
      const getSnapshot = useCallback(() => sessions.list.getSnapshot(), [sessions]);
      const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
      useEffect(() => {
        let cancelled = false;
        api('bootstrap', { includeSessions: false }).then(value => { if (!cancelled) setEnabled(!(value && value.settings && value.settings.interceptNotifications === false)); }).catch(() => {});
        const onSaved = event => { try { const next = event && event.detail && event.detail.settings && event.detail.settings.interceptNotifications; if (typeof next === 'boolean') setEnabled(next); } catch {} };
        window.addEventListener('wvc-settings-saved', onSaved);
        return () => { cancelled = true; window.removeEventListener('wvc-settings-saved', onSaved); };
      }, []);
      const whaleKey = useMemo(() => {
        try { const snap = snapshot || {}; const byId = snap.byId || {}; return Object.values(byId).filter(item => item && item.projectionValues && item.projectionValues.agentPreset === 'whale-voice-call').map(item => item.id).filter(Boolean).sort().join(','); } catch { return ''; }
      }, [snapshot]);
      useEffect(() => {
        let stopped = false; const managedKey = 'whaleVoiceCall.notifyManaged';
        const readManaged = () => { try { const raw = JSON.parse(localStorage.getItem(managedKey) || '[]'); return Array.isArray(raw) ? raw.filter(id => typeof id === 'string') : []; } catch { return []; } };
        const writeManaged = list => { try { if (list && list.length) localStorage.setItem(managedKey, JSON.stringify(list)); else localStorage.removeItem(managedKey); } catch {} };
        const sync = () => {
          if (stopped) return; const bridge = window.__dshNotifyMe; if (!bridge || typeof bridge.setConfig !== 'function') return;
          let current = []; try { const config = bridge.config || {}; current = Array.isArray(config.mutedSessions) ? config.mutedSessions : []; } catch { return; }
          const managed = readManaged(); const whaleIds = whaleKey ? whaleKey.split(',') : [];
          const calc = computeNotificationMutes({ enabled, whaleIds, currentMuted: current, managed });
          const changed = calc.next.length !== current.length || calc.next.some((id, index) => id !== current[index]);
          const managedChanged = calc.managed.length !== managed.length || calc.managed.some((id, index) => id !== managed[index]);
          if (changed) { try { bridge.setConfig({ mutedSessions: calc.next }); } catch {} }
          if (managedChanged) writeManaged(calc.managed);
        };
        sync();
        const timer = setInterval(sync, 1200);
        const onFocus = () => sync(); window.addEventListener('focus', onFocus); document.addEventListener('visibilitychange', onFocus);
        return () => { stopped = true; clearInterval(timer); window.removeEventListener('focus', onFocus); document.removeEventListener('visibilitychange', onFocus); };
      }, [enabled, whaleKey]);
      return null;
    }

    function phoneAccessLink(phoneAccess) {
      if (!phoneAccess) return '';
      const httpsUrl = phoneAccess.httpsUrl ? String(phoneAccess.httpsUrl) : '';
      const lanUrl = phoneAccess.lanUrl ? String(phoneAccess.lanUrl) : '';
      return httpsUrl || lanUrl;
    }
    async function copyTextToClipboard(text, environment) {
      const target = environment || (typeof window !== 'undefined' ? window : globalThis);
      let copied = false;
      try {
        const navigatorObject = target && target.navigator;
        if (navigatorObject && navigatorObject.clipboard && typeof navigatorObject.clipboard.writeText === 'function') { await navigatorObject.clipboard.writeText(text); copied = true; }
      } catch {}
      if (copied) return true;
      try {
        const documentObject = target && target.document;
        if (!documentObject || !documentObject.body || typeof documentObject.createElement !== 'function') return false;
        const area = documentObject.createElement('textarea');
        area.value = text; if (typeof area.setAttribute === 'function') area.setAttribute('readonly', '');
        if (area.style) { area.style.position = 'fixed'; area.style.top = '-1000px'; area.style.opacity = '0'; }
        documentObject.body.appendChild(area);
        if (typeof area.select === 'function') area.select();
        if (typeof area.setSelectionRange === 'function') area.setSelectionRange(0, text.length);
        copied = typeof documentObject.execCommand === 'function' ? documentObject.execCommand('copy') : false;
        documentObject.body.removeChild(area);
      } catch {}
      return Boolean(copied);
    }
    function SettingsPage() {
      useLocaleRevision();
      const [boot, setBoot] = useState(null); const [sessions, setSessions] = useState([]); const [draft, setDraft] = useState(null);
      const [loading, setLoading] = useState(true); const [loadError, setLoadError] = useState(''); const [tab, setTab] = useState('call');
      const [notice, setNotice] = useState(''); const [saveError, setSaveError] = useState(''); const [saving, setSaving] = useState(false); const [refreshing, setRefreshing] = useState(false); const [cardBusy, setCardBusy] = useState(false);
      const [memLoaded, setMemLoaded] = useState(false); const [memLoading, setMemLoading] = useState(false); const [memSaving, setMemSaving] = useState(false); const [memPath, setMemPath] = useState(''); const [memContent, setMemContent] = useState(''); const [memHash, setMemHash] = useState(''); const [memExists, setMemExists] = useState(false); const [memAutoCount, setMemAutoCount] = useState(0);
      const [deploying, setDeploying] = useState(false); const [deployAttempted, setDeployAttempted] = useState(false); const [deployError, setDeployError] = useState(''); const [phoneInstalling, setPhoneInstalling] = useState(false);
      const [pocketLive, setPocketLive] = useState(null); const [pocketLoading, setPocketLoading] = useState(false); const [pocketError, setPocketError] = useState('');
      const [chatOptimize, setChatOptimize] = useState({ installed: false, version: '', packageName: '', job: null });
      const [chatOptDialog, setChatOptDialog] = useState(''); const [chatOptConfirm, setChatOptConfirm] = useState(''); const [chatOptInstalling, setChatOptInstalling] = useState(false); const [chatOptJob, setChatOptJob] = useState(null); const [chatOptError, setChatOptError] = useState('');
      const [resetMemoryOpen, setResetMemoryOpen] = useState(false); const [resettingMemory, setResettingMemory] = useState(false);
      const [ttsReasonOpen, setTtsReasonOpen] = useState(false); const [ttsRecheckNote, setTtsRecheckNote] = useState(''); const [personaRestoring, setPersonaRestoring] = useState(false);
      const [workspacesOpen, setWorkspacesOpen] = useState(false); const [workspaces, setWorkspaces] = useState([]); const [workspacesLoading, setWorkspacesLoading] = useState(false); const [workspacesError, setWorkspacesError] = useState('');
      const [pendingWorkspace, setPendingWorkspace] = useState(null); const [creatingWhale, setCreatingWhale] = useState(false); const [createWhaleError, setCreateWhaleError] = useState('');
      const [restoreModes, setRestoreModes] = useState([]); const [restoreSessionId, setRestoreSessionId] = useState(''); const [restoreTarget, setRestoreTarget] = useState(''); const [restoringMode, setRestoringMode] = useState(false);
      const previewAudioRef = useRef(null);
      const [styleSamples, setStyleSamples] = useState(null); const [styleSamplesError, setStyleSamplesError] = useState(''); const [styleSamplesLoading, setStyleSamplesLoading] = useState(false);
      const [deleteTarget, setDeleteTarget] = useState(''); const [deleting, setDeleting] = useState(false); const [cardIndex, setCardIndex] = useState(0);
      const cardsTrackRef = useRef(null);
      const cardCount = boot && Array.isArray(boot.cards) ? boot.cards.length : 0;
      const liveSpeechPhase = deploymentPhase(boot && boot.speech);
      const liveSpeechBusy = DEPLOY_BUSY_PHASES.includes(liveSpeechPhase);
      const liveSpeechReady = Boolean(boot && boot.speech && boot.speech.ready);
      const liveTtsReady = Boolean(boot && boot.tts && boot.tts.ready);
      const phoneAccess = boot && boot.phoneAccess ? boot.phoneAccess : null;
      const noticeTimer = useRef(null);
      useEffect(() => () => clearTimeout(noticeTimer.current), []);
      useEffect(() => () => { try { if (previewAudioRef.current) previewAudioRef.current.pause(); } catch {} }, []);
      function flash(message) { setNotice(message); clearTimeout(noticeTimer.current); noticeTimer.current = setTimeout(() => setNotice(''), 3500); }
      function previewHangupSound() {
        try {
          const name = draft && draft.hangupSound === 'glass' ? 'glass' : 'wood';
          if (previewAudioRef.current) { try { previewAudioRef.current.pause(); } catch {} }
          const audio = new Audio(hangupSoundUrl(name)); audio.preload = 'auto'; previewAudioRef.current = audio;
          const play = audio.play(); if (play && typeof play.catch === 'function') play.catch(() => {});
        } catch {}
      }
      async function loadEverything() {
        setLoading(true); setLoadError(''); setNotice(''); setSaveError(''); setDeployError(''); setDeployAttempted(false); setDeploying(false); setTtsReasonOpen(false); setWorkspacesOpen(false); setPendingWorkspace(null); setCreateWhaleError('');
        try {
          const results = await Promise.all([api('bootstrap', { includeSessions: false }), api('sessions.list'), api('chatOptimize.status').catch(() => null), api('modes.list').catch(() => null)]); const value = results[0]; const listed = results[1];
          setBoot(Object.assign({}, value, { lastSessionsRefreshAt: sessionListRefreshedAt(listed) || value.lastSessionsRefreshAt || 0 }));
          setSessions(sessionListItems(listed)); setDraft(cloneSettings(value.settings)); setMemPath(value.settings.memoryPath); setMemLoaded(false);
          if (results[2]) setChatOptimize(results[2]);
          if (results[3]) applyRestoreModes(results[3]);
        }
        catch (error) { setLoadError(error && error.message || String(error)); } finally { setLoading(false); }
      }
      useEffect(() => { loadEverything(); }, []);
      useEffect(() => {
        if (loading || !boot || !restoreSessionId) return;
        if (!(sessions || []).some(item => item.id === restoreSessionId && item.preset === 'whale-voice-call')) setRestoreSessionId('');
      }, [sessions, restoreSessionId, loading, boot]);
      useEffect(() => {
        if (tab !== 'phone') return undefined;
        let cancelled = false;
        refreshPocketStatus(false);
        const timer = setInterval(() => { if (!cancelled) refreshPocketStatus(true); }, 5000);
        return () => { cancelled = true; clearInterval(timer); };
      }, [tab]);
      useEffect(() => {
        const timer = setInterval(() => { api('chatOptimize.status').then(value => { if (value) setChatOptimize(value); }).catch(() => {}); }, 10000);
        return () => clearInterval(timer);
      }, []);
      useEffect(() => { if (tab === 'memory' && boot && !memLoaded && !memLoading) loadMemory(memPath || boot.settings.memoryPath); }, [tab, boot]);
      useEffect(() => {
        if (tab !== 'cards' || styleSamples || styleSamplesLoading || styleSamplesError) return;
        setStyleSamplesLoading(true);
        api('cards.preview').then(result => setStyleSamples(result && Array.isArray(result.styles) ? result.styles : []))
          .catch(error => setStyleSamplesError(error && error.message || String(error)))
          .finally(() => setStyleSamplesLoading(false));
      }, [tab, styleSamples, styleSamplesLoading, styleSamplesError]);
      useEffect(() => {
        if (tab !== 'cards') return undefined;
        const timer = setTimeout(() => { const node = cardsTrackRef.current; if (!node) return; node.scrollLeft = node.scrollWidth; setCardIndex(Math.max(0, cardCount - 1)); }, 40);
        return () => clearTimeout(timer);
      }, [tab, cardCount]);
      useEffect(() => {
        if (!deploying && !liveSpeechBusy) return undefined;
        let cancelled = false; let timer = null; let quietAttempts = 0;
        let lastStatusJson = '';
        try { lastStatusJson = JSON.stringify({ speech: boot && boot.speech || null, tts: boot && boot.tts || null }); } catch { lastStatusJson = ''; }
        function clearTimer() { if (timer) { clearTimeout(timer); timer = null; } }
        function schedule(delay) {
          if (cancelled || deployPollingPaused()) return;
          clearTimer(); timer = setTimeout(pollDeploy, delay);
        }
        async function pollDeploy() {
          timer = null; if (cancelled || deployPollingPaused()) return;
          try {
            const status = await api('deploy.status'); if (cancelled) return;
            let nextStatusJson = '';
            try { nextStatusJson = JSON.stringify({ speech: status.speech || null, tts: status.tts || null }); } catch { nextStatusJson = ''; }
            const changed = nextStatusJson !== lastStatusJson; lastStatusJson = nextStatusJson;
            if (changed) setBoot(previous => previous ? Object.assign({}, previous, { speech: status.speech || previous.speech, tts: status.tts || previous.tts }) : previous);
            setDeployError('');
            const phase = status.speech && deploymentPhase(status.speech);
            if (status.speech && status.speech.ready) { setDeploying(false); setDeployAttempted(false); flash(tr('本地语音模型已就绪')); return; }
            if (['failed', 'cancelled', 'unavailable', 'missing'].includes(phase)) { setDeploying(false); return; }
            if (phase === 'unprepared') { quietAttempts++; if (quietAttempts >= 6) { setDeployError(tr('部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。')); setDeploying(false); return; } }
            else quietAttempts = 0;
          } catch (error) { if (!cancelled) { setDeployError(error && error.message || tr('读取部署进度失败')); setDeploying(false); return; } }
          schedule(DEPLOY_POLL_INTERVAL_MS);
        }
        function onVisibilityChange() {
          if (cancelled) return;
          if (deployPollingPaused()) { clearTimer(); return; }
          if (!timer) schedule(0);
        }
        if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('visibilitychange', onVisibilityChange);
        schedule(0);
        return () => { cancelled = true; clearTimer(); if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') document.removeEventListener('visibilitychange', onVisibilityChange); };
      }, [deploying, liveSpeechPhase]);
      useEffect(() => { if (liveTtsReady) { setTtsReasonOpen(false); setTtsRecheckNote(''); } }, [liveTtsReady]);
      function patchDraft(patch) { setDraft(value => value ? Object.assign({}, value, patch) : value); }
      function patchLive2d(patch) { setDraft(value => value ? Object.assign({}, value, { live2d: Object.assign({}, value.live2d || {}, patch) }) : value); }
      function patchPersona(key, value) { setDraft(current => current ? Object.assign({}, current, { persona: Object.assign({}, current.persona, { [key]: value }) }) : current); }
      function applyRestoreModes(result) {
        const list = Array.isArray(result) ? result : (result && Array.isArray(result.items) ? result.items : []);
        setRestoreModes(list);
        setRestoreTarget(current => {
          if (current && list.some(item => item.id === current)) return current;
          const preferred = list.find(item => item.isDefault) || list.find(item => item.id === 'ptc') || list.find(item => item.id === 'standard') || list[0];
          return preferred ? preferred.id : '';
        });
      }
      function restoreModeLabel(mode) {
        const id = String(mode && mode.id || '');
        const builtin = { standard: tr('传统模式'), chat: tr('聊天模式'), ptc: tr('智能体模式'), minimal: tr('极简模式') };
        const name = String(mode && mode.name || builtin[id] || id);
        return name && id && name !== id ? name + ' (' + id + ')' : (name || id);
      }
      function applySettingsResult(result) {
        setBoot(previous => previous ? Object.assign({}, previous, { settings: result.settings, live2d: result.live2d || previous.live2d, memory: result.memory || previous.memory, speech: result.speech || previous.speech, tts: result.tts || previous.tts, activeCall: result.activeCall === undefined ? previous.activeCall : result.activeCall, personaUndoAvailable: typeof result.personaUndoAvailable === 'boolean' ? result.personaUndoAvailable : previous.personaUndoAvailable, defaultPersonaPrompt: typeof result.defaultPersonaPrompt === 'string' ? result.defaultPersonaPrompt : previous.defaultPersonaPrompt, cards: Array.isArray(result.cards) ? result.cards : previous.cards, lastSessionsRefreshAt: result.lastSessionsRefreshAt || previous.lastSessionsRefreshAt }) : previous);
        setDraft(cloneSettings(result.settings));
        if (result.selectedSession) setSessions(list => { const exists = list.some(item => item.id === result.selectedSession.id); return exists ? list.map(item => item.id === result.selectedSession.id ? Object.assign({}, item, result.selectedSession) : item) : [result.selectedSession].concat(list); });
      }
      async function saveSettings(patch, message) {
        if (saving) return; setSaving(true); setSaveError('');
        try { const result = await api('settings.save', patch); applySettingsResult(result); try { window.dispatchEvent(new CustomEvent('wvc-settings-saved', { detail: { settings: result.settings } })); } catch {} flash(message || tr('设置已保存')); }
        catch (error) { setNotice(''); setSaveError(error && error.message || String(error)); } finally { setSaving(false); }
      }
      async function refreshSessions() {
        setRefreshing(true); setSaveError('');
        try {
          const [listed, modeResult] = await Promise.all([api('sessions.list'), api('modes.list').catch(() => null)]);
          setSessions(sessionListItems(listed));
          if (modeResult) applyRestoreModes(modeResult);
          const refreshedAt = sessionListRefreshedAt(listed);
          if (refreshedAt) setBoot(previous => previous ? Object.assign({}, previous, { lastSessionsRefreshAt: refreshedAt }) : previous);
        } catch (error) { setSaveError(error && error.message || String(error)); }
        finally { setRefreshing(false); }
      }
      async function restoreSelectedSessionMode() {
        if (restoringMode || !restoreSessionId || !restoreTarget) return;
        setRestoringMode(true); setSaveError(''); setNotice('');
        try {
          const result = await api('mode.restore', { sessionId: restoreSessionId, agentPreset: restoreTarget });
          const preset = result && result.preset || restoreTarget;
          const mode = restoreModes.find(item => item.id === preset) || { id: preset };
          const label = restoreModeLabel(mode);
          const effortRaw = result && result.reasoningEffort ? String(result.reasoningEffort) : '';
          const effort = effortRaw ? effortRaw.charAt(0).toUpperCase() + effortRaw.slice(1) : '';
          if (effort) flash(tr('已恢复为 {mode}，思考等级已解除锁定并调回 {effort}', { mode: label, effort }));
          else flash(tr('已恢复为 {mode}，思考等级已解除锁定', { mode: label }));
          setRestoreSessionId('');
          await refreshSessions();
        } catch (error) { setNotice(''); setSaveError(error && error.message || String(error)); }
        finally { setRestoringMode(false); }
      }
      async function openNewSession() {
        if (creatingWhale) return;
        setWorkspacesOpen(true); setPendingWorkspace(null); setWorkspacesError(''); setCreateWhaleError(''); setWorkspacesLoading(true);
        try { const result = await api('workspaces.list'); setWorkspaces(result && Array.isArray(result.items) ? result.items : []); }
        catch (error) { setWorkspacesError(error && error.message || String(error)); }
        finally { setWorkspacesLoading(false); }
      }
      function closeNewSession() {
        if (creatingWhale) return;
        setWorkspacesOpen(false); setPendingWorkspace(null); setCreateWhaleError(''); setWorkspacesError('');
      }
      function chooseWorkspace(workspace) { setPendingWorkspace(workspace); setCreateWhaleError(''); }
      async function confirmCreateWhale() {
        if (creatingWhale || !pendingWorkspace) return;
        setCreatingWhale(true); setCreateWhaleError(''); setSaveError('');
        try {
          const result = await api('sessions.createWhale', { workspaceId: pendingWorkspace.id });
          applySettingsResult(result);
          setWorkspacesOpen(false); setPendingWorkspace(null);
          await refreshSessions();
          if (result.warning) setNotice(result.warning);
          else flash(result.promptAccepted ? tr('已新建鲸语来电会话并发送 Hi') : tr('已新建鲸语来电会话'));
        } catch (error) { setCreateWhaleError(error && error.message || String(error)); }
        finally { setCreatingWhale(false); }
      }
      async function startDeploy() {
        if (deploying) return;
        setDeployError(''); setSaveError(''); setDeployAttempted(true); setDeploying(true);
        try {
          const result = await api('deploy.start');
          setBoot(previous => previous ? Object.assign({}, previous, { speech: result.speech || previous.speech, tts: result.tts || previous.tts }) : previous);
          if (result.alreadyReady || (result.speech && result.speech.ready)) { setDeploying(false); setDeployAttempted(false); flash(tr('本地语音模型已就绪')); }
        } catch (error) { setDeploying(false); setDeployError(error && error.message || tr('无法启动本地语音模型部署')); }
      }
      async function refreshPocketStatus(silent) {
        if (!silent) setPocketLoading(true);
        setPocketError('');
        try {
          const host = await api('phoneAccess.status');
          setBoot(previous => previous ? Object.assign({}, previous, { phoneAccess: host }) : previous);
          let live = null;
          if (host && host.installed) { try { live = await fetchPocketStatus(); } catch (error) { live = null; } }
          setPocketLive(live);
          return host;
        } catch (error) { setPocketError(error && error.message || String(error)); return null; }
        finally { if (!silent) setPocketLoading(false); }
      }
      async function installPhoneAccess() {
        if (phoneInstalling) return; setPhoneInstalling(true); setNotice(''); setSaveError('');
        try {
          const result = await api('phoneAccess.install');
          if (result && result.fallbackUrl) { try { window.open(result.fallbackUrl, '_blank', 'noopener,noreferrer'); } catch {} flash(tr('已打开 dsh-pocket 最新版下载页')); return; }
          setBoot(previous => previous ? Object.assign({}, previous, { phoneAccess: result }) : previous);
          flash(result && result.restartRequired ? tr('dsh-pocket 已下载，重启 DSH 后生效') : tr('dsh-pocket 已下载，手机访问已就绪'));
          await refreshPocketStatus(true);
        } catch (error) { setSaveError(tr('下载 dsh-pocket 失败：{reason}', { reason: error && error.message || String(error) })); }
        finally { setPhoneInstalling(false); }
      }
      async function copyPocketLink(link) {
        const value = String(link || '');
        if (!value) { flash(tr('手机 HTTPS 入口还在准备，请稍后再试')); return; }
        const copied = await copyTextToClipboard(value);
        flash(copied ? tr('已复制链接') : tr('复制失败，请手动复制下面的手机访问链接'));
      }
      async function refreshChatOptimize() {
        try { const status = await api('chatOptimize.status'); if (status) setChatOptimize(status); return status; } catch { return null; }
      }
      function openChatOptimize() {
        setChatOptConfirm(''); setChatOptError(''); setChatOptJob(null);
        refreshChatOptimize();
        if (chatOptimize && chatOptimize.installed) { setChatOptDialog('installed'); return; }
        setChatOptDialog('warning');
      }
      async function runChatOptimizeInstall() {
        if (chatOptInstalling) return;
        if (String(chatOptConfirm || '').trim() !== '我清楚我在做什么') return;
        setChatOptInstalling(true); setChatOptError('');
        try {
          const started = await api('chatOptimize.install', { confirmText: chatOptConfirm });
          if (started && started.alreadyInstalled) { await refreshChatOptimize(); setChatOptDialog('installed'); return; }
          let job = started && started.job ? started.job : null; setChatOptJob(job);
          let failure = '';
          for (let i = 0; i < 240; i++) {
            if (job && job.phase === 'success') break;
            if (job && job.phase === 'failure') { failure = job.error || tr('安装失败'); break; }
            await new Promise(resolve => setTimeout(resolve, 900));
            let status = null;
            try { status = await api('chatOptimize.status'); } catch (error) { if (i > 4) { failure = error && error.message || String(error); break; } continue; }
            if (status) { setChatOptimize(status); if (status.job) { job = status.job; setChatOptJob(job); } if (status.installed) { job = { phase: 'success', installedVersion: status.version || '' }; break; } }
          }
          if (!failure && job && job.phase === 'success') {
            const status = await refreshChatOptimize();
            if (status && status.installed) { setChatOptDialog('installed'); setChatOptConfirm(''); flash(tr('安装成功')); }
            else setChatOptError(tr('安装后未检测到 dsh-purge，请刷新插件列表或重启 DSH。'));
          } else {
            setChatOptError(failure || (job && job.error) || tr('安装失败'));
          }
        } catch (error) { setChatOptError(error && error.message || String(error)); }
        finally { setChatOptInstalling(false); setChatOptJob(null); }
      }
      async function toggleTtsReason() {
        if (ttsReasonOpen) { setTtsReasonOpen(false); setTtsRecheckNote(''); return; }
        setTtsReasonOpen(true); setTtsRecheckNote('');
        try { const status = await api('deploy.status'); setBoot(previous => previous ? Object.assign({}, previous, { speech: status.speech || previous.speech, tts: status.tts || previous.tts }) : previous); } catch {}
      }
      async function recheckCloud() {
        setTtsRecheckNote('');
        try {
          const status = await api('deploy.status');
          setBoot(previous => previous ? Object.assign({}, previous, { speech: status.speech || previous.speech, tts: status.tts || previous.tts }) : previous);
          if (status.tts && status.tts.ready) { setTtsReasonOpen(false); flash(tr('DeepSeek 云端合成已就绪')); }
          else setTtsRecheckNote(tr('已重新检查，仍未检测到可用的 DeepSeek 云端凭据。'));
        } catch (error) { setTtsRecheckNote(tr('重新检查失败：{reason}', { reason: error && error.message || String(error) })); }
      }
      function restoreDefaultPersona() {
        if (saving || personaRestoring) return;
        const prompt = typeof boot.defaultPersonaPrompt === 'string' ? boot.defaultPersonaPrompt : '';
        setDraft(current => current ? Object.assign({}, current, { persona: Object.assign({}, current.persona, { prompt, colloquial: true }) }) : current);
        flash(tr('已填入默认人设，点“保存人设”后生效'));
      }
      async function restorePreviousPersona() {
        if (saving || personaRestoring || !boot.personaUndoAvailable) return;
        setPersonaRestoring(true); setSaveError('');
        try {
          const result = await api('persona.restorePrevious');
          setDraft(current => current ? Object.assign({}, current, { persona: Object.assign({}, current.persona, { prompt: result.prompt || '' }) }) : current);
          setBoot(previous => previous ? Object.assign({}, previous, { personaUndoAvailable: false }) : previous);
          flash(tr('已填入上一版人设，点“保存人设”后生效'));
        } catch (error) { setSaveError(error && error.message || String(error)); } finally { setPersonaRestoring(false); }
      }
      async function loadMemory(pathValue) { setMemLoading(true); setSaveError(''); try { const result = await api('memory.read', { path: pathValue || undefined }); setMemPath(result.path); setMemContent(result.content); setMemHash(result.baseHash); setMemExists(Boolean(result.exists)); setMemAutoCount(result.autoEntries || 0); setMemLoaded(true); } catch (error) { setSaveError(error && error.message || String(error)); setMemLoaded(true); } finally { setMemLoading(false); } }
      async function saveMemory() { if (memSaving) return; setMemSaving(true); setSaveError(''); try { const result = await api('memory.save', { path: memPath, content: memContent, baseHash: memHash }); setMemContent(result.content); setMemHash(result.baseHash); setMemPath(result.path); setMemExists(true); setMemAutoCount(result.autoEntries || 0); setBoot(previous => { if (!previous) return previous; const next = Object.assign({}, previous); next.settings = Object.assign({}, previous.settings, { memoryPath: result.path }); next.memory = Object.assign({}, previous.memory, { path: result.path, exists: true, bytes: new TextEncoder().encode(result.content).length, autoEntries: result.autoEntries || 0, undoAvailable: false }); return next; }); setDraft(current => current ? Object.assign({}, current, { memoryPath: result.path }) : current); flash(tr('记忆已保存')); } catch (error) { if (error && error.code === 'MEMORY_CONFLICT' && error.extra) { setMemContent(error.extra.content || ''); setMemHash(error.extra.baseHash || ''); setMemPath(error.extra.path || memPath); setMemLoaded(true); } setNotice(''); setSaveError(error && error.message || String(error)); } finally { setMemSaving(false); } }
      async function undoMemory() { if (memSaving) return; setMemSaving(true); setSaveError(''); try { const result = await api('memory.undo'); setMemContent(result.content); setMemHash(result.baseHash); setMemPath(result.path); setMemAutoCount(result.autoEntries || 0); setBoot(previous => previous ? Object.assign({}, previous, { memory: Object.assign({}, previous.memory, { undoAvailable: false, autoEntries: result.autoEntries || 0, path: result.path }) }) : previous); flash(tr('已撤销最近一次自动记忆更新')); } catch (error) { setSaveError(error && error.message || String(error)); } finally { setMemSaving(false); } }
      function openResetMemory() { if (memSaving || resettingMemory) return; setSaveError(''); setResetMemoryOpen(true); }
      function closeResetMemory() { if (resettingMemory) return; setResetMemoryOpen(false); }
      async function confirmResetMemory() {
        if (resettingMemory) return;
        setResettingMemory(true); setSaveError('');
        try {
          const result = await api('memory.reset', { path: memPath });
          setMemContent(result.content); setMemHash(result.baseHash); setMemPath(result.path); setMemExists(true); setMemAutoCount(result.autoEntries || 0);
          setBoot(previous => { if (!previous) return previous; const next = Object.assign({}, previous); next.settings = Object.assign({}, previous.settings, { memoryPath: result.path }); next.memory = Object.assign({}, previous.memory, { path: result.path, exists: true, bytes: new TextEncoder().encode(result.content).length, autoEntries: result.autoEntries || 0, undoAvailable: false }); return next; });
          setDraft(current => current ? Object.assign({}, current, { memoryPath: result.path }) : current);
          setResetMemoryOpen(false);
          flash(tr('记忆已恢复默认'));
        } catch (error) { setResetMemoryOpen(false); setSaveError(error && error.message || String(error)); }
        finally { setResettingMemory(false); }
      }
      async function generateTodayCard() { setCardBusy(true); setSaveError(''); try { await api('cards.generate', {}); const cards = await api('cards.list'); setBoot(previous => previous ? Object.assign({}, previous, { cards }) : previous); flash(tr('今日卡片已生成')); } catch (error) { setNotice(''); setSaveError(error && error.message || String(error)); } finally { setCardBusy(false); } }
      function selectCardStyle(styleId) { setDraft(current => current ? Object.assign({}, current, { cards: Object.assign({}, current.cards, { style: styleId }) }) : current); }
      function retryStyleSamples() { setStyleSamplesError(''); }
      function syncCardIndex() {
        const node = cardsTrackRef.current; if (!node) return;
        const slides = Array.from(node.querySelectorAll('.wvc-card-slide')); if (!slides.length) { setCardIndex(0); return; }
        let best = 0, bestDist = Infinity;
        slides.forEach((slide, index) => { const dist = Math.abs(slide.offsetLeft - node.scrollLeft); if (dist < bestDist) { bestDist = dist; best = index; } });
        setCardIndex(best);
      }
      function scrollCards(direction) {
        const node = cardsTrackRef.current; if (!node) return;
        const width = node.clientWidth || 320;
        try { node.scrollBy({ left: direction * width, behavior: 'smooth' }); } catch { node.scrollLeft += direction * width; }
      }
      async function confirmDeleteCard() {
        if (deleting || !deleteTarget) return;
        setDeleting(true); setSaveError('');
        const date = deleteTarget;
        try { const result = await api('cards.delete', { date }); setBoot(previous => previous ? Object.assign({}, previous, { cards: Array.isArray(result.cards) ? result.cards : (previous.cards || []).filter(card => card.date !== date) }) : previous); setDeleteTarget(''); flash(tr('卡片已删除')); }
        catch (error) { setDeleteTarget(''); setSaveError(error && error.message || String(error)); }
        finally { setDeleting(false); }
      }
      function changeTab(nextTab) { setSaveError(''); setNotice(''); setTab(nextTab); }
      if (loading) return h('div', { className: 'wvc-settings' }, h('style', null, CSS), h('div', { className: 'wvc-loading' }, Spinner(), tr('正在读取鲸语来电设置…')));
      if (loadError || !boot || !draft) return h('div', { className: 'wvc-settings' }, h('style', null, CSS), h('h2', { className: 'wvc-title' }, tr('鲸语来电')), h('div', { className: 'wvc-retry' }, h('div', { className: 'wvc-banner-error' }, tr('读取设置失败：{reason}', { reason: loadError || tr('未知错误') })), h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: loadEverything }, tr('重试'))));
      const speechReady = liveSpeechReady; const ttsReady = liveTtsReady;
      const speechBusyNow = deploying || liveSpeechBusy;
      const tabs = [['call', tr('通话与声音')], ['memory', tr('记忆')], ['persona', tr('人设')], ['cards', tr('卡片')], ['phone', tr('手机访问')], ['about', tr('关于')]];
      function renderTabs() {
        return h('div', { className: 'wvc-tabs', role: 'tablist', 'aria-label': tr('鲸语来电设置') }, tabs.map(item => h('button', { key: item[0], type: 'button', role: 'tab', 'aria-selected': tab === item[0], className: 'wvc-tab' + (tab === item[0] ? ' wvc-tab--active' : ''), onClick: () => changeTab(item[0]) }, item[1])));
      }
      function renderCallTab() {
        const selectedMissing = draft.sessionId && !(sessions || []).some(item => item.id === draft.sessionId);
        const whaleSessions = (sessions || []).filter(item => item && item.preset === 'whale-voice-call');
        const live2dDraft = draft.live2d || { enabled: true, mobileEnabled: true };
        const live2dStatus = boot.live2d || {};
        const live2dHint = live2dStatus.available
          ? tr('模型「大肥鱼」已就绪{core}', { core: live2dStatus.coreCached ? tr(' · Core 已缓存') : tr(' · Core 将在首次加载时获取') })
          : tr('模型不可用：{reason}', { reason: live2dStatus.error || tr('仓库内模型文件缺失。') });
        return h(React.Fragment, null,
          h('div', { className: 'wvc-save-reminder', role: 'note' }, tr('记得在最下方保存通话设置')),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('选择通话会话')), h('p', { className: 'wvc-hint' }, tr('你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。')))),
            h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-session-select' }, tr('对话会话')),
              h('select', { id: 'wvc-session-select', className: 'wvc-select', value: draft.sessionId || '', onChange: event => patchDraft({ sessionId: event.target.value }) },
                h('option', { value: '' }, tr('— 请选择要通话的会话 —')),
                (sessions || []).map(item => h('option', { key: item.id, value: item.id }, (item.title || tr('未命名会话')) + ' · ' + modelText(item.model) + (item.running ? tr(' · 运行中') : ''))),
                selectedMissing ? h('option', { value: draft.sessionId }, tr('（原会话已不在列表中）') + draft.sessionId) : null
              ),
              selectedMissing ? h('p', { className: 'wvc-hint' }, tr('当前保存的会话不在最新列表中，请重新选择一个会话后再保存。')) : h('p', { className: 'wvc-hint' }, tr('模型请在所选会话中更换'))
            ),
            h('div', { className: 'wvc-inline-actions' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: openNewSession, disabled: creatingWhale }, tr('新建会话')),
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: refreshSessions, disabled: refreshing }, refreshing ? tr('刷新中…') : tr('刷新会话列表')),
              h('span', { className: 'wvc-refresh-time' }, tr('最近刷新：{time}', { time: formatRefreshTime(boot.lastSessionsRefreshAt) })),
              selectedMissing ? h('span', { className: 'wvc-badge wvc-badge--bad' }, h('span', { className: 'wvc-badge__dot' }), tr('需要重新选择')) : null
            )
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('恢复模式')), h('p', { className: 'wvc-hint' }, tr('把已经开始的鲸语来电会话切回其它会话模式；恢复后会解除思考档位锁定并默认调回 Max。鲸语来电模式下仍固定为 off。')))),
            h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-restore-session' }, tr('鲸语来电会话')),
              h('select', { id: 'wvc-restore-session', className: 'wvc-select', value: restoreSessionId, onChange: event => setRestoreSessionId(event.target.value), disabled: restoringMode },
                h('option', { value: '' }, tr('— 请选择鲸语来电会话 —')),
                whaleSessions.map(item => h('option', { key: item.id, value: item.id }, (item.title || tr('未命名会话')) + ' · ' + modelText(item.model) + (item.running ? tr(' · 运行中') : '')))
              ),
              whaleSessions.length ? null : h('p', { className: 'wvc-hint' }, tr('未找到鲸语来电会话'))
            ),
            h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-restore-mode' }, tr('恢复到')),
              h('select', { id: 'wvc-restore-mode', className: 'wvc-select', value: restoreTarget, onChange: event => setRestoreTarget(event.target.value), disabled: restoringMode || !restoreModes.length },
                restoreModes.map(item => h('option', { key: item.id, value: item.id }, restoreModeLabel(item)))
              ),
              restoreModes.length ? null : h('p', { className: 'wvc-hint' }, tr('当前 DSH 没有可恢复的会话模式'))
            ),
            h('div', { className: 'wvc-inline-actions' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: restoringMode || !restoreSessionId || !restoreTarget || !restoreModes.length, onClick: restoreSelectedSessionMode }, restoringMode ? tr('恢复中…') : tr('恢复模式'))
            )
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('声音与语言')), h('p', { className: 'wvc-hint' }, tr('回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。')))),
            h('div', { className: 'wvc-grid2' },
              h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-language-select' }, tr('合成输出的语言')), h('select', { id: 'wvc-language-select', className: 'wvc-select', value: draft.language, onChange: event => patchDraft({ language: event.target.value }) }, (boot.languages || []).map(item => h('option', { key: item.code, value: item.code }, tr(item.label) + (item.code === 'auto' ? '' : ' · ' + item.native)))), h('p', { className: 'wvc-hint' }, tr('若单独选定其中一种语言，则AI仅能回答该限定语言。'))),
              h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-voice-select' }, tr('TA 的声音')), h('select', { id: 'wvc-voice-select', className: 'wvc-select', value: draft.voice, onChange: event => patchDraft({ voice: event.target.value }) }, (boot.voices || []).map(item => h('option', { key: item.id, value: item.id }, tr(item.label)))), h('p', { className: 'wvc-hint' }, tr('DeepSeek 合成目前提供两种音色')))
            ),
            h('div', { className: 'wvc-field', style: { marginTop: 14 } }, h('label', { className: 'wvc-label', htmlFor: 'wvc-nickname' }, tr('TA 怎么称呼你')), h('input', { id: 'wvc-nickname', className: 'wvc-input', value: draft.nickname || '', maxLength: 40, onChange: event => patchDraft({ nickname: event.target.value }), placeholder: tr('留空时提示用“对方”') }), h('p', { className: 'wvc-hint' }, tr('用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。')))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('通话能力')))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('允许联网搜索并打开结果网页')), h('div', { className: 'wvc-row-desc' }, tr('通话与文字模式中仅允许联网搜索和打开结果网页。终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止；文件只能按下方设置只读，不能修改。'))), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(draft.allowSearch), 'aria-label': tr('允许联网搜索并打开结果网页'), onClick: () => patchDraft({ allowSearch: !draft.allowSearch }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('AI 文件读取')), h('div', { className: 'wvc-row-desc' }, tr('允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。'))), h('select', { className: 'wvc-select', style: { width: 178, flex: '0 0 auto' }, 'aria-label': tr('AI 文件读取'), value: draft.fileReadMode || 'workspace', onChange: event => patchDraft({ fileReadMode: event.target.value }) }, h('option', { value: 'deny' }, tr('禁止')), h('option', { value: 'workspace' }, tr('仅工作区')), h('option', { value: 'folder' }, tr('指定文件夹')), h('option', { value: 'all' }, tr('完全允许')))),
            (draft.fileReadMode || 'workspace') === 'folder' ? h('div', { className: 'wvc-field', style: { marginTop: 10 } }, h('label', { className: 'wvc-label', htmlFor: 'wvc-file-folder' }, tr('指定文件夹路径')), h('input', { id: 'wvc-file-folder', className: 'wvc-input', value: draft.fileReadFolder || '', onChange: event => patchDraft({ fileReadFolder: event.target.value }), placeholder: tr('例如 D:\\Documents\\资料') }), h('p', { className: 'wvc-hint' }, tr('仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。'))) : null,
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('通话中隐藏说话内容')), h('div', { className: 'wvc-row-desc' }, tr('开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。'))), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(draft.hideTranscriptInCall), 'aria-label': tr('通话中隐藏说话内容'), onClick: () => patchDraft({ hideTranscriptInCall: !draft.hideTranscriptInCall }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('拦截其它插件的弹窗提醒')), h('div', { className: 'wvc-row-desc' }, tr('仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me'))), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': draft.interceptNotifications !== false, 'aria-label': tr('拦截其它插件的弹窗提醒'), onClick: () => patchDraft({ interceptNotifications: draft.interceptNotifications === false }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('挂断音')), h('div', { className: 'wvc-row-desc' }, tr('默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。'))), h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' } }, h('select', { className: 'wvc-select', style: { width: 174, flex: '0 0 auto' }, 'aria-label': tr('挂断音'), value: draft.hangupSound || 'wood', onChange: event => patchDraft({ hangupSound: event.target.value }) }, HANGUP_SOUND_OPTIONS.map(item => h('option', { key: item.id, value: item.id }, tr(item.label)))), h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: previewHangupSound }, tr('试听')))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('默认说话方式')), h('div', { className: 'wvc-row-desc' }, tr('自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。'))), h('select', { className: 'wvc-select', style: { width: 142, flex: '0 0 auto' }, 'aria-label': tr('默认说话方式'), value: draft.callMode, onChange: event => patchDraft({ callMode: event.target.value }) }, h('option', { value: 'auto' }, tr('自动免提')), h('option', { value: 'tap' }, tr('点按说话')))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('思考档位固定为关闭（off）')), h('div', { className: 'wvc-row-desc' }, tr('鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。'))), h('span', { className: 'wvc-badge' }, tr('固定 off')))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('Live2D 角色')), h('p', { className: 'wvc-hint' }, tr('在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。')))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('启用 Live2D 动画')), h('div', { className: 'wvc-row-desc' }, tr('关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。'))), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': live2dDraft.enabled !== false, 'aria-label': tr('启用 Live2D 动画'), onClick: () => patchLive2d({ enabled: !(live2dDraft.enabled !== false) }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('手机上允许 Live2D')), h('div', { className: 'wvc-row-desc' }, tr('手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。'))), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(live2dDraft.mobileEnabled), 'aria-label': tr('手机上允许 Live2D'), onClick: () => patchLive2d({ mobileEnabled: !live2dDraft.mobileEnabled }) })),
            h('p', { className: 'wvc-hint', style: { marginTop: 12, color: live2dStatus.available ? undefined : 'var(--dsw-alias-state-error-primary)' } }, live2dHint),
          ),
          h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: saving || selectedMissing, onClick: () => { if ((draft.fileReadMode || 'workspace') === 'folder' && !String(draft.fileReadFolder || '').trim()) { setNotice(''); setSaveError(tr('选择“指定文件夹”时，请填写文件夹路径')); return; } saveSettings({ sessionId: draft.sessionId, language: draft.language, voice: draft.voice, allowSearch: draft.allowSearch, fileReadMode: draft.fileReadMode || 'workspace', fileReadFolder: draft.fileReadFolder || '', callMode: draft.callMode, nickname: draft.nickname || '', hideTranscriptInCall: Boolean(draft.hideTranscriptInCall), hangupSound: draft.hangupSound || 'wood', interceptNotifications: draft.interceptNotifications !== false, live2d: live2dDraft }, tr('通话设置已保存')); } }, saving ? tr('保存中…') : tr('保存通话设置')))
        );
      }

      function renderMemoryTab() {
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('记忆文件')), h('p', { className: 'wvc-hint' }, tr('可以选任意本机 .md / .markdown / .txt 文件')))),
            h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-memory-path' }, tr('文件路径')), h('input', { id: 'wvc-memory-path', className: 'wvc-input', value: memPath, onChange: event => setMemPath(event.target.value), placeholder: tr('例如 C:\\Users\\你\\Documents\\记忆.md') }), h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: () => loadMemory(memPath), disabled: memLoading }, memLoading ? tr('读取中…') : tr('读取文件')), h('span', { className: 'wvc-muted' }, memLoaded ? (memExists ? tr('文件已存在') : tr('新文件：保存后创建')) : tr('切换到这里时会自动读取'))))
          ),
          !memLoaded ? h('div', { className: 'wvc-section' }, h('div', { className: 'wvc-loading' }, Spinner(), tr('正在读取记忆文件…'))) : h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('编辑记忆')), h('p', { className: 'wvc-hint' }, tr('自动记忆区 {count} 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。', { count: memAutoCount }))), (boot.memory && boot.memory.undoAvailable) ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--ghost', onClick: undoMemory, disabled: memSaving }, tr('撤销最近自动更新')) : null),
            h('textarea', { className: 'wvc-textarea wvc-textarea--memory', 'aria-label': tr('记忆文件内容'), value: memContent, onChange: event => setMemContent(event.target.value), spellCheck: false }),
            h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: saveMemory, disabled: memSaving || memLoading }, memSaving ? tr('保存中…') : tr('保存记忆')), h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: () => loadMemory(memPath), disabled: memLoading || memSaving }, tr('重新载入')), h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: openResetMemory, disabled: memLoading || memSaving || resettingMemory }, tr('恢复默认')))
          )
        );
      }
      function renderPersonaTab() {
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('只给 TA 的人设')))),
            h('div', { className: 'wvc-row', style: { marginBottom: 14 } }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('像人类一样说口语化的短句')), h('div', { className: 'wvc-row-desc' }, tr('开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。'))), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': draft.persona.colloquial !== false, 'aria-label': tr('像人类一样说口语化的短句'), onClick: () => patchPersona('colloquial', draft.persona.colloquial === false) })),
            PERSONA_FIELDS.map(field => h('div', { key: field.key, className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-persona-' + field.key }, tr(field.label)), h('textarea', { id: 'wvc-persona-' + field.key, className: 'wvc-textarea wvc-textarea--persona', value: draft.persona[field.key] || '', onChange: event => patchPersona(field.key, event.target.value), placeholder: tr(field.placeholder), spellCheck: false })))
          ),
          h('div', { className: 'wvc-inline-actions' },
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: saving || personaRestoring, onClick: () => saveSettings({ persona: draft.persona }, tr('人设已保存，将在下一次通话生效')) }, saving ? tr('保存中…') : tr('保存人设')),
            h('button', { type: 'button', className: 'wvc-btn', disabled: saving || personaRestoring, onClick: restoreDefaultPersona, title: tr('把默认人设填入编辑框，保存后才生效') }, tr('恢复默认')),
            h('button', { type: 'button', className: 'wvc-btn', disabled: saving || personaRestoring || !boot.personaUndoAvailable, onClick: restorePreviousPersona, title: boot.personaUndoAvailable ? tr('把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效') : tr('没有可恢复的上一版，或本次恢复已经用过了') }, tr('恢复修改'))
          )
        );
      }
      function renderDeployPanel() {
        const speech = boot.speech || {};
        const prep = speech.preparation && typeof speech.preparation === 'object' ? speech.preparation : { phase: deploymentPhase(speech), steps: [] };
        const phase = prep.phase || deploymentPhase(speech);
        const steps = Array.isArray(prep.steps) ? prep.steps : [];
        const progress = deploymentProgress(prep);
        const percent = progress === null ? null : Math.round(Math.max(0, Math.min(1, progress)) * 100);
        const busy = deploying || DEPLOY_BUSY_PHASES.includes(phase);
        const failed = phase === 'failed' || Boolean(deployError);
        const inactive = !busy && ['unprepared', 'cancelled', 'unavailable', 'missing'].includes(phase) && (phase !== 'unprepared' || deployAttempted);
        const errorText = failed ? deploymentFailureReason(prep, deployError) : (inactive ? deploymentFailureReason(prep) : '');
        const statusText = busy && phase === 'unprepared' ? tr('正在启动部署…') : (phase === 'downloading' ? tr('正在下载「{name}」…', { name: deploymentResourceLabel(prep.resource) }) : tr(DEPLOY_PHASE_TEXT[phase] || '正在准备本地语音模型…'));
        let bytesText = '';
        if (phase === 'downloading') {
          const doneBytes = Number(prep.completedBytes); const totalBytes = Number(prep.totalBytes);
          if (Number.isFinite(doneBytes) && doneBytes >= 0) bytesText = tr('已下载 {done}{total}', { done: formatBytes(doneBytes), total: (Number.isFinite(totalBytes) && totalBytes > 0 ? ' / ' + formatBytes(totalBytes) : '') });
        }
        const showRetry = !busy && (failed || inactive);
        return h('section', { id: 'wvc-deploy-panel', className: 'wvc-deploy', role: 'region', 'aria-label': tr('本地语音模型部署') },
          h('div', { className: 'wvc-deploy-head' },
            h('div', null,
              h('div', { className: 'wvc-deploy-title' }, tr('SenseVoice 本地模型部署')),
              h('div', { className: 'wvc-deploy-status', 'aria-live': 'polite' }, statusText),
              bytesText ? h('div', { className: 'wvc-deploy-bytes' }, bytesText) : null
            )
          ),
          h('div', { className: 'wvc-progress' + (percent === null ? ' wvc-progress--indeterminate' : '') + (failed ? ' wvc-progress--error' : ''), role: 'progressbar', 'aria-label': tr('本地语音模型部署进度'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': percent === null ? undefined : percent },
            h('div', { className: 'wvc-progress-fill', style: percent === null ? undefined : { width: Math.max(4, percent) + '%' } })
          ),
          steps.length ? h('ol', { className: 'wvc-steps', 'aria-label': tr('安装步骤') }, steps.map((step, index) => {
            const status = step && typeof step.status === 'string' ? step.status : 'pending'; const kind = step && step.kind ? step.kind : '';
            return h('li', { key: kind + '-' + index, className: 'wvc-step wvc-step--' + status, 'aria-current': status === 'running' ? 'step' : undefined },
              h('span', { className: 'wvc-step-marker', 'aria-hidden': true }, status === 'complete' ? '✓' : status === 'failed' ? '!' : status === 'cancelled' ? '–' : status === 'running' ? '•' : ''),
              h('span', { className: 'wvc-step-name' }, deploymentStepLabel(kind)),
              h('span', { className: 'wvc-step-state' }, tr(DEPLOY_STEP_STATES[status] || '待开始'))
            );
          })) : null,
          errorText ? h('div', { className: 'wvc-deploy-error', role: 'alert' }, errorText) : null,
          showRetry ? h('div', { className: 'wvc-deploy-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: startDeploy, disabled: deploying }, tr('重试部署'))) : null
        );
      }
      function renderCloudNotice() {
        if (!ttsReasonOpen || ttsReady) return null;
        const tts = boot.tts || {};
        return h('div', { id: 'wvc-cloud-notice', className: 'wvc-cloud-notice', role: 'status', 'aria-live': 'polite' },
          h('div', { className: 'wvc-cloud-title' }, tr('DeepSeek 云端合成还没有就绪')),
          h('p', { className: 'wvc-cloud-text' }, tts.reason === 'sign-in-required' ? tr('请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。') : tr('请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。')),
          ttsRecheckNote ? h('p', { className: 'wvc-cloud-text' }, ttsRecheckNote) : null,
          h('div', { className: 'wvc-cloud-actions' },
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: recheckCloud }, tr('重新检查')),
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--ghost', onClick: () => { setTtsReasonOpen(false); setTtsRecheckNote(''); } }, tr('知道了'))
          )
        );
      }
      function renderCardsTab() {
        const cards = Array.isArray(boot.cards) ? boot.cards : [];
        const ordered = cards.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
        const currentStyleId = draft.cards && draft.cards.style || 'corporate';
        const styles = Array.isArray(styleSamples) ? styleSamples : [];
        const selectedStyle = styles.find(item => item.id === currentStyleId) || { label: tr('企业简洁风'), english: 'Corporate Clean' };
        const safeIndex = ordered.length ? Math.max(0, Math.min(ordered.length - 1, cardIndex)) : 0;
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, tr('卡片生成')), h('div', { className: 'wvc-row-desc' }, tr('开启后，为有对话的日期生成艺术卡片。'))), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(draft.cards.enabled), 'aria-label': tr('开启卡片生成'), onClick: () => patchDraft({ cards: Object.assign({}, draft.cards, { enabled: !draft.cards.enabled }) }) })),
            h('p', { className: 'wvc-hint', style: { marginTop: 10 } }, tr('每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。')),
            h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: saving, onClick: () => saveSettings({ cards: { enabled: draft.cards.enabled, style: currentStyleId } }, tr('卡片设置已保存')) }, saving ? tr('保存中…') : tr('保存卡片设置')), h('button', { type: 'button', className: 'wvc-btn', disabled: cardBusy || saving, onClick: generateTodayCard }, cardBusy ? tr('正在写 Diary…') : tr('生成或刷新今日卡片')))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('卡片风格')), h('p', { className: 'wvc-hint' }, tr('六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。')))),
            h('div', { className: 'wvc-style-selected' }, tr('当前预览风格：'), h('strong', null, tr(selectedStyle.label) + ' · ' + selectedStyle.english)),
            styleSamplesError ? h('div', { className: 'wvc-inline-actions' }, h('span', { className: 'wvc-muted' }, tr('风格预览加载失败：{reason}', { reason: styleSamplesError })), h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: retryStyleSamples }, tr('重试'))) :
              (!styles.length ? h('div', { className: 'wvc-loading' }, Spinner(), tr('正在生成风格预览…')) :
                h('div', { className: 'wvc-style-gallery', role: 'radiogroup', 'aria-label': tr('卡片风格') }, styles.map(style => h('button', { key: style.id, type: 'button', role: 'radio', 'aria-checked': currentStyleId === style.id, className: 'wvc-style-option' + (currentStyleId === style.id ? ' wvc-style-option--active' : ''), onClick: () => selectCardStyle(style.id) },
                  style.sampleSvg ? h('img', { src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(style.sampleSvg), alt: tr('{style} 样例预览', { style: tr(style.label) }), loading: 'lazy' }) : null,
                  h('span', { className: 'wvc-style-name' }, tr(style.label), h('small', null, style.english)),
                  h('span', { className: 'wvc-style-desc' }, style.description ? tr(style.description) : '')
                ))))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('卡片库')), h('p', { className: 'wvc-hint' }, tr('左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。')))),
            cards.length === 0 ? h('div', { className: 'wvc-empty-state' }, tr('还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。')) :
              h('div', { className: 'wvc-cards-view' },
                h('div', { className: 'wvc-cards-track', ref: cardsTrackRef, onScroll: syncCardIndex, 'aria-label': tr('卡片浏览') },
                  ordered.map(card => h('div', { key: card.date, className: 'wvc-card-slide' },
                    h('div', { className: 'wvc-card-frame' }, h('img', { src: cardUrl(card.date, 'png', false, (card.generatedAt || '') + '-' + (card.revision || '') + '-' + (card.style || '')), alt: tr('{date} 艺术卡片', { date: card.date }), loading: 'lazy', draggable: false })),
                    h('div', { className: 'wvc-card-caption' },
                      h('div', { className: 'wvc-card-date-row' }, h('span', { className: 'wvc-card-date' }, card.date), h('span', { className: 'wvc-card-meta' }, tr('{calls} · {count} 条消息{diary}', { calls: card.callCount ? tr('{count} 通电话', { count: card.callCount }) : tr('纯文字'), count: card.messageCount || 0, diary: card.diaryPending ? tr(' · Diary 待补') : '' }))),
                      h('div', { className: 'wvc-card-actions' },
                        h('a', { className: 'wvc-btn wvc-btn--small', href: cardUrl(card.date, 'png', true, (card.generatedAt || '') + '-' + (card.revision || '')), download: 'whale-voice-call-' + card.date + '.png' }, tr('下载 PNG')),
                        h('a', { className: 'wvc-btn wvc-btn--small wvc-btn--ghost', href: cardUrl(card.date, 'svg', true, (card.generatedAt || '') + '-' + (card.revision || '')), download: 'whale-voice-call-' + card.date + '.svg' }, tr('下载 SVG')),
                        h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--ghost', style: { color: '#dc2626', borderColor: 'rgba(220,38,38,.35)' }, onClick: () => setDeleteTarget(card.date), 'aria-label': tr('删除 {date} 的卡片', { date: card.date }) }, tr('删除'))
                      )
                    )
                  ))
                ),
                h('div', { className: 'wvc-card-nav' },
                  h('button', { type: 'button', className: 'wvc-card-nav-btn', onClick: () => scrollCards(-1), disabled: safeIndex <= 0, 'aria-label': tr('上一张（更早）'), title: tr('上一张') }, '‹'),
                  h('span', { className: 'wvc-card-counter' }, ordered.length ? (safeIndex + 1) + ' / ' + ordered.length : '0 / 0'),
                  h('button', { type: 'button', className: 'wvc-card-nav-btn', onClick: () => scrollCards(1), disabled: safeIndex >= ordered.length - 1, 'aria-label': tr('下一张（更新）'), title: tr('下一张') }, '›')
                ),
                h('div', { className: 'wvc-card-hint' }, tr('向右滑或按 ‹ 查看更早的卡片'))
              )
          )
        );
      }
      function renderPhoneTab() {
        const access = phoneAccess || {};
        const installed = Boolean(access.installed);
        const live = pocketLive && typeof pocketLive === 'object' ? pocketLive : null;
        const lanEnabled = live ? (live.lanEnabled !== false && live.proxyRunning !== false) : access.lanEnabled !== false;
        const lanUrl = live && live.lanUrl ? String(live.lanUrl) : String(access.lanUrl || '');
        const httpsUrl = access.httpsUrl ? String(access.httpsUrl) : '';
        const publicEnabled = live ? Boolean(live.tunnelRunning || live.tunnelUrl) : Boolean(access.publicEnabled);
        const publicUrl = live && live.tunnelUrl ? String(live.tunnelUrl) : String(access.publicUrl || '');
        const publicPhase = live && live.tunnelState && live.tunnelState.phase ? String(live.tunnelState.phase) : '';
        const publicStarting = installed && !publicEnabled && ['starting', 'registering', 'downloading', 'restarting'].includes(publicPhase);
        const linkRow = (label, url) => h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 6 } },
          h('span', { style: { color: 'var(--dsw-alias-label-secondary)' } }, label + '：'),
          h('code', { style: { wordBreak: 'break-all' } }, url),
          h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--ghost', onClick: () => copyPocketLink(url) }, tr('复制链接'))
        );
        const badge = (enabled, starting) => enabled
          ? h('span', { className: 'wvc-badge' }, h('span', { className: 'wvc-badge__dot' }), tr('已开启'))
          : h('span', { className: 'wvc-badge wvc-badge--bad' }, h('span', { className: 'wvc-badge__dot' }), starting ? tr('正在开启…') : tr('未开启'));
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, 'dsh-pocket'), h('p', { className: 'wvc-hint' }, tr('检测本机是否已安装 dsh-pocket，未安装时可一键下载。')))),
            h('div', { className: 'wvc-inline-actions' },
              installed
                ? h('span', { className: 'wvc-badge' }, h('span', { className: 'wvc-badge__dot' }), tr('dsh-pocket 已安装') + (access.version ? ' v' + access.version : ''))
                : h('span', { className: 'wvc-badge wvc-badge--bad' }, h('span', { className: 'wvc-badge__dot' }), tr('未检测到 dsh-pocket')),
              !installed ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary wvc-btn--small', disabled: phoneInstalling, onClick: installPhoneAccess }, phoneInstalling ? tr('正在下载…') : tr('一键下载')) : null,
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', disabled: pocketLoading, onClick: () => refreshPocketStatus(false) }, pocketLoading ? tr('读取中…') : tr('重新检测'))
            ),
            pocketError ? h('p', { className: 'wvc-hint', style: { color: 'var(--dsw-alias-state-error-primary)' } }, pocketError) : null
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, tr('局域网与公网访问')))),
            !installed
              ? h('p', { className: 'wvc-hint' }, tr('请先安装并启用 dsh-pocket。'))
              : h('div', null,
                h('div', { className: 'wvc-row' },
                  h('div', { className: 'wvc-row-copy' },
                    h('div', { className: 'wvc-row-title' }, tr('局域网访问'), ' ', badge(lanEnabled, false)),
                    lanEnabled
                      ? h('div', { className: 'wvc-row-desc' },
                        lanUrl ? linkRow(tr('dsh-pocket 局域网地址'), lanUrl) : null,
                        httpsUrl ? linkRow(tr('本地 HTTPS 入口'), httpsUrl) : null,
                        (!lanUrl && !httpsUrl) ? tr('局域网访问已开启') : null
                      )
                      : h('div', { className: 'wvc-row-desc' }, tr('请在 dsh-pocket 设置中开启局域网访问。'))
                  )
                ),
                h('div', { className: 'wvc-row' },
                  h('div', { className: 'wvc-row-copy' },
                    h('div', { className: 'wvc-row-title' }, tr('公网访问'), ' ', badge(publicEnabled, publicStarting)),
                    publicEnabled
                      ? h('div', { className: 'wvc-row-desc' }, publicUrl ? linkRow(tr('公网访问地址'), publicUrl) : tr('公网访问已开启'))
                      : h('div', { className: 'wvc-row-desc' }, publicStarting ? tr('公网访问正在开启，请稍候。') : tr('请在 dsh-pocket 设置中开启公网访问。'))
                  )
                )
              )
          )
        );
      }
      function chatOptimizePhaseText(job) {
        const phase = job && job.phase ? String(job.phase) : '';
        if (phase === 'downloading') return tr('正在下载 dsh-purge…');
        if (phase === 'installing') return tr('正在安装 dsh-purge…');
        return tr('正在获取 dsh-purge 版本信息…');
      }
      function renderChatOptimizeDialog() {
        if (!chatOptDialog) return null;
        const installedDialog = chatOptDialog === 'installed';
        const busy = chatOptInstalling;
        const confirmReady = String(chatOptConfirm || '').trim() === '我清楚我在做什么';
        const dialog = h('div', { className: 'wvc-modal-backdrop', role: 'presentation' },
          h('div', { className: 'wvc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('聊天优化') },
            h('div', { className: 'wvc-modal-head' }, h('h3', { className: 'wvc-modal-title' }, tr('聊天优化')), h('p', { className: 'wvc-modal-hint' }, installedDialog ? 'dsh-purge Community' : tr('安装 dsh-purge'))),
            h('div', { className: 'wvc-modal-body' },
              installedDialog
                ? h(React.Fragment, null,
                  h('p', { className: 'wvc-modal-confirm' }, tr('检测到本机已安装"dsh-purge Community"')),
                  h('p', { className: 'wvc-modal-hint' }, tr('请在Purge插件设置的"预设-生效范围"中选择全部预设，或在白名单模式中勾选"鲸语来电"预设'))
                )
                : h(React.Fragment, null,
                  h('p', { className: 'wvc-modal-confirm' }, tr('若需继续，请在下方输入“我清楚我在做什么”。')),
                  h('p', { className: 'wvc-modal-hint', style: { fontStyle: 'italic' } }, tr('来自Depthinker：输入文本并确认后将自动下载外部插件"dsh-purge", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险')),
                  h('input', { className: 'wvc-input', style: { marginTop: 10 }, value: chatOptConfirm, placeholder: tr('我清楚我在做什么'), disabled: busy, autoComplete: 'off', spellCheck: false, 'aria-label': tr('我清楚我在做什么'), onChange: event => setChatOptConfirm(event.target.value) }),
                  busy ? h('p', { className: 'wvc-modal-hint', style: { marginTop: 10 } }, chatOptimizePhaseText(chatOptJob)) : null,
                  chatOptError ? h('div', { className: 'wvc-modal-error', role: 'alert', style: { marginTop: 10 } }, chatOptError) : null
                )
            ),
            h('div', { className: 'wvc-modal-foot' },
              installedDialog
                ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: () => { setChatOptDialog(''); setChatOptConfirm(''); setChatOptError(''); } }, tr('知道了'))
                : h(React.Fragment, null,
                  h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', disabled: busy, onClick: () => { if (busy) return; setChatOptDialog(''); setChatOptConfirm(''); setChatOptError(''); } }, tr('取消')),
                  h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: busy || !confirmReady, onClick: runChatOptimizeInstall }, busy ? tr('安装中…') : tr('确认并下载'))
                )
            )
          )
        );
        return typeof document !== 'undefined' && document.body ? createPortal(dialog, document.body) : dialog;
      }
      function renderAboutTab() {
        const linkButton = (href, label, options = {}) => h('a', { className: 'wvc-btn', href, target: '_blank', rel: 'noreferrer', ...(options || {}) }, options.icon || null, label);
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section wvc-about-section' },
            h('h3', { className: 'wvc-about-heading' }, tr('插件作者：Depthinker')),
            h('div', { className: 'wvc-about-links' },
              linkButton('https://github.com/Depthinker925/whale-voice-call', tr('点 Star 支持作者'), { icon: h(GitHubMark, { size: 16 }) }),
              linkButton('https://space.bilibili.com/3546624609486931', tr('B站主页'))
            ),
            h('p', { className: 'wvc-about-thanks' }, tr('感谢下载 :D    ——Depthinker'))
          ),
          h('section', { className: 'wvc-section wvc-about-section' },
            h('h3', { className: 'wvc-about-heading' }, tr('Live2D模型作者')),
            h('div', { className: 'wvc-about-links' }, linkButton('https://space.bilibili.com/13737731', tr('神宫凉子')), linkButton('https://space.bilibili.com/3546725618813315', tr('霓虹猫_NeonNeko'))),
            h('p', { className: 'wvc-about-credit' }, tr('Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。'))
          ),
          h('section', { className: 'wvc-section wvc-about-section' },
            h('h3', { className: 'wvc-about-heading' }, tr('AI娘形象来源')),
            h('div', { className: 'wvc-about-links' },
              linkButton('https://space.bilibili.com/4168597', 'ZipZipPipe'),
              linkButton('https://space.bilibili.com/zh-Hans/4456176', tr('上善无形'))
            )
          )
        );
      }
      function renderNewSessionDialog() {
        if (!workspacesOpen) return null;
        const workspace = pendingWorkspace;
        const dialog = h('div', { className: 'wvc-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget && !creatingWhale) closeNewSession(); } },
          h('div', { className: 'wvc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('新建鲸语来电会话') },
            h('div', { className: 'wvc-modal-head' },
              h('h3', { className: 'wvc-modal-title' }, workspace ? tr('确认新建会话') : tr('新建鲸语来电会话')),
              h('p', { className: 'wvc-modal-hint' }, workspace ? tr('工作区：{title}', { title: workspace.title }) : tr('点击选择会话工作区位置'))
            ),
            h('div', { className: 'wvc-modal-body' },
              workspacesLoading ? h('div', { className: 'wvc-loading' }, Spinner(), tr('正在读取工作区列表…'))
                : workspacesError ? h('div', { className: 'wvc-banner-error' }, workspacesError)
                  : workspace ? h('p', { className: 'wvc-modal-confirm' }, tr('确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。'))
                    : (workspaces.length === 0 ? h('div', { className: 'wvc-empty-state' }, tr('还没有可用工作区，请先在 DSH 中添加工作区。'))
                      : workspaces.map(item => h('button', { key: item.id, type: 'button', className: 'wvc-workspace-item', onClick: () => chooseWorkspace(item) }, h('span', { className: 'wvc-workspace-name' }, item.title), h('span', { className: 'wvc-workspace-path' }, item.path)))),
              createWhaleError ? h('div', { className: 'wvc-modal-error', role: 'alert' }, createWhaleError) : null
            ),
            h('div', { className: 'wvc-modal-foot' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: closeNewSession, disabled: creatingWhale }, workspace ? tr('取消') : tr('关闭')),
              workspace ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: confirmCreateWhale, disabled: creatingWhale }, creatingWhale ? tr('正在新建…') : tr('确认新建')) : null
            )
          )
        );
        return typeof document !== 'undefined' && document.body ? createPortal(dialog, document.body) : dialog;
      }
      function renderResetMemoryDialog() {
        if (!resetMemoryOpen) return null;
        const dialog = h('div', { className: 'wvc-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget && !resettingMemory) closeResetMemory(); } },
          h('div', { className: 'wvc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('确认恢复默认记忆') },
            h('div', { className: 'wvc-modal-head' }, h('h3', { className: 'wvc-modal-title' }, tr('恢复默认记忆？')), h('p', { className: 'wvc-modal-hint' }, tr('恢复前请确认'))),
            h('div', { className: 'wvc-modal-body' }, h('p', { className: 'wvc-modal-confirm' }, tr('会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。'))),
            h('div', { className: 'wvc-modal-foot' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: closeResetMemory, disabled: resettingMemory }, tr('取消')),
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: confirmResetMemory, disabled: resettingMemory }, resettingMemory ? tr('正在恢复…') : tr('确认恢复'))
            )
          )
        );
        return typeof document !== 'undefined' && document.body ? createPortal(dialog, document.body) : dialog;
      }
      function renderDeleteDialog() {
        if (!deleteTarget) return null;
        const dialog = h('div', { className: 'wvc-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(''); } },
          h('div', { className: 'wvc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('确认删除卡片') },
            h('div', { className: 'wvc-modal-head' }, h('h3', { className: 'wvc-modal-title' }, tr('删除 {date} 的卡片？', { date: deleteTarget })), h('p', { className: 'wvc-modal-hint' }, tr('删除前请确认'))),
            h('div', { className: 'wvc-modal-body' }, h('p', { className: 'wvc-modal-confirm' }, tr('会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。'))),
            h('div', { className: 'wvc-modal-foot' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: () => setDeleteTarget(''), disabled: deleting }, tr('取消')),
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--danger', onClick: confirmDeleteCard, disabled: deleting }, deleting ? tr('正在删除…') : tr('确认删除'))
            )
          )
        );
        return typeof document !== 'undefined' && document.body ? createPortal(dialog, document.body) : dialog;
      }
      return h('div', { className: 'wvc-settings' },
        h('style', null, CSS),
        h('div', { className: 'wvc-toolbar' },
          h('div', { className: 'wvc-title-block' }, h('div', { className: 'wvc-title-row' }, h('h2', { className: 'wvc-title' }, tr('鲸语来电')), h('div', { className: 'wvc-title-version' }, h(VersionStatus, { compact: true }))), h('p', { className: 'wvc-lede' }, tr('SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。'))),
          h('div', { className: 'wvc-toolbar-right' }, h('div', { className: 'wvc-status-row' },
            speechReady ? h('span', { className: 'wvc-badge' }, h('span', { className: 'wvc-badge__dot' }), tr('SenseVoice 就绪')) : (speechBusyNow ? h('span', { className: 'wvc-badge wvc-badge--busy', role: 'status' }, h('span', { className: 'wvc-badge__dot' }), tr('SenseVoice 准备中…')) : h('button', { type: 'button', className: 'wvc-badge wvc-badge--bad wvc-badge--action', onClick: startDeploy, disabled: deploying, 'aria-controls': 'wvc-deploy-panel', title: tr('点击部署本地 SenseVoice 模型') }, h('span', { className: 'wvc-badge__dot' }), tr('SenseVoice 未就绪 | 点击部署'))),
            ttsReady ? h('span', { className: 'wvc-badge' }, h('span', { className: 'wvc-badge__dot' }), tr('DeepSeek 合成 就绪')) : h('button', { type: 'button', className: 'wvc-badge wvc-badge--bad wvc-badge--action', onClick: toggleTtsReason, 'aria-expanded': ttsReasonOpen, 'aria-controls': 'wvc-cloud-notice', title: tr('查看 DeepSeek 云端合成未就绪的原因') }, h('span', { className: 'wvc-badge__dot' }), tr('DeepSeek 合成 未就绪 | 查看原因')),
            h('button', { type: 'button', className: 'wvc-badge wvc-badge--action wvc-badge--quiet' + (chatOptimize && chatOptimize.installed ? '' : ' wvc-badge--bad'), onClick: openChatOptimize, title: tr('聊天优化'), 'aria-label': tr('聊天优化') }, h('span', { className: 'wvc-badge__dot' }), tr('聊天优化'))
          ))
        ),
        deploying || liveSpeechBusy || deployAttempted ? renderDeployPanel() : null,
        renderCloudNotice(),
        renderTabs(),
        notice ? h('div', { className: 'wvc-toast', role: 'status' }, notice) : null,
        saveError ? h('div', { className: 'wvc-banner-error', role: 'alert' }, saveError) : null,
        tab === 'call' ? renderCallTab() : tab === 'memory' ? renderMemoryTab() : tab === 'persona' ? renderPersonaTab() : tab === 'cards' ? renderCardsTab() : tab === 'phone' ? renderPhoneTab() : renderAboutTab(),
        renderNewSessionDialog(),
        renderDeleteDialog(),
        renderResetMemoryDialog(),
        renderChatOptimizeDialog()
      );
    }

    function apply(ctx) {
      installReasoningLockUi();
      const sessions = ctx.sessions;
      if (ctx.locale) {
        localeRuntime = ctx.locale;
        translateUi = ctx.locale.bind(LOCALE_NS);
        try { ctx.effect(() => ctx.locale.register(LOCALE_NS, UI_LOCALES), 'whale-voice-call: locale dictionaries'); } catch {}
      }
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'whale-voice-call-overlay', order: 80 }, CallOverlay));
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'whale-voice-call-notify-guard', order: 79 }, function NotificationGuardSlot() { return h(NotificationGuard, { sessions }); }));
      ctx.slots.inject('settings.section', () => ctx.slots.register({ name: 'settings.section', id: 'whale-voice-call', order: 80, label: () => h(NavLabel) }, SettingsPage));
      ctx.slots.inject('conversation.input.right', () => ctx.slots.register({ name: 'conversation.input.right', id: 'whale-voice-call-composer-call', order: 50, label: () => tr('语音通话') }, createComposerCallAction(sessions)));
    }

    return { inject: ['slots', 'sessions', 'locale'], apply, __test: { tr, LOCALE_NS, compareClientVersions, runPluginUpdate, showUpdateOverlay, closeUpdateOverlay, phoneAccessLink, copyTextToClipboard, VoiceCallEngine, generationProgress, advanceProgressFrame, progressCreepRatio, progressCreepSpeed, progressStepCap, PROGRESS_CREEP, PROGRESS_FINISH_MULTIPLIER, PROGRESS_STEP_CAP, Live2DDriver, blobToPcm16, pcm16ToBase64, floatChunksToPcm16, sliceFloatChunks, pcmBytesToInt16, smoothNoise, smootherStep, springUpdate, VAD_CONFIG, selectLive2DMood, chooseIdleMode, resolveReplyDirection, MOOD_RECIPES, formatRefreshTime, deploymentProgress, DEPLOY_POLL_INTERVAL_MS, deployPollingPaused, deploymentFailureReason, deploymentStepLabel, formatBytes, computeNotificationMutes } };
  },
});
