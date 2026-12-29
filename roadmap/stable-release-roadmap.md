# GGFramework 正式版发布路线图

**2026-12-29 · 首批三包均为 R3（60%）。** 推荐按 **Core → GGNetwork Transport → GGUI UGUI/TMP** 逐包签署、发布和回读。授权、维护责任、API 承诺、分发方案与签署人均待确认。GGUI 实体键鼠待验，前两包可先完成各自的验收。

[11 项 R4 决策与签署栏](first-wave-r4-signoff.md) · [首批剩余放行项](release-acceptance-checklist.md#首批剩余放行项) · [按优先级执行](project-milestone-backlog.md#首批三个包) · [版本规则](https://semver.org/)

## 首批证据核对

[三包组合复验](wave-rehearsal.md) · [可校验证据](evidence/wave-rehearsal.json)。Demo [8dfdd6f](https://github.com/gonglei007/GGFramework-Demo/commit/8dfdd6ffd344dfdc7568cf6e61a57f61d2fbd879) 同一提交切换三包，Core `f56685f` 与 Transport `371b97c` 为 `1.0.0-pre.2`，UGUI/TMP `74a885e` 为 `1.0.0-pre.1`。初始四轮各 11 阶段和 D3D11 通过。新增九个内存包后，按合入版 [88323bb](https://github.com/gonglei007/GGFramework-Demo/commit/88323bbb05203fcc1636935c0ed07f1ff7a27f8e) 另跑完整四轮。两组分别为 85、94 条解析记录，每组只有三项随切换变化。 该数据只覆盖签前候选。最终批准件和公开下载件分别留证。

| 顺序及拟用正式标签 | 当前代码和 Demo 预览锁 | 拟承诺的接口与待补证据 |
| --- | --- | --- |
| 1 · Core · `v1.0.0` | 主线 `f56685f` 与 `0.4.0-preview.3`（`7bb636f`）的 Runtime 一致，测试已适配 2021.3。 | [19 个公开类型](first-wave-r4-signoff.md#core-100)。保留基础运行时、代次、预算、队列和 GZip。最终包复验 0.3.0 独立迁移、当前组合回退和 Demo 外的 Loading 消费验证。 |
| 2 · Transport · `transport-v1.0.0` | 主线 `371b97c`，Demo 锁 `0.1.0-preview.6`（`87067bb`）。 | [8 个公开类型](first-wave-r4-signoff.md#ggnetwork-transport-100)。原六类加 RangeTransport、TransferFailure。验证两条 HTTP 路径和 GGHotUpdate 分段传输。preview.5 仅作旧宿主迁移。 |
| 3 · UGUI/TMP · `ugui-v1.0.0` | 主线 `74a885e`，Demo 锁 `0.1.0-preview.6`（`12fa7c7`）。 | [40 个可见类型中的约定接入面](first-wave-r4-signoff.md#ggui-uguitmp-100)。显式 UIHost、窗口租约、页面、覆盖层及绑定。复验 preview.4 和 preview.6 Prefab、多宿主、模态焦点与实体输入。 |

[2026-12-09 原路线图与历史基线](https://github.com/gonglei007/GGFramework-Docs/blob/b92ee3d3401b0165cafeac4831717df760fa9282/roadmap/stable-release-roadmap.md)和 [12 月 11 日 P0](first-wave-p0-recheck.md)保留当时的安装、旧版标签与九阶段证据。三份本地 1.0.0 归档缺随包许可，Transport 和 UGUI/TMP 还分别基于 preview.5、preview.4，必须重新出包。

[稳定性演练的 Demo 锁](https://github.com/gonglei007/GGFramework-Demo/blob/2f7206ed1f9b4910c24d08a093508dea06e01c24/unity_project/Packages/packages-lock.json)对应 `2f7206e`。[稳定性演练](startup-stability-verification.md)七轮共通过 77 个阶段，25 包安装快照相同。演练切换的是 Demo 提交，三包仍为上表预览版本。正式三包的安装与回退证据待补。

[签前复验](r4-preparation-verification.md)使用 Core 1.0.0-pre.2 和另两包 1.0.0-pre.1。随包说明和变更记录已补，独立宿主、两条下游测试线和升级后 Demo 11 阶段通过。Demo 09ae540 沿用同一依赖锁追加 Player 渠道会话隔离验证通过。[公网 HTTPS 时序复验](transport-https-verification.md)最终 8/8，保留此前超时与连接重置。后续[15 秒观察超期复验](transport-observer-verification.md)改用 Transport 1.0.0-pre.2，完成通知兜底、独立迁移、Demo 70c0c9a 组合通过。新旧包公网合计 24/75，观察超期 0/75，正式验收继续核对目标网络。最终批准文件会改变归档摘要，以下正式验证仍须执行。

## 分阶段路线

### 1. 冻结范围和候选包

先由权利人逐包确认授权范围、署名、贡献依据、许可文本和第三方声明。MIT 是建议选项。维护人逐包确认 [API 与支持矩阵](first-wave-r4-signoff.md#c2-首发-api-与支持范围)。建议三个包验证 Unity 6000.3.13f1、6000.7.0f1，Core 增测 2021.3.45f1，覆盖 Windows 编辑器与 Windows x64 Mono Player。Android 仅有开发包构建证据。

按批准范围重建 1.0.0 归档，逐包解包核对文件、脚本 GUID、版本、程序集、声明依赖、公开成员和 SHA-256。保存源码和导出提交。将归档固定到隔离宿主，保留每条测试线的实际解析锁。

### 2. 完成独立接入、升级和故障回归

每条批准的支持线都用同一归档完成干净安装、独立宿主、升级回退和 Player 专项。[三处依赖](first-wave-r4-signoff.md#三处旧依赖)建议先保留现有声明，由宿主显式固定新包。HttpDNS、Auth GGNetwork 当前依赖 Transport preview.6。Channels 通过 Session 引用 Core，避免重建直接依赖。

### 3. 验证发布组合与回退

R4 签前，在隔离 Demo 用本地最终归档完成[组合演练](release-acceptance-checklist.md#首批剩余放行项)。三包具备可测试的构件后可并行复验，各自满足条件再签署。GGUI 另需 [C3 实体键鼠](first-wave-r4-signoff.md#c3-ggui-实体键鼠待验)。逐包签署后相应包计 **80%**。

R5 建议按上表顺序在各仓 [GitHub Release](first-wave-r4-signoff.md#推荐正式入口) 发布并逐包回读实际附件、标签、来源和锁。上游通过公开回读后，新版 HttpDNS、Auth GGNetwork 再提升 Transport 约束，新版 Session 再提升 Core 约束。三包入口齐备后，以下载的同一组构件复跑组合和回退，独立记录单包放行与整组结果。对应单元完成公开复验和签署后计 **100%**。构件如有变化，重做相关验证。

### 4. 更新统一入口并推进后续包

Docs 汇总正式标签、最低版本、支持矩阵、迁移指南和可访问的验收证据。交互架构图更新为对应的发布快照。GGResource 的 Groups、Native AssetBundles、Version Store，以及 GGNetwork 的 WebSocket、HttpDNS 按同一清单分别进入候选。GGUser 的游戏服认证和渠道生命周期分批验收，原生登录与支付按明确支持的渠道积累真机与渠道沙箱证据。

[依赖与版本矩阵](../architecture/dependency-graph.md) · [交互式架构图](../architecture/ggframework-architecture.html)

## 后续发布单元 · GGClient ClientStartup

**2026-12-13 补录。** ClientStartup 以已发布的预览标签 `v0.1.0-preview.1` 为迁移和回退基线，当前计入 R1。包依赖 Core `0.4.0-preview.3`，声明 Unity 6000.7。宿主负责选择网络、更新、资源加载和场景切换策略。公开预览版有 Unity 6000.7.0f1 空宿主包测试及 Demo 组合回归。开发快照 `0.1.0-preview.2` 另有本地独立克隆的启动资源交接验收。

正式候选按独立包推进。先确认 `StartupFlow`、阶段、尝试上下文及一次性交接的稳定接口、所有权和主线程约束，再用同一候选完成干净安装、预览升级回退、独立宿主接入和 Windows Player 复验。真实产品宿主补验更新失败、回退政策、重试时的临时资源清理和场景归属。候选通过后归档构件、SHA-256、锁和测试报告，再办理授权、支持范围签署和正式入口回读。 [GGClient 验收项](release-acceptance-checklist.md#后续包-ggclient-clientstartup) · [预览包发布](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.1)
