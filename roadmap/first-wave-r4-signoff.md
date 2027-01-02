# 首批三个包 R4 签核单

**2027-01-02 · 待决策 · Core、Transport、UGUI/TMP 均为 R3（60%）。** 建议按 Core → Transport → GGUI UGUI/TMP 逐包放行。14 项建议均待确认，授权和签署信息未填。**十轮慢盘并发耐久 0/10、GGUI 实体键鼠均待验。**

[14 项决策](#14-项待决策事项) · [签署栏](#签署与放行记录) · [发布路线图](stable-release-roadmap.md) · [验收清单](release-acceptance-checklist.md#首批剩余放行项) · [剩余任务](project-milestone-backlog.md#首批三个包) · [上版签核单](https://github.com/gonglei007/GGFramework-Docs/blob/d09ca0ba50423b8c1808339d206fac4c1f5df020/roadmap/first-wave-r4-signoff.md)

## 签核依据

| 包 | 复核主线 | 已演练源码与版本 | [Demo 39b91e4](https://github.com/gonglei007/GGFramework-Demo/blob/39b91e4ea83134ad473638748e47119bac0cbc1c/unity_project/Packages/packages-lock.json) 实际预览锁 | 公开类型 |
| --- | --- | --- | --- | ---: |
| Core | `fa737f0` | `f56685f` · 1.0.0-pre.2 | 0.4.0-preview.3 · `7bb636f` | 19 |
| Transport | `e4a2f70` | `371b97c` · 1.0.0-pre.2 | 0.1.0-preview.6 · `87067bb` | 8 |
| UGUI/TMP | `13ba62e` | `74a885e` · 1.0.0-pre.1 | 0.1.0-preview.6 · `12fa7c7` | 40 |

三个仓库从演练源码到表中主线的差异仅在独立的 `Memory~/` 目录。建议沿用既有导出范围，将内存诊断包留在首发归档之外。授权、版本及随包文件变更后须重新生成并核对构件。

- **候选归档**　[独立宿主与迁移](r4-preparation-verification.md)及[三包组合复验](wave-rehearsal.md)已有证据。两组四轮共 88 个阶段通过，分别对应 85、94 条锁记录。Transport 后续采用修复漏通知的 pre.2，双路径公网各 40/40，受控漏通知 20/20 恢复。旧演练包未获授权、未签署。
- **当前宿主**　[本地 2d4e58b](gameview-startup-memory.md)与合并版 39b91e4 的依赖锁一致。[远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567) 及[归档回读](evidence/gameview-2d4e58b.json)确认桌面 11/11、协程 6/6，Editor / Player 冒烟各 305 / 304 项。两条路径均装预览包。preview.16 指 GGHotUpdate，三包正式字节仍待验证。
- **风险**　空库导入用时 3,275 秒，距上限仅 25 秒。三份 ARM64 APK 构建核验通过。指定并发的 410 次预检中 60 次匹配编译，最高 8,083 MiB，未满足连续两次至少 8,192 MiB。保留冷启动、原生等待与低内存跟踪。历史十轮和自动输入结果均不抵扣本轮待验项。

<a id="11-项待决策事项"></a>

## 14 项待决策事项

由对应负责人在决定栏将「待确认」替换为「同意建议」「附条件批准」或「暂缓」，改项附说明。L、A、D、P 分别代表许可、API、依赖和发布。与旧清单的对应关系为 C1 对应 L1–L3，C2 对应 A1–A3，C4 对应 D1–D3 和 P1–P2。新增 P3–P5 分别确认 C2 支持平台、耐久放行条件和 C3 实体输入要求。这里的 A1–A3 表示本次 API 决策，与 12 月 11 日 P0 的历史任务编号分开记录。

| 编号 | 待决事项 | 推荐与取舍 | 决定 |
| --- | --- | --- | --- |
| L1 | Core 的权利人、年份、贡献授权依据及许可 | 仅对下列 Core 白名单采用 MIT。测试与文档也需覆盖。 | 待确认 |
| L2 | Transport 的权利人、年份、贡献授权依据及许可 | 仅对导出包采用 MIT，确认新增分段传输代码来源。 | 待确认 |
| L3 | UGUI/TMP 的权利人、年份、贡献授权依据及许可 | 仅对导出包采用 MIT，字体、Prefab 及外部组件不随包再分发。 | 待确认 |
| A1 | Core 类型、兼容性与三条测试线 | 保持 19 个公开类型，保留旧项目迁移线。若要减负，可先不承诺 2021.3，需对外明示。 | 待确认 |
| A2 | Transport 八个类型和两条 HTTP 路径 | 纳入分段下载与失败语义。若只承诺原六类，须另行安排热更新的依赖和兼容策略。 | 待确认 |
| A3 | UGUI/TMP 宿主、Prefab 与输入边界 | 显式宿主，保留预览 Prefab 迁移。旧全局入口不恢复，需提供迁移说明。 | 待确认 |
| D1 | HttpDNS 的 Transport 版本 | 本批保留 preview.6，Transport 公开回读通过后随新版消费包提升。 | 待确认 |
| D2 | Auth GGNetwork 的 Transport 版本 | 本批保留 preview.6，独立安排认证适配包升级窗口。 | 待确认 |
| D3 | Channels 的 Core 升级归属 | 不加直接依赖，改由 Session 在 Core 公开回读后升级，联测 Channels。 | 待确认 |
| P1 | 分发、标签及是否要求自动传递解析 | 首选各仓 GitHub Release 附件。若要求仅输入包名即可自动解析整条链，先验收 scoped registry。 | 待确认 |
| P2 | 放行顺序、逐包放行与签署人 | Core → Transport → UGUI/TMP。允许前两包先行，指定每包维护人和放行人。整组完成以三包均通过为准。 | 待确认 |
| P3 | 首发平台与后端 | 首发 Windows Editor 与 Windows x64 Mono Player，版本见 C2。Android 暂仅保留构建证据，扩展承诺需补真机及对应环境验收。 | 待确认 |
| P4 | 十轮慢盘并发耐久是否为放行硬门槛 | 建议独占窗口补验，先推进签前准备。是否允许带此风险放行须明确决定，未决定前不视为豁免。若定为硬门槛，须同版连续 10/10 通过。 | 待确认 |
| P5 | GGUI 实体键鼠与逐包签署 | 建议 C3 四项通过后再签 GGUI。Core 和 Transport 满足各自条件后可先签。 | 待确认 |

**P4 风险处置记录**　适用包、是否设为硬门槛、风险接受人及日期、补验环境与复核时间均待确认。实际十轮结果独立登记在[耐久复验清单](release-acceptance-checklist.md#首批三包-p0-耐久复验)。

## C1 随包许可与授权

| 包 | 权利主体及版权行 | 既有贡献、来源与可再分发凭据 | 许可选择及例外 | 技术维护人 / 最终放行人 |
| --- | --- | --- | --- | --- |
| Core | 待确认 | 待确认 | 待确认 | 待确认 |
| Transport | 待确认 | 待确认 | 待确认 | 待确认 |
| UGUI/TMP | 待确认 | 待确认 | 待确认 | 待确认 |

建议采用 [MIT](https://opensource.org/license/mit)，允许商业使用和再分发，副本或实质部分须保留版权及许可声明。若希望限制商业使用或源码再分发，先确认其他许可条款。仓库作者和公开可读性无法证明全体文件的授权范围。没有可核验依据的包暂缓。三包均需把批准文本、适用的第三方声明、README、CHANGELOG 和必要元数据写进实际归档，并在 [Unity 包清单](https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/cus-pkg-lp/cus-pkg-development/cus-pkg-manifest/upm-manifest-pkg)登记对应 license。历史 1.0.0 构件缺许可，不能直接签署。

## C2 首发 API 与支持范围

**统一建议**　首发支持 Windows 编辑器及对应 Windows x64 Mono Player。三个包均保留原验收线 Unity 6000.3.13f1，并加入本轮 Demo 所用的 6000.7.0f1。Core 另保留 2021.3.45f1。每条承诺线须由最终包实测。安装最低版本不等于承诺该系列全部补丁。Android ARM64 IL2CPP 已验证构建，未验真机，暂不承诺移动端、WebGL 或其他后端。

### Core 1.0.0

`com.gonglei.ggframework.core` · `GGFramework.Core.Runtime`

- [源码 f56685f](https://github.com/gonglei007/GGFramework-Core/tree/f56685fcf2b640893acf2e7f18a7168a40e51ead) 对比 Demo 锁定的 [0.4.0-preview.3](https://github.com/gonglei007/GGFramework-Core/tree/7bb636fafc54521676da4e7ac08a7d98e4ad9876)，Runtime 未变，Tests 调整两项代次测试以兼容 2021.3。演练包 74 个文件，已修复包外文档链接。以 Runtime、Tests、`Documentation~`、清单、README、CHANGELOG 及对应元数据为基础再加许可。排除 CI、`Memory~`、`Optional~`、`Tests~`、Audio、Persistence、SecureStorage 及本机文件。
- [公开类型与成员](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/architecture/api/GGFramework.Core.Runtime.txt)共 19 个类型。保留程序集、命名空间、脚本标识和现有调用约定。建议承诺任务、协程、主线程派发、状态机、事件、对象池、代次与请求租约、资源预算、路径、格式、网络工具、GZip。宿主负责终止底层 I/O。
- 验收旧项目独立 0.3.0 和当前组合 0.4.0-preview.3 两条迁移。核对 GZip、旧数据、取消与过期结果隔离。另跑 [GGResource Loading](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.loading/package.json) 独立宿主，它未进入本次 Demo 锁。

### GGNetwork Transport 1.0.0

`com.gonglei.ggframework.ggnetwork.transport` · `GGFramework.GGNetwork.Runtime`

- [演练源码 371b97c](https://github.com/gonglei007/GGFramework-GGNetwork/tree/371b97c1e6424718094c40deba0c3d35e99fce04/GGNetwork/Assets/Scripts/GGNetwork/HTTP) 在 [preview.6 · 87067bb](https://github.com/gonglei007/GGFramework-GGNetwork/tree/87067bb990c117f3ac656421df4d5353e82c03c8/Transport) 的基础上加入 Raw 请求完成通知丢失后的主线程兜底和时序诊断，公开 API 未再变化。22 个文件加 CHANGELOG 和元数据共 24 个，包清单仅依赖 `com.unity.modules.unitywebrequest@1.0.0`。待补许可及适用声明。HttpDNS、WebSocket、BestHTTP 和业务适配不随包。旧 1.0.0 取自 preview.5，文件数量相同也不能复用。
- [公开类型与成员](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/architecture/api/GGFramework.GGNetwork.Runtime.txt)从 6 个类型增至 8 个。建议保留 RawHttpClient、RawHttpRequest、RawHttpExchange、RawHttpResponse、FileDownloadClient 和其 DownloadTask，覆盖快照、取消、重试、目标路径互斥与文件提交。诊断计数、CompletionThreadId、RawHttpResponse.Capture 保留可见性，排除在稳定承诺外。
- 纳入 [RangeTransport 和 TransferFailure](https://github.com/gonglei007/GGFramework-GGNetwork/blob/87067bb990c117f3ac656421df4d5353e82c03c8/Transport/Runtime/Raw/RangeTransport.cs#L12-L47)。该路径使用 HttpClient，单次请求、配额、超时、取消和错误字段由 Transport 提供。[GGHotUpdate 调用与异常处理](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/HotUpdate/Runtime/ReleaseDownload.Transfer.cs#L193-L247)负责重试策略、摘要、临时文件处置和发布。若整体回退到 preview.5，依赖新增类型的 GGHotUpdate 也需同步换回兼容组合。
- 两条路径分别验证 HTTPS、取消和超时。补齐 200 从头下载、206 续传、416、错误区间、429/503、旧文件保护与中断恢复。当前组合回退用 preview.6，preview.5 只做旧宿主迁移验证。

### GGUI UGUI/TMP 1.0.0

`com.gonglei.ggframework.ggui.ugui` · `GGFramework.GGUI.Runtime`

- [演练源码 74a885e](https://github.com/gonglei007/GGFramework-GGUI/tree/74a885eabe8e0bab270341920151d78f16165253/Packaging) 沿用 [preview.6 · 12fa7c7](https://github.com/gonglei007/GGFramework-GGUI/tree/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI) 的运行时。77 个文件加 CHANGELOG 和元数据共 79 个，待补许可与适用声明。[原标签 README](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/README.md) 安装示例指向 preview.5，演练包已改为 preview.6，正式出包前再改为批准入口。清单声明 `com.unity.ugui@2.0.0` 和 `com.unity.modules.animation@1.0.0`，本轮 Demo 实际解析 UGUI 2.7.0，分别保存各条测试线真实解析值。应用提供场景、字体、Prefab 和加载器。
- [公开类型与成员](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/architecture/api/GGFramework.GGUI.Runtime.txt)仍为 40 个类型。建议仅承诺 UIHost、Lease、UISystem、UIBase、UIPage、UIWindow、UIDialog、UILoading、UIWaiting、UGUIImplementation、IUIImplementation、IUIText、IUIButton、IUIProgressBar 和 ModalFocusScope 的约定接入面。诊断、具体包装器及完整工程桥接暂不纳入。[旧版 LegacyDefault](https://github.com/gonglei007/GGFramework-GGUI/blob/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI/Runtime/Hosting/UIImplementationResolver.cs) 在[当前解析器](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/Runtime/Hosting/UIImplementationResolver.cs)中不再对独立包开放，改用显式 UIHost。ConfigurePrefabSource 属于完整版。演练包已测初始化失败重试、借用与接管释放、切场及多宿主隔离，最终包须复验。
- D3D11、Overlay Canvas、单 EventSystem、Legacy Input Manager、StandaloneInputModule。NGUI、Lua、新输入栈、手柄、触控与其他 Canvas 模式单独验收。preview.4 至 preview.6 全部 43 个元数据 GUID 未变。沿用旧 Prefab 和当前 preview.6 两组样本验证脚本、序列化引用、字体及回退。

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
| [HttpDNS preview.3](https://github.com/gonglei007/GGFramework-GGNetwork/blob/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d/HttpDNS/package.json) → Transport preview.6 | 新版 HttpDNS 改到 1.0.0，验证同域合并、TTL、原域回退、取消。 |
| [Auth GGNetwork preview.2](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/package.json) → Transport preview.6 | 新版适配包改到 1.0.0，保留 Auth 自身约束，验证并发 401、刷新、取消、登出后迟到回复。 |
| [Channels preview.2](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.channels/package.json) → [Session preview.2](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.session/package.json) → Core 0.4.0-preview.3 | 新版 Session 提升 Core，Channels 按实际需要跟进 Session。联测登录、登出、取消、旧回调隔离和模拟支付。 |

建议首批由宿主显式锁定上游正式包，保留旧标签和预览锁。D1–D3 只决定新版消费包的最低依赖提升时点。其余消费者先复验兼容性，暂不批量改清单。

### 直接消费关系

[框架依赖数据](../architecture/framework-architecture.json)登记 38 个包。首发三包共有 12 条直接消费关系。逐条用最终包核对安装、接入、释放和回退。Memory 包仅作为消费者测试。

| 上游 | 直接消费者 | 额外核验 |
| --- | --- | --- |
| Core（7） | Core Memory、GGClient Runtime、GGClient Startup、GGRendering Effects、GGResource Loading、GGResource Memory、GGUser Session | Loading 未安装在 Demo，须另建独立宿主。检查代次、预算释放、取消和迟到结果。 |
| Transport（4） | GGNetwork HttpDNS、GGNetwork Memory、GGUser Auth GGNetwork、GGHotUpdate | 对 preview.16 复验断点续传与文件保护。验证目标网络、认证取消、DNS 回退及诊断接入。 |
| UGUI/TMP（1） | GGUI Memory | 验证显式宿主的创建、切换和释放，保留多宿主隔离证据。 |

### 推荐正式入口

建议按 **Core → Transport → GGUI UGUI/TMP** 逐包放行。Core 提供共享基础能力，Transport 支撑认证和热更新，两包可在各自验收通过后先行。GGUI 仍需实体键鼠记录。这个顺序用于组织发布，三个包之间没有直接的包依赖。

| 顺序及拟用入口 | 待创建标签 | 标签内 UPM 根 |
| --- | --- | --- |
| 1 · [Core Releases](https://github.com/gonglei007/GGFramework-Core/releases) | v1.0.0 | 仓库根，推荐生成干净的包专用提交 |
| 2 · [Transport Releases](https://github.com/gonglei007/GGFramework-GGNetwork/releases) | transport-v1.0.0 | /Transport |
| 3 · [UGUI/TMP Releases](https://github.com/gonglei007/GGFramework-GGUI/releases) | ugui-v1.0.0 | /UGUI |

本次复核未发现上表三个正式标签或对应的公开 Release。每个 Release 附 UPM `.tgz`、`SHA256SUMS`、源码和导出提交、迁移与回退说明。优先采用 [不可变 Release](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases)，先在草稿中附齐文件。以附件为标准分发物，Git 安装单独复验。按 [Unity Git 依赖说明](https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/upm-git-dependencies/upm-git) 在宿主 manifest 显式固定路径和提交。确认发布范围仅覆盖目标包。下载整个仓库的源码压缩包可能带入无关组件。

1. **R4 签前**　由权利人及维护人确认范围。用批准文件一次生成最终归档。核对文件白名单、许可、版本、公开成员、标签目标和 SHA-256。逐包干净安装、独立宿主、支持矩阵、升级与回退，同一套归档按[组合验收要求](release-acceptance-checklist.md#组合演练与-r5-公开回读)完成回归与回退。以同一 Demo 和 95 项锁记录为起点，切换三包时其余 92 项（含 32 个框架包）保持不变。按 P4 记录耐久结果或经批准的风险处置。GGUI 另附实体输入记录。签字后对应包记为 80%。
2. **R5 放行**　从实际入口下载并比对同一字节，验证包路径、版本、锁定提交、依赖解析和 SHA-256。按当前预览组合 → 正式组合 → 预览组合 → 正式组合顺序演练。各轮运行 Demo 11 阶段与 D3D11 性能检查，再升级后验证[八项 Player 与三项 Editor 专项](wave-rehearsal.md)，保留旧锁和回退证据。按包记录公开复验和放行人，整组通过后再更新正式矩阵。
3. **证据边界**　[旧 P0](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/roadmap/first-wave-p0-recheck.md)是早期本地归档与九阶段。[此前预览组合报告](https://github.com/gonglei007/GGFramework-Docs/blob/734c7032001a37d88f831cb90fd8d9064e37795a/roadmap/startup-stability-verification.md)及 [Demo 锁](https://github.com/gonglei007/GGFramework-Demo/blob/2f7206ed1f9b4910c24d08a093508dea06e01c24/unity_project/Packages/packages-lock.json)显示七轮 77 个通过阶段、25 包安装快照一致。该演练切换了 Demo 提交，三包始终为预览版。[Demo CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52238716021) 和 [Docs API 检查](https://github.com/gonglei007/GGFramework-Docs/actions/runs/52247405042)通过。[Core](https://github.com/gonglei007/GGFramework-Core/actions/runs/50602661831)、[GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/51980739216)、[GGUI](https://github.com/gonglei007/GGFramework-GGUI/actions/runs/51945882433) 主线作业均为单阶段 EditMode。以上不能替代正式归档验收。

## 签署与放行记录

当前仅完成签前技术准备和基线复核。各项授权和责任人待确认，所有签署栏留待对应负责人填写。批准方案后才能按批准范围生成正式归档。每包单独附文件清单、许可及来源依据、源码和导出提交、API 快照、归档 SHA-256、解析锁与报告链接。

| 包 | 方案意见及例外 | R4 最终构件和验收证据 | R4 签署人及日期 | R5 公开回读与放行人 |
| --- | --- | --- | --- | --- |
| Core | L1、A1、D3、P1–P4 待确认 | 待补 | 待确认 | 待确认 |
| Transport | L2、A2、D1–D2、P1–P4 待确认 | 待补 | 待确认 | 待确认 |
| UGUI/TMP | L3、A3、P1–P5 待确认 | 待补，C3 待验 | 待确认 | 待确认 |
