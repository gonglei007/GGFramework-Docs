# GGFramework 正式版发布路线图

**2027-01-02 · 首批三包均为 R3（60%）。** 14/14 项方案已选定。L1–L3 均选 A（MIT），版权主体均选 A3（暂缓填写）。按 **Core → GGNetwork Transport → GGUI UGUI/TMP** 逐包签署、发布和回读。版权主体、年份、贡献授权依据、公开分发授权和签署信息待确认。十轮慢盘并发耐久 0/10、GGUI 实体键鼠均待验。

[14 项 R4 决策与签署栏](first-wave-r4-signoff.md) · [首批剩余放行项](release-acceptance-checklist.md#首批剩余放行项) · [按优先级执行](project-milestone-backlog.md#首批三个包) · [版本规则](https://semver.org/)

## 首批证据核对

当前以 [Demo 39b91e4](https://github.com/gonglei007/GGFramework-Demo/blob/39b91e4ea83134ad473638748e47119bac0cbc1c/unity_project/Packages/packages-lock.json) 为组合起点，GGHotUpdate 为 preview.16。[远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567) 通过桌面 11 阶段和协程 6 阶段。[启动与容量记录](gameview-startup-memory.md)覆盖冷导入、三份 ARM64 构建及未达标的配对预检。三个首发包仍使用预览锁。

[历史组合演练](wave-rehearsal.md)的两组四轮在未签署的演练包上通过，共 88 个阶段。下表列出仓库主线和原演练源码，差异均在独立的 `Memory~/` 目录，继续排除在首发归档外。

| 顺序及拟用正式标签 | 当前代码和 Demo 预览锁 | 已确认的接口范围与待补证据 |
| --- | --- | --- |
| 1 · Core · `v1.0.0` | 主线 `fa737f0`，演练源码 `f56685f` 与 `0.4.0-preview.3`（`7bb636f`）的 Runtime 一致，测试已适配 2021.3。 | [19 个公开类型](first-wave-r4-signoff.md#core-100)。保留基础运行时、代次、预算、队列和 GZip。最终包复验 0.3.0 独立迁移、当前组合回退和 Demo 外的 Loading 消费验证。 |
| 2 · Transport · `transport-v1.0.0` | 主线 `e4a2f70`，演练源码 `371b97c`，Demo 锁 `0.1.0-preview.6`（`87067bb`）。 | [8 个公开类型](first-wave-r4-signoff.md#ggnetwork-transport-100)。原六类加 RangeTransport、TransferFailure。验证两条 HTTP 路径和 GGHotUpdate 分段传输。preview.5 仅作旧宿主迁移。 |
| 3 · UGUI/TMP · `ugui-v1.0.0` | 主线 `13ba62e`，演练源码 `74a885e`，Demo 锁 `0.1.0-preview.6`（`12fa7c7`）。 | [40 个可见类型中 15 个核心类型的约定接入面](first-wave-r4-signoff.md#ggui-uguitmp-100)。显式 UIHost、窗口租约、页面、覆盖层及绑定。复验 preview.4 和 preview.6 Prefab、多宿主、模态焦点与实体输入。 |

[2026-12-09 原路线图与历史基线](https://github.com/gonglei007/GGFramework-Docs/blob/b92ee3d3401b0165cafeac4831717df760fa9282/roadmap/stable-release-roadmap.md)和 [12 月 11 日 P0](first-wave-p0-recheck.md)保留当时的安装、旧版标签与九阶段证据。三份本地 1.0.0 归档缺随包许可，Transport 和 UGUI/TMP 还分别基于 preview.5、preview.4，必须重新出包。

[稳定性演练的 Demo 锁](https://github.com/gonglei007/GGFramework-Demo/blob/2f7206ed1f9b4910c24d08a093508dea06e01c24/unity_project/Packages/packages-lock.json)对应 `2f7206e`。[稳定性演练](startup-stability-verification.md)七轮共通过 77 个阶段，25 包安装快照相同。演练切换的是 Demo 提交，三包仍为上表预览版本。正式三包的安装与回退证据待补。

[签前复验](r4-preparation-verification.md)使用 Core 1.0.0-pre.2 和另两包 1.0.0-pre.1。随包说明和变更记录已补，独立宿主、两条下游测试线和升级后 Demo 11 阶段通过。Demo 09ae540 沿用同一依赖锁追加 Player 渠道会话隔离验证通过。[公网 HTTPS 时序复验](transport-https-verification.md)最终 8/8，保留此前超时与连接重置。后续[15 秒观察超期复验](transport-observer-verification.md)改用 Transport 1.0.0-pre.2，完成通知兜底、独立迁移、Demo 70c0c9a 组合通过。新旧包公网合计 24/75，观察超期 0/75，正式验收继续核对目标网络。最终批准文件会改变归档摘要，以下正式验证仍须执行。

## 分阶段路线

### 1. 冻结范围和候选包

**逐包核实授权。** 按 [C1 许可边界](first-wave-r4-signoff.md#c1-随包许可与授权)核对 Core 的测试及文档、Transport 的分段下载实现、GGUI 的自有适配代码与外部素材边界。取得分发授权后，再补齐 MIT 正文、版权行、清单声明和适用的第三方声明。

按 A1–A3、P3 已确认的 [API 与支持矩阵](first-wave-r4-signoff.md#c2-首发-api-与支持范围)验收。三个包验证 Unity 6000.3.13f1、6000.7.0f1，Core 增测 2021.3.45f1，覆盖 Windows Editor 与 Windows x64 Mono Player。Android ARM64 IL2CPP 仅验证构建，真机待验。

按批准范围重建 1.0.0 归档，逐包解包核对文件、脚本 GUID、版本、程序集、声明依赖、公开成员和 SHA-256。保存源码和导出提交。将归档固定到隔离宿主，保留每条测试线的实际解析锁。

### 2. 完成独立接入、升级和故障回归

每条批准的支持线都用同一归档完成干净安装、独立宿主、升级回退和 Player 专项。按[12 条直接消费关系](first-wave-r4-signoff.md#直接消费关系)复验 Core 7 条、Transport 4 条和 UGUI/TMP 1 条，单独覆盖 Demo 外的 GGResource Loading。[三处依赖](first-wave-r4-signoff.md#三处旧依赖)先保留现有声明，由宿主显式固定新包。HttpDNS、Auth GGNetwork 当前依赖 Transport preview.6。Channels 通过 Session 引用 Core，避免重建直接依赖。

### 3. 验证发布组合与回退

**R4 签前**在隔离 Demo 用最终归档跑[预览 → 正式 → 预览 → 正式](release-acceptance-checklist.md#组合演练与-r5-公开回读)。锁定 95 项，除三包外其余 92 项（含 32 个框架包）保持不变。逐包签署后计 **80%**，批准方案本身不加分。

- **P4 耐久待验**　作为独立专项，在受控环境按原标准补跑连续十轮，不阻塞首发。放行时记录剩余风险和补验计划。正常支持环境中复现框架导致的阻断问题，则重新列为 P0。
- **P5 实体输入待验**　GGUI 实体键鼠 [C3 四项](first-wave-r4-signoff.md#c3-ggui-实体键鼠待验)全部通过后方可签署 GGUI R4。Core 与 Transport 满足各自条件后可先行。

**R5 逐包放行（P1–P2）**　首发均为 1.0.0，后续独立管理语义化版本和回退。使用[两个正式入口](first-wave-r4-signoff.md#正式分发与回读)，以 GitHub Releases 的 .tgz 为标准构件，Git UPM 提供同源安装。分别回读，核验附件 SHA-256、标签提交、文件、GUID、API 与依赖锁。逐包完成公开复验和放行签署后计 **100%**。标签和附件保持不变，构件变更须重新验证并发新版。

**下游升级（D1–D3）**　Transport 公开回读通过后，新版 HttpDNS、Auth GGNetwork 再提高 Transport 最低依赖至 1.0.0。Core 公开回读通过后，由新版 Session 提升 Core 约束至 1.0.0，联测 Channels。三包入口齐备后，以同一组下载件复跑四轮组合演练，单独记录整组结果。

### 4. 更新统一入口并推进后续包

Docs 汇总正式标签、最低版本、支持矩阵、迁移指南和可访问的验收证据。交互架构图更新为对应的发布快照。GGResource 的 Groups、Native AssetBundles、Version Store，以及 GGNetwork 的 WebSocket、HttpDNS 按同一清单分别进入候选。GGUser 的游戏服认证和渠道生命周期分批验收，原生登录与支付按明确支持的渠道积累真机与渠道沙箱证据。

[依赖与版本矩阵](../architecture/dependency-graph.md) · [交互式架构图](../architecture/ggframework-architecture.html)

## 后续发布单元 · GGClient ClientStartup

**2026-12-13 补录。** ClientStartup 以已发布的预览标签 `v0.1.0-preview.1` 为迁移和回退基线，当前计入 R1。包依赖 Core `0.4.0-preview.3`，声明 Unity 6000.7。宿主负责选择网络、更新、资源加载和场景切换策略。公开预览版有 Unity 6000.7.0f1 空宿主包测试及 Demo 组合回归。开发快照 `0.1.0-preview.2` 另有本地独立克隆的启动资源交接验收。

正式候选按独立包推进。先确认 `StartupFlow`、阶段、尝试上下文及一次性交接的稳定接口、所有权和主线程约束，再用同一候选完成干净安装、预览升级回退、独立宿主接入和 Windows Player 复验。真实产品宿主补验更新失败、回退政策、重试时的临时资源清理和场景归属。候选通过后归档构件、SHA-256、锁和测试报告，再办理授权、支持范围签署和正式入口回读。 [GGClient 验收项](release-acceptance-checklist.md#后续包-ggclient-clientstartup) · [预览包发布](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.1)
