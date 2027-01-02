# 首批三个包 R4 签核单

**2027-01-02 · 14/14 项方案已选定，三包均维持 R3（60%）。** L1–L3 均选 A（MIT），版权主体均选 A3（暂缓填写）。版权主体、年份、贡献授权依据、公开分发授权及签署信息待确认。三个 1.0.0 正式包均未签署或发布。

**两项待验，放行条件不同。** P4 十轮慢盘并发耐久 0/10，作为独立专项补验，不阻塞首发。P5 实体键鼠四项全部通过后才能签署 GGUI R4，Core 和 Transport 可先行。

[14 项决策](#14-项决策记录) · [签署栏](#签署与放行记录) · [发布路线图](stable-release-roadmap.md) · [验收清单](release-acceptance-checklist.md#首批剩余放行项) · [剩余任务](project-milestone-backlog.md#首批三个包) · [上版签核单](https://github.com/gonglei007/GGFramework-Docs/blob/41dcfa4acda0ff3894f615c590bdbf45d0b7377d/roadmap/first-wave-r4-signoff.md)

## 签核依据

| 包 | 复核主线 | 已演练源码与版本 | [Demo 39b91e4](https://github.com/gonglei007/GGFramework-Demo/blob/39b91e4ea83134ad473638748e47119bac0cbc1c/unity_project/Packages/packages-lock.json) 实际预览锁 | 公开类型 |
| --- | --- | --- | --- | ---: |
| Core | `fa737f0` | `f56685f` · 1.0.0-pre.2 | 0.4.0-preview.3 · `7bb636f` | 19 |
| Transport | `e4a2f70` | `371b97c` · 1.0.0-pre.2 | 0.1.0-preview.6 · `87067bb` | 8 |
| UGUI/TMP | `13ba62e` | `74a885e` · 1.0.0-pre.1 | 0.1.0-preview.6 · `12fa7c7` | 40 |

三个仓库从演练源码到表中主线的差异仅在独立的 `Memory~/` 目录。沿用既有导出范围，将内存诊断包留在首发归档之外。授权、版本及随包文件变更后须重新生成并核对构件。

- **候选归档**　[独立宿主与迁移](r4-preparation-verification.md)及[三包组合复验](wave-rehearsal.md)已有证据。两组四轮共 88 个阶段通过，分别对应 85、94 条锁记录。Transport 后续采用修复漏通知的 pre.2，双路径公网各 40/40，受控漏通知 20/20 恢复。旧演练包未获授权、未签署。
- **本轮证据基线**　[本地 2d4e58b](gameview-startup-memory.md)与合并版 39b91e4 的依赖锁一致。[远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567) 及[归档回读](evidence/gameview-2d4e58b.json)确认桌面 11/11、协程 6/6，Editor / Player 冒烟各 305 / 304 项。两条路径均装预览包。preview.16 指 GGHotUpdate，三包正式字节仍待验证。
- **风险**　空库导入用时 3,275 秒，距上限仅 25 秒。三份 ARM64 APK 构建核验通过。指定并发的 410 次预检中 60 次匹配编译，最高 8,083 MiB，未满足连续两次至少 8,192 MiB。保留冷启动、原生等待与低内存跟踪。历史十轮和自动输入结果均不抵扣本轮待验项。

<a id="11-项待决策事项"></a>

<a id="14-项待决策事项"></a>

## 14 项决策记录

L1–L3 确认许可方案，A1–A3 确认首发契约，D1–D3 确认下游升级，P1–P5 确认发布规则。决定栏只记录方案选择。版权主体选项 A3 表示暂缓填写，与 GGUI 的 API 决策编号 A3 分开记录。逐包授权见 [C1](#c1-随包许可与授权)，实测、责任人和日期见[签署与放行记录](#签署与放行记录)。历史清单的 C1–C4 对应下文四节，12 月 11 日 P0 的 A1–A3 为历史任务编号。

| 编号 | 决策事项 | 执行范围或待确认内容 | 决定 |
| --- | --- | --- | --- |

| L1 | Core 独立包许可 | MIT 仅覆盖导出白名单内的自有运行时代码、测试、随包文档、清单和元数据。排除 Memory、其他独立包及工程工具。 | 已确认 A |
| L2 | Transport 独立包许可 | MIT 覆盖导出包内的自有代码和随包文档，含分段下载实现。排除 HttpDNS、WebSocket、BestHTTP、业务适配和外部组件。 | 已确认 A |
| L3 | GGUI UGUI/TMP 独立包许可 | MIT 覆盖导出包内的自有源码、适配代码和随包文档。Unity 组件、字体、Prefab、美术资源及第三方组件不纳入授权。 | 已确认 A |
| A1 | Core | 保持 19 个公开类型。1.x 保持已承诺成员兼容，保留 2021.3 迁移线。Audio、Persistence、SecureStorage、Memory 独立演进。 | 已确认 A |
| A2 | Transport | 8 个类型全部纳入首发，含 RangeTransport 与 TransferFailure。保留 UnityWebRequest 和 HttpClient 双路径。诊断辅助成员不作长期承诺。 | 已确认 A |
| A3 | GGUI UGUI/TMP | 保留 40 个公开类型，稳定承诺限于 15 个核心类型的约定成员。显式 UIHost，支持旧 Prefab 迁移与多宿主隔离。 | 已确认 A |
| D1 | HttpDNS | Transport 1.0.0 公开回读通过后，新版 HttpDNS 再提升最低依赖。保留旧标签。 | 已确认 A |
| D2 | Auth GGNetwork | Transport 1.0.0 公开回读通过后，单独升级认证适配包。Auth 核心保持 preview.2。 | 已确认 A |
| D3 | Session 与 Channels | Core 1.0.0 公开回读通过后，由 Session 提升依赖。Channels 保持间接依赖，联测后决定是否发新版。 | 已确认 A |
| P1 | 正式分发入口 | GitHub Releases 的 .tgz 为标准构件，Git UPM 为便捷入口。两者同源、分别回读。Scoped Registry 后续独立建设。 | 已确认 A |
| P2 | 放行顺序与版本 | Core → Transport → GGUI。可并行准备，逐包独立签署、发布、回读和回退。首发均为 1.0.0，后续独立语义化版本管理。 | 已确认 A |
| P3 | 平台与后端 | 首发 Windows Editor 与 Windows x64 Mono Player。Android ARM64 IL2CPP 仅保留构建验证等级，真机待验。 | 已确认 A |
| P4 | 十轮慢盘并发耐久 | 独立专项，0/10 待验，不阻塞首批正式发布。维持原标准，放行时记录剩余风险和补验计划。 | 已确认 A |
| P5 | GGUI 实体键鼠 | GGUI 独立硬门槛。C3 四项待验，全部通过后方可签署 GGUI R4，不阻塞 Core 和 Transport。 | 已确认 A |

**P4 风险处置**　[十轮耐久](release-acceptance-checklist.md#首批三包-p0-耐久复验)在独占或受控环境按原标准补验，风险接受人、日期和补验窗口待确认。若在正常支持环境下复现框架导致的崩溃、内存泄漏、数据损坏、释放失败或主线程阻塞，重新列为 P0 放行阻断项。

## C1 随包许可与授权

**三包均已选择 [MIT](https://opensource.org/license/mit)，逐包分发授权仍待确认。** 版权主体选项 A3 暂不填写个人或公司名称。版权年份及完整版权行也留待核实。许可范围以独立包实际导出文件为准，仓库中的其他模块不随本次选择获得授权。GGUI 的 15 个核心类型限定 API 稳定承诺，许可核验覆盖导出的全部自有代码。

[2027-01-02 逐仓初审](license-audit.md#首批-mit-边界)列出导出目录、排除项及来源提交。L1 已确认四个通用类的开源范围，仍须核实权属及其余导出文件，L2 须覆盖旧驱动和分段下载，L3 须排除其他作者署名的旧扩展。完整工程的[公开副本](license-audit.md#优先核查的公开副本)另行处置。本次未补签任何一项。

| 包 | 版权主体及年份 | 贡献授权依据与再分发凭据 | 许可方案 | 技术维护人 / 最终放行人 |
| --- | --- | --- | --- | --- |
| Core | A3 暂缓填写，待确认 | H2 范围已确认。权属、贡献授权依据及完整分发凭据待核实，含测试、文档与早期复用代码。 | L1 选 A · MIT | 待确认 |
| Transport | A3 暂缓填写，待确认 | 待确认。重点核实[分段下载代码来源](https://github.com/gonglei007/GGFramework-GGNetwork/blob/87163ff9eb97c70a093a98b4c0cb11ab33586a00/GGNetwork/Assets/Scripts/GGNetwork/HTTP/Raw/RangeTransport.cs)和再分发权限 | L2 选 A · MIT | 待确认 |
| UGUI/TMP | A3 暂缓填写，待确认 | 待确认。核对自有适配代码来源，确认外部组件及宿主素材未打入归档 | L3 选 A · MIT | 待确认 |

**H2 · Core 通用代码**　已同意将 `MainThreadDispatcher`、`PersistentPathResolver`、`FormatUtil` 和 `NetUtil` 这四个类的通用代码按 MIT 开源。其他业务代码和商业资产不在授权范围内。此项仅确认上述范围，版权主体、年份及 R4 签署信息仍待确认。

逐包核对权利人、历史贡献和来源凭据，取得覆盖实际导出文件的公开分发授权。Git 署名仅供追溯。缺少依据的包暂缓签署。

授权确认后，将含完整版权行的 MIT 正文写入 `LICENSE.md`，在副本或实质部分保留版权及许可声明。将许可文件、适用的第三方声明、README、CHANGELOG 和必要元数据写进归档，并在 [Unity 包清单](https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/cus-pkg-lp/cus-pkg-development/cus-pkg-manifest/upm-manifest-pkg)中设置 `"license": "MIT"`。历史 1.0.0 构件缺许可，不能直接签署。

## C2 首发 API 与支持范围

**P3 已确认**　首发支持 Windows 编辑器及对应 Windows x64 Mono Player。三个包均保留原验收线 Unity 6000.3.13f1，并加入本轮 Demo 所用的 6000.7.0f1。Core 另保留 2021.3.45f1。每条承诺线须由最终包实测。安装最低版本不等于承诺该系列全部补丁。Android ARM64 IL2CPP 的构建证据须用最终包复核，真机待验。后续优先补 Android 真机和 Windows IL2CPP。本次不承诺其他平台或后端。

### Core 1.0.0

`com.gonglei.ggframework.core` · `GGFramework.Core.Runtime`

- [源码 f56685f](https://github.com/gonglei007/GGFramework-Core/tree/f56685fcf2b640893acf2e7f18a7168a40e51ead) 对比 Demo 锁定的 [0.4.0-preview.3](https://github.com/gonglei007/GGFramework-Core/tree/7bb636fafc54521676da4e7ac08a7d98e4ad9876)，Runtime 未变，Tests 调整两项代次测试以兼容 2021.3。演练包 74 个文件，已修复包外文档链接。以 Runtime、Tests、`Documentation~`、清单、README、CHANGELOG 及对应元数据为基础再加许可。排除 CI、`Memory~`、`Optional~`、`Tests~`、Audio、Persistence、SecureStorage 及本机文件。
- [公开类型与成员](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/architecture/api/GGFramework.Core.Runtime.txt)共 19 个类型。保留程序集、命名空间、脚本标识和现有调用约定。稳定范围涵盖任务、协程、主线程派发、状态机、事件、对象池、代次与请求租约、资源预算、路径、格式、网络工具、GZip。宿主负责终止底层 I/O。
- 验收旧项目独立 0.3.0 和当前组合 0.4.0-preview.3 两条迁移。核对 GZip、旧数据、取消与过期结果隔离。另跑 [GGResource Loading](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.loading/package.json) 独立宿主，它未进入本次 Demo 锁。

### GGNetwork Transport 1.0.0

`com.gonglei.ggframework.ggnetwork.transport` · `GGFramework.GGNetwork.Runtime`

- [演练源码 371b97c](https://github.com/gonglei007/GGFramework-GGNetwork/tree/371b97c1e6424718094c40deba0c3d35e99fce04/GGNetwork/Assets/Scripts/GGNetwork/HTTP) 在 [preview.6 · 87067bb](https://github.com/gonglei007/GGFramework-GGNetwork/tree/87067bb990c117f3ac656421df4d5353e82c03c8/Transport) 的基础上加入 Raw 请求完成通知丢失后的主线程兜底和时序诊断，公开 API 未再变化。22 个文件加 CHANGELOG 和元数据共 24 个，包清单仅依赖 `com.unity.modules.unitywebrequest@1.0.0`。待补许可及适用声明。HttpDNS、WebSocket、BestHTTP 和业务适配不随包。旧 1.0.0 取自 preview.5，文件数量相同也不能复用。
- [公开类型与成员](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/architecture/api/GGFramework.GGNetwork.Runtime.txt)从 6 个类型增至 8 个。保留 RawHttpClient、RawHttpRequest、RawHttpExchange、RawHttpResponse、FileDownloadClient 和其 DownloadTask，覆盖快照、取消、重试、目标路径互斥与文件提交。诊断计数、CompletionThreadId、RawHttpResponse.Capture 保留可见性，排除在稳定承诺外。
- 纳入 [RangeTransport 和 TransferFailure](https://github.com/gonglei007/GGFramework-GGNetwork/blob/87067bb990c117f3ac656421df4d5353e82c03c8/Transport/Runtime/Raw/RangeTransport.cs#L12-L47)。该路径使用 HttpClient，单次请求、配额、超时、取消和错误字段由 Transport 提供。[GGHotUpdate 调用与异常处理](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/HotUpdate/Runtime/ReleaseDownload.Transfer.cs#L193-L247)负责重试策略、摘要、临时文件处置和发布。若整体回退到 preview.5，依赖新增类型的 GGHotUpdate 也需同步换回兼容组合。
- 两条路径分别验证 HTTPS、取消和超时。补齐 200 从头下载、206 续传、416、错误区间、429/503、旧文件保护与中断恢复。当前组合回退用 preview.6，preview.5 只做旧宿主迁移验证。

### GGUI UGUI/TMP 1.0.0

`com.gonglei.ggframework.ggui.ugui` · `GGFramework.GGUI.Runtime`

- [演练源码 74a885e](https://github.com/gonglei007/GGFramework-GGUI/tree/74a885eabe8e0bab270341920151d78f16165253/Packaging) 沿用 [preview.6 · 12fa7c7](https://github.com/gonglei007/GGFramework-GGUI/tree/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI) 的运行时。77 个文件加 CHANGELOG 和元数据共 79 个，待补许可与适用声明。[原标签 README](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/README.md) 安装示例指向 preview.5，演练包已改为 preview.6，正式出包前再改为批准入口。清单声明 `com.unity.ugui@2.0.0` 和 `com.unity.modules.animation@1.0.0`，本轮 Demo 实际解析 UGUI 2.7.0，分别保存各条测试线真实解析值。应用提供场景、字体、Prefab 和加载器。
- [公开类型与成员](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/architecture/api/GGFramework.GGUI.Runtime.txt)仍为 40 个类型。仅承诺 15 个核心类型的约定接入面，涵盖 UIHost、Lease、UISystem、UIBase、UIPage、UIWindow、UIDialog、UILoading、UIWaiting、UGUIImplementation、IUIImplementation、IUIText、IUIButton、IUIProgressBar 和 ModalFocusScope。其余 25 个可见类型保留，暂不作稳定承诺。诊断、具体包装器及完整工程桥接暂不纳入。[旧版 LegacyDefault](https://github.com/gonglei007/GGFramework-GGUI/blob/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI/Runtime/Hosting/UIImplementationResolver.cs) 在[当前解析器](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/Runtime/Hosting/UIImplementationResolver.cs)中不再对独立包开放，改用显式 UIHost。ConfigurePrefabSource 属于完整版。演练包已测初始化失败重试、借用与接管释放、切场及多宿主隔离，最终包须复验。
- D3D11、Overlay Canvas、单 EventSystem、Legacy Input Manager、StandaloneInputModule。NGUI、Lua、新输入栈、手柄、触控与其他 Canvas 模式单独验收。preview.4 至 preview.6 全部 43 个元数据 GUID 未变。1.x 保持已承诺的脚本 GUID、序列化引用和 Prefab 接入结构兼容，字段改名须提供迁移。用 preview.4 和 preview.6 两组样本验证脚本、序列化引用、字体及回退。

## C3 GGUI 实体键鼠待验

同一最终候选 Player 上用实体鼠标打开 **Open dialog**，移开指针并确认初始描边在 **×**。D3D11 自动化 14 项通过，以下四项仍待验。

- [ ] **Tab** 从 × 移至 Yes。
- [ ] **Shift+Tab** 从 Yes 返回 ×。
- [ ] **Esc** 关闭并显示 `Dialog result: Cancel`，焦点回到 Open dialog。
- [ ] 重新打开，用实体鼠标点 **Yes**，关闭并显示 `Dialog result: Yes`。

[实体输入历史](ggui-physical-keyboard-mouse-verification.md) · 操作者、日期、Windows 环境、Player EXE 与 Demo 程序集 SHA-256、锁摘要和逐项结果均待填。

## C4 旧依赖、分发入口与发布顺序

### 三处旧依赖

| 当前清单 | 升级动作及必要复验 |
| --- | --- |
| [HttpDNS preview.3](https://github.com/gonglei007/GGFramework-GGNetwork/blob/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d/HttpDNS/package.json) → Transport preview.6 | HttpDNS 拟发 0.1.0-preview.4，最低依赖提升至 Transport 1.0.0。验证同域合并、TTL、原域回退、取消与释放后迟到结果。 |
| [Auth GGNetwork preview.2](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/package.json) → Transport preview.6 | 适配包拟发 0.1.0-preview.3，最低依赖提升至 Transport 1.0.0。Auth 保持 0.1.0-preview.2。验证并发 401 只刷新一次、重放、取消、退出及换号后的迟到回复。 |
| [Channels preview.2](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.channels/package.json) → [Session preview.2](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.session/package.json) → Core 0.4.0-preview.3 | Session 拟发 0.1.0-preview.3，最低依赖提升至 Core 1.0.0。Channels 不直接依赖 Core，按联测结果决定是否提升 Session 约束。联测登录、登出、取消、旧回调隔离和模拟支付。 |

首批由宿主显式锁定上游正式包，保留旧标签和预览锁。D1–D3 只决定新版消费包的最低依赖提升时点。其余消费者先复验兼容性，暂不批量改清单。

### 直接消费关系

[框架依赖数据](../architecture/framework-architecture.json)登记 38 个包。首发三包共有 12 条直接消费关系。逐条用最终包核对安装、接入、释放和回退。Memory 包仅作为消费者测试。

| 上游 | 直接消费者 | 额外核验 |
| --- | --- | --- |
| Core（7） | Core Memory、GGClient Runtime、GGClient Startup、GGRendering Effects、GGResource Loading、GGResource Memory、GGUser Session | Loading 未安装在 Demo，须另建独立宿主。检查代次、预算释放、取消和迟到结果。 |
| Transport（4） | GGNetwork HttpDNS、GGNetwork Memory、GGUser Auth GGNetwork、GGHotUpdate | 对 preview.16 复验断点续传与文件保护。验证目标网络、认证取消、DNS 回退及诊断接入。 |
| UGUI/TMP（1） | GGUI Memory | 验证显式宿主的创建、切换和释放，保留多宿主隔离证据。 |

<a id="推荐正式入口"></a>

### 正式分发与回读

按 **Core → Transport → GGUI UGUI/TMP** 逐包放行。三个包之间没有直接依赖。每包单独管理版本，修复发补丁版本，向后兼容的功能发次版本，破坏性变更升主版本。已发布标签不移动、构件不覆盖。

| 顺序及正式入口 | 待创建标签 | 标签内 UPM 根 |
| --- | --- | --- |
| 1 · [Core Releases](https://github.com/gonglei007/GGFramework-Core/releases) | v1.0.0 | 仓库根，推荐生成干净的包专用提交 |
| 2 · [Transport Releases](https://github.com/gonglei007/GGFramework-GGNetwork/releases) | transport-v1.0.0 | /Transport |
| 3 · [UGUI/TMP Releases](https://github.com/gonglei007/GGFramework-GGUI/releases) | ugui-v1.0.0 | /UGUI |

上表为计划标签，尚未正式发布。每个 Release 附 UPM `.tgz`、`SHA256SUMS`、源码和导出提交、迁移与回退说明。优先采用 [不可变 Release](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases)，先在草稿中附齐文件。Git UPM 与附件使用同一份已验收的导出内容，分别安装并比对文件清单、GUID、API、版本及依赖。Scoped Registry 不作为首发前置条件。按 [Unity Git 依赖说明](https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/upm-git-dependencies/upm-git) 在宿主 manifest 显式固定路径和提交。确认发布范围仅覆盖目标包。下载整个仓库的源码压缩包可能带入无关组件。

1. **R4 签前**　由权利人及维护人确认范围。用批准文件一次生成最终归档。核对文件白名单、许可、版本、公开成员、标签目标和 SHA-256。逐包干净安装、独立宿主、支持矩阵、升级与回退，同一套归档按[组合验收要求](release-acceptance-checklist.md#组合演练与-r5-公开回读)完成回归与回退。以同一 Demo 和 95 项锁记录为起点，切换三包时其余 92 项（含 32 个框架包）保持不变。登记 P4 剩余风险及补验计划。GGUI 另须附 C3 四项通过记录。签字后对应包记为 80%。
2. **R5 放行**　从 Release 下载并比对归档字节，另验 Git UPM 安装内容，验证包路径、版本、锁定提交、依赖解析和 SHA-256。三包入口齐备后按当前预览组合 → 正式组合 → 预览组合 → 正式组合顺序演练。各轮运行 Demo 11 阶段与 D3D11 性能检查，再升级后验证[八项 Player 与三项 Editor 专项](wave-rehearsal.md)，保留旧锁和回退证据。每包双入口复验和放行签署后记 100%。整组复验通过后再确认整批放行。Docs 同步两种安装入口、锁、支持矩阵与回退说明。
3. **证据边界**　[旧 P0](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/roadmap/first-wave-p0-recheck.md)是早期本地归档与九阶段。[此前预览组合报告](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/roadmap/startup-stability-verification.md)及 [Demo 锁](https://github.com/gonglei007/GGFramework-Demo/blob/2f7206ed1f9b4910c24d08a093508dea06e01c24/unity_project/Packages/packages-lock.json)显示七轮 77 个通过阶段、25 包安装快照一致。该演练切换了 Demo 提交，三包始终为预览版。[Demo CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52238716021) 和 [Docs API 检查](https://github.com/gonglei007/GGFramework-Docs/actions/runs/52247405042)通过。[Core](https://github.com/gonglei007/GGFramework-Core/actions/runs/50602661831)、[GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/51980739216)、[GGUI](https://github.com/gonglei007/GGFramework-GGUI/actions/runs/51945882433) 主线作业均为单阶段 EditMode。以上不能替代正式归档验收。

## 签署与放行记录

14 项方案已选定。逐包完成 C1 授权核验后，按批准范围生成正式归档。维护人、放行人和签署日期待确认。每包单独附文件清单、许可及来源依据、源码和导出提交、API 快照、归档 SHA-256、解析锁与报告链接。

| 包 | 已确认范围与待办 | R4 最终构件和验收证据 | R4 签署人及日期 | R5 公开回读与放行人 |
| --- | --- | --- | --- | --- |
| Core | L1、A1、D3、P1–P4 已选定。C1 授权待确认 | 待补 | 待确认 | 待确认 |
| Transport | L2、A2、D1–D2、P1–P4 已选定。C1 授权待确认 | 待补 | 待确认 | 待确认 |
| UGUI/TMP | L3、A3、P1–P5 已选定。C1 授权待确认 | 待补，C3 待验 | 待确认 | 待确认 |
