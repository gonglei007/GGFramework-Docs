# GGFramework 功能迭代计划

[当前任务与进度](project-milestone-backlog.md) · [依赖图与版本矩阵](../architecture/dependency-graph.md) · [正式版验收](release-acceptance-checklist.md)

2026-12-14 建立。目标是让一个游戏从启动、加载、进入关卡，到断线恢复、切换账号和退出，全程都能复用框架。先解决资源归属，再依次交付配置、联机恢复、更新、调试和完整样例。

## 迭代规则

1. **开工**。从[当前任务](project-milestone-backlog.md)选取最靠前的未完成项，核对目标仓的 main、已发布包、Demo 锁文件和既有测试。把状态改为「进行中」，记录本轮要验证的用户行为。遇到阻塞时写明原因、可继续的独立任务和恢复条件。调整顺序时记录理由。
2. **实现**。接口、测试和安装说明由所属仓维护。跨模块策略先放在 Demo 组合，通用能力再提炼为可选适配器。保持单机可用、模块可独立安装、旧场景与独立体验入口可用。涉及新仓库或强依赖变化时，先按 [ADR 模板](../adr/README.md)写清取舍。
3. **接入**。涉及 UPM 发布时先验证包级测试、空项目安装和原地升级回退。发布后再让 Demo 固定到可公开解析的标签或提交，提交 Unity 生成的锁文件，并同步 Docs 版本矩阵。保留上一组可恢复的依赖及发布链接。
4. **验收**。功能接入后，用独立克隆在当前 Unity 基线下跑 Editor 和 Windows Player，核对正常、失败、取消和清理路径。包级、集成、远端 CI、真机结果分开记录。没有执行的项目明确标为待验。纯文档改动检查链接、锚点和差异即可。
5. **交接**。完成子任务后在本页勾选并附证据，在进度表更新下一项。整轮进入「待验收」后，逐条核对通过条件，齐备才改为「已完成」。历史记录追加保留。正式发布仍依[原有放行条件](stable-release-roadmap.md)执行。

每项记录采用同一格式，测试明细留在对应仓库。每次在下表末尾追加一行。

| 日期 | 任务编号 | 仓库与提交或标签 | 验收环境与结果链接 | 未覆盖项与回退方式 |
| --- | --- | --- | --- | --- |
| 2026-12-14 | 立项基线 | [Demo b3b91c9](https://github.com/gonglei007/GGFramework-Demo/commit/b3b91c9ea3863b1fd7286ac7bb6f7012560945e4) | [Unity 6000.7.0f1 回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709) 11/11 阶段，启动与运行期 Editor、Windows Player 各 33/33 | 仅覆盖已有流程。I1 新用例待验，Groups 回退基线见下节。 |
| 2026-12-20 | GGAudio 独立发布 | [GGAudio v0.1.0-preview.2](https://github.com/gonglei007/GGFramework-GGAudio/releases/tag/v0.1.0-preview.2) · [ADR-0004](../adr/0004-ggaudio-独立仓库.md) | Unity 6000.7.0f1，[独立包 Play Mode 15/15](https://github.com/gonglei007/GGFramework-GGAudio/actions/runs/50596344044)，[Demo Editor 与 Windows Player](https://github.com/gonglei007/GGFramework-Demo/blob/d7df814badcafa1297f0e7b5679bde265845ff37/documents/showcase-verification.md#ggaudio-独立包回归) | 未复验移动端。恢复迁移前的 Demo 清单和锁文件。 |
| 2026-12-20 | GGData 双包迁移 | [Persistence 预览版](https://github.com/gonglei007/GGFramework-GGData/releases/tag/persistence-v0.1.0-preview.2) · [ADR-0005](../adr/0005-ggdata-双包与发布边界.md) | Unity 6000.7.0f1，[Edit Mode 22/22 与 Windows Player 4/4](https://github.com/gonglei007/GGFramework-GGData/actions/runs/50602025785)、[Demo 11/11](https://github.com/gonglei007/GGFramework-Demo/blob/aaf2e45b09cf3832322e4a8f4f13c50d6a9b0fd3/documents/showcase-verification.md#ggdata-persistence-独立包回归) | SecureStorage 尚未完成移动端真机验证。按[迁移说明](https://github.com/gonglei007/GGFramework-GGData#安装与迁移)回退。 |
| 2026-12-20 | I2-01～03 配置商店 | [Config 独立标签](https://github.com/gonglei007/GGFramework-GGData/releases/tag/config-v0.1.0-preview.1) · [Demo](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/config-shop.md) | Unity 6000.7.0f1，[GGData 三包 40/40 与 Player 5/5](https://github.com/gonglei007/GGFramework-GGData/actions/runs/50606229717) · [Demo 独立克隆 11/11](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/showcase-verification.md#ggdata-config-配置商店) | 未验移动端。还原 Demo `aaf2e45` 的消费代码、资源、清单与锁。 |
| 2026-12-20 | I1-01～03 Groups | [调用审查与复验](https://github.com/gonglei007/GGFramework-GGResource/blob/0050ea65f884653c3aaff5157ebef7075a422f11/documents/groups-lifetime.md) · [groups-v0.1.0-preview.2](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/groups-v0.1.0-preview.2) | Windows Unity 6000.7.0f1。独立 Git 项目旧版 5/5 → 候选 17/17 → 旧版 5/5，干净标签 17/17。完整工程 Edit Mode 51/51，Play Mode 3/3。[锁文件与用例结果](https://github.com/gonglei007/GGFramework-GGResource/releases/download/groups-v0.1.0-preview.2/groups-validation.json) | Demo 尚未切换，I1-04～06 待验。回退到 [preview.1](https://github.com/gonglei007/GGFramework-GGResource/tree/groups-v0.1.0-preview.1)，恢复配套消费代码和锁文件。 |
| 2026-12-20 | I1-04 | [Demo 48d57f3](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/resource-groups-showcase.md) · [Groups preview.2](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/groups-v0.1.0-preview.2) | [Windows / Unity 6000.7.0f1 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/showcase-verification.md#i1-04-groups-preview2) 11/11 阶段。Editor、Windows Player 各 9/9 项新增断言，覆盖借用、双组持有、换表、并发特效和旧接口。 | [远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50616415738)对应此锁变更。跨作用域见下一行。恢复 [1e2bd5d](https://github.com/gonglei007/GGFramework-Demo/tree/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c) 的消费代码、测试、CI 清单与两份 UPM 文件。 |
| 2026-12-20 | I1-05 | [Demo f5d3a9b](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/documents/client-startup-showcase.md#四类资源作用域) · [资源登记](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/unity_project/Assets/FrameworkShowcase/ResourceGroups/FrameworkShowcase.ResourceScopes.cs) | [Windows Unity 6000.7.0f1 本地独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/documents/showcase-verification.md#i1-05-四类资源作用域) 11/11 阶段，启动与运行期两端各 41/41。含切页、失败与取消回退、同名重试、切换账号和异常退出。 | [远端 Unity 回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50644853583)以宿主提交为准，未验移动端。UPM 清单与锁不变，回退到 [Demo 48d57f3](https://github.com/gonglei007/GGFramework-Demo/tree/48d57f3297e301c47c0d4cf46ea1644a66630cb7) 的宿主代码、测试和 CI 清单。 |
| 2026-12-21 | I1-06 | [Demo 4416f0b](https://github.com/gonglei007/GGFramework-Demo/blob/4416f0baf4b4e90646ffb2f69621fdee83a5c409/documents/showcase-verification.md#i1-06-资源生命周期验收) · [版本矩阵](../architecture/dependency-graph.md#i1-资源生命周期验收) | [48d57f3](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50616415738)、[f5d3a9b](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50644853583) 与 [4416f0b 远端](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50647533782) 均通过 11/11 阶段。独立克隆复验一致，7/7 条件满足。 | Windows Editor 与 x64 Mono Player。移动端未测。撤销补测可恢复 f5d3a9b 的测试与 CI 清单，整轮回退见下文。 |
| 2026-12-22 | I3-01 | [Demo 4729637](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/documents/client-startup-showcase.md#联机恢复) · [恢复流程](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/unity_project/Assets/FrameworkShowcase/WebSocket/FrameworkShowcase.OnlineRecovery.cs) | [Windows / Unity 6000.7.0f1 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/documents/showcase-verification.md#i3-01-联机恢复) 11/11 阶段。Editor 与 Windows Player 各 54/54，含 12 项新断言。 | 桌面模拟，移动端待验。未改 UPM，恢复到 [8de2f16](https://github.com/gonglei007/GGFramework-Demo/tree/8de2f16411e299903c898bc01b2e49e4ec0aaa1a) 的宿主代码、测试与 CI 清单即可回退。 |
| 2026-12-22 | I3-01 远端复核 | [Demo 4729637](https://github.com/gonglei007/GGFramework-Demo/commit/47296372546d7825a0252a8b9f8ba48a555a7d85) · [逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/31760b04bfd52ba7d05302396c042c6f93fb1766/documents/showcase-verification.md#i3-01-联机恢复) | Windows / Unity 6000.7.0f1 的 [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51083158782) 通过 11/11 阶段。[实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51083158782/job/157733565318)中 Editor 与 Windows Player 启动与运行期各 54/54，含联机恢复各 12/12。 | 桌面模拟前后台切换，回环服务断开 WebSocket。真机切网待验，回退方式沿用上一行。 |
| 2026-12-22 | I3-02 | [Demo 2e358e6](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/documents/client-startup-showcase.md#联机故障注入) · [重放规则](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/unity_project/Assets/FrameworkShowcase/Auth/ShowcaseRecoveryRequests.cs) | Windows / Unity 6000.7.0f1 [独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/documents/showcase-verification.md#i3-02-联机故障注入) 11/11 阶段。Editor 与 Windows Player 启动与运行期各 64/64，含新增故障注入各 10/10。Edit Mode 278/278，含 11 个重放边界用例。 | 回环服务与模拟支付，未验真机和生产服务。依赖不变，可回退到 [Demo 1eca736](https://github.com/gonglei007/GGFramework-Demo/tree/1eca736ca20e755ff4bca524fc6b0f151b74244c) 的宿主代码、测试和 CI 清单。 |
| 2026-12-23 | I3-02 远端复核 | [Demo 2e358e6](https://github.com/gonglei007/GGFramework-Demo/commit/2e358e6d9c459e89c8763ac56dadbce2eab36f44) · [逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#i3-02-联机故障注入) | Windows / Unity 6000.7.0f1 的 [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51102824866) 通过 11/11 阶段。[实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51102824866/job/157812613142)中 Editor 与 Windows Player 启动与运行期各 64/64，含新增故障注入各 10/10。 | 另通过 [Android ARM64 IL2CPP 开发版 APK 检查](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#android-apk-构建检查)，含 53 项测试资源和签名。真机运行状态为 `NotRun`。回退方式沿用上一行。 |
| 2026-12-23 | I3-03 重连等待 | [Demo 53d2de2](https://github.com/gonglei007/GGFramework-Demo/commit/53d2de22c78bb150b42582d5202a8e440506d917) · [操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/client-startup-showcase.md#重连等待时退出或换号) | Windows / Unity 6000.7.0f1 [独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/showcase-verification.md#i3-03-重连等待与旧回调隔离)通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 74/74，含新增旧回调隔离各 10/10。 | [Android 两项待验](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/android-regression.md#i3-03-真机切后台与切网)。依赖不变，回退时一并还原本次宿主代码、测试与 CI 清单到 [Demo 7c93893](https://github.com/gonglei007/GGFramework-Demo/tree/7c938937ff2b11a008dbc3865b488ac755e10204)。 |
| 2026-12-23 | I3-03 补拉交接 | [Demo 1f1ceba](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md) · [主线作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51209012676/job/158171391432) | Windows / Unity 6000.7.0f1 通过 11/11 阶段。Editor 与 Windows Player 启动各 82/82，含重试等待 10 条和补拉交接 8 条。 | Android ARM64 IL2CPP 开发包已检查，设备 `NotRun`。沿用原依赖，回退可用 [53d2de2 宿主](https://github.com/gonglei007/GGFramework-Demo/tree/53d2de22c78bb150b42582d5202a8e440506d917)。 |
| 2026-12-23 | I3-03 重连等待远端复核 | [Demo 53d2de2](https://github.com/gonglei007/GGFramework-Demo/commit/53d2de22c78bb150b42582d5202a8e440506d917) · [逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa/documents/showcase-verification.md#53d2de2-远端验收) | Windows / Unity 6000.7.0f1 [GitHub Actions 第 2 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51204849183/attempts/2)通过 11/11 阶段。[实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51204849183/job/158213099651)中 Editor 与 Windows Player 启动与运行期各 74/74，含重连等待各 10/10。 | Android ARM64 IL2CPP 开发包的 ToLua 导出、53 项测试资源和签名检查通过。设备状态为 `NotRun`，[切后台和切网](https://github.com/gonglei007/GGFramework-Demo/blob/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa/documents/android-regression.md#i3-03-真机切后台与切网)待验。沿用重连等待原记录的依赖与回退方式。 |
| 2026-12-23 | I3-03 两个重连时点远端复核 | [Demo 7da04fa](https://github.com/gonglei007/GGFramework-Demo/commit/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa) · [逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#7da04fa-远端验收) | Windows / Unity 6000.7.0f1 [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51244664774) 首次运行通过 11/11 阶段。[实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51244664774/job/158289517895)中 Editor 和 Windows Player 启动与运行期各 82/82，含重连等待各 10/10、补拉交接各 8/8。 | [Android ARM64 IL2CPP 开发包](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#7da04fa-android-apk-检查)的 ToLua 导出、53 项测试资源和签名检查通过。设备状态为 `NotRun`，[真机两项待验](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/android-regression.md#i3-03-真机切后台与切网)。本轮仅补录结果，依赖和回退方式沿用补拉交接记录。 |
| 2026-12-23 | I3-03 重连等待与补拉交接复核 | [Demo c3eb8f4](https://github.com/gonglei007/GGFramework-Demo/commit/c3eb8f48a61caed139932073ba51cc1b4c7201d2) · [逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-远端验收) | Windows / Unity 6000.7.0f1 [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51249858397) 首次运行通过 11/11 阶段。[实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51249858397/job/158311870477)中 Editor 和 Windows Player 启动与运行期各 82/82，含重连等待各 10/10、补拉交接各 8/8。 | [Android ARM64 IL2CPP 开发包](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-android-apk-检查)的 ToLua 导出、53 项测试资源及签名检查通过。设备状态为 `NotRun`，[真机两项待验](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/android-regression.md#i3-03-真机切后台与切网)。依赖及回退方式沿用补拉交接记录。 |
| 2026-12-23 | I3-03 双端复核 | [Demo ab1a179](https://github.com/gonglei007/GGFramework-Demo/commit/ab1a1791ede179f01b1f2b8a57ed0b873512b978) · [逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-远端验收) | Windows / Unity 6000.7.0f1 [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51258942925) 首次运行通过 11/11 阶段。[实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51258942925/job/158336338757)中 Editor 与 Windows Player 启动与运行期各 82/82，含重连等待各 10/10、补拉交接各 8/8。 | [Android ARM64 IL2CPP 开发包](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-android-apk-检查)的 ToLua 导出、53 项测试资源和签名检查通过。设备状态为 `NotRun`，[真机切后台和切网](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/android-regression.md#i3-03-真机切后台与切网)分别待验。按该提交的锁文件复现，回退方式沿用补拉交接记录。 |
| 2026-12-30 | I4 跨启动更新、I6 样例阶段验收 | GGResource preview.12 [9af2ff8](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52761985709)、[26d6029](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52762169901) · [Demo f6bb8c9](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52763531967) | Unity 6000.7.0f1。[双路径](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/documents/showcase-verification.md#f6bb8c9-远端验收)通过 11/11、6/6 阶段。[三种运行时](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/tools/runtime-matrix/README.md#f6bb8c9-远端运行时矩阵)通过 Windows 验证，另补验[云海航线](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/documents/showcase-verification.md#f6bb8c9-云海航线启动)。 | 三种 Android APK 仅静态检查通过，真机待验。复现旧版时恢复 [preview.11 配套宿主与依赖](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/documents/hot-release.md#preview11-可选运行时历史)，隔离版本目录，HybridCLR 回滚后重启。 |
| 2026-12-31 | I4-01 下载计划与空间预算 | [GGResource 4330403](https://github.com/gonglei007/GGFramework-GGResource/blob/433040337f372fe7bf672358ac9ce472fbc7a6da/documents/hot-update.md#i4-01-下载前审核) · [Demo a913cf0](https://github.com/gonglei007/GGFramework-Demo/commit/a913cf027e555b963a0c38f3e320af4166bd4ac3) | [独立克隆桌面验收](https://github.com/gonglei007/GGFramework-Demo/blob/3c0ee29544e5a6bbe542e526439bd9a177f12d39/documents/showcase-verification.md#i4-01-下载计划与空间预算)通过 11/11 阶段，Editor 和 Windows Player 各通过 8 条计划断言，启动与运行期各 149/149。 | Android 低存储与强杀待验。需要回退时，恢复 Demo 接入前的代码与整套 preview.12 标签，避免单独降级运行时。 |
| 2026-12-31 | I4-03 资源与商店同版 | [Demo 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/e4a82f72246e7787a24a2bf5e6051b647531b2f3/documents/showcase-verification.md#i4-03-资源与商店同版)，Editor 与 Windows Player 各 8/8 项。Windows 在 v2 候选准备完成、选择指针提交前强退，重启先读 v1。v2 商店文件缺失后整组回退 v1。Android 真机待验。 |
| 2026-12-31 | I5-01 运行诊断 | [Demo 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/cfa1e5d69b392711d9bb7f333d195b098cdacbde/documents/showcase-verification.md#i5-01-运行诊断)。Editor 与 Windows Player 各验证 8 条冒烟和 6 条启动与运行期诊断断言。冻结快照时最后一次释放仍销毁对象，换号和退出清空旧数据。 |
| 2026-12-31 | I6-02 续玩与隔离 | [I6-02 双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/a3ed6f8d14b58adec6860ce454d7d92d89d5fc18/documents/showcase-verification.md#i6-02-星轨续玩)。默认桌面 11/11 阶段，Editor 和 Windows 启动各 196/196。默认与无诊断专项共 12 个独立进程。 |
| 2026-12-31 | I6-01 最小可玩流程 | [星轨挑战](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/star-flight.md)独立克隆 11/11 阶段通过。Editor 和 Windows 开发版启动各 183/183，含 16 项闯关断言。[验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/showcase-verification.md#i6-01-星轨挑战)。 |
| 2026-12-31 | I5-02 故障注入 | [Demo 双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/showcase-verification.md#i5-02-故障注入)。Editor 和 Windows 开发版各通过 12 条故障演练断言，同时[对照两份程序集](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/runtime-diagnostics.md#正式构建隔离)检查正式版隔离。 |
| 2027-01-02 | LIC-01 许可初审 | Docs 与十个代码仓库的[提交快照](evidence/license-audit-2027-01-02.json) | [版权与再分发审查](license-audit.md)覆盖 38 个包 ID、9 份内嵌副本及首批三包的导出范围。 | 仅完成静态清点。权属凭据、历史分发与实际成品待核，保留原有许可和签核状态。 |
| 2027-01-02 | LIC-02 调用审查 | [四仓依赖与迁移方案](lic-02-plugin-migration.md) | [静态证据](evidence/lic-02-2027-01-02.json)覆盖 74 个标签对应的完整源码树和 49 个公开 UPM 附件的文件路径。 | 未移除插件或执行删后 Unity 回归。授权、兼容迁移和历史分发处置待完成。 |

## 许可与再分发专项

并行处理现有公开副本和首批包授权，不改变 I1–I6 功能验收记录。任务进度见[首批三个包](project-milestone-backlog.md#首批三个包)。

- [x] **LIC-01 · Docs**　登记 11 仓提交、包 ID、声明文件、二进制与字体路径，区分[首批 MIT 范围](license-audit.md#首批-mit-边界)和宿主风险。
- [ ] **LIC-02 · Demo、GGUI、GGResource、GGNetwork**　进行中。[调用审查与分批方案](lic-02-plugin-migration.md)已完成。
  - [ ] [第一批](lic-02-plugin-migration.md#第一批可移除项)在独立克隆逐项验证 Demo 的 Pro 套件、旧安装包及 GGNetwork 的计数器与残留元数据。
  - [ ] [第二批](lic-02-plugin-migration.md#第二批先替代再移除)替代两仓计数器约束、点击对象池和构建报告，保留开发与构建行为。
  - [ ] [第三批](lic-02-plugin-migration.md#第三批保留兼容能力并拆分)隔离旧后端，验证有无插件的 Editor、Player、ToLua 和旧热更新缓存。逐项登记授权、隔离或替代依据，跟踪[历史发布物](lic-02-plugin-migration.md#公开分发位置与验收)。
- [ ] **LIC-03 · Core、GGNetwork、GGUI**　与 LIC-02 并行。逐包核实权利人、年份、贡献与迁移依据及允许 MIT 公开分发的凭据。按 [C1](first-wave-r4-signoff.md#c1-随包许可与授权)独立签核，未确认的包保留 R3。
- [ ] **LIC-04 · 各模块与 Demo**　按已批准范围补许可正文、清单字段和[第三方声明](license-audit.md#需要单独声明的内容)，对照实际归档与 Git 安装路径，复核宿主成品。其余 35 包逐包决策，素材与 Docs 图文另审。
- [ ] **LIC-05 · Docs 与发布仓**　将批准的文件清单接入 CI，覆盖缺失许可、声明遗漏、误收插件和副本漂移的反例。按[发布验收清单](release-acceptance-checklist.md#r4-逐包验收与签署)留存版本、摘要及回读记录，自动检查不代替授权。

## I1 资源生命周期

**目标**　页面返回、关卡切换和账号退出时自动归还各自的资源。其他持有者仍能使用共享对象。

### 起点

- [Groups 实现](https://github.com/gonglei007/GGFramework-GGResource/blob/main/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/Runtime/ResourceGroups.cs)自 [32e10dd](https://github.com/gonglei007/GGFramework-GGResource/commit/32e10dda034f54509f183889e49a5f01debedc9f) 提供 `FindAsset` 和 `AcquireAsset`。前者临时借用，后者返回 `IDisposable`。已有[替换资源与最后一次释放测试](https://github.com/gonglei007/GGFramework-GGResource/blob/main/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/Tests/Editor/ResourceGroupsTests.cs)。
- [Demo 基线锁](https://github.com/gonglei007/GGFramework-Demo/blob/b3b91c9ea3863b1fd7286ac7bb6f7012560945e4/unity_project/Packages/packages-lock.json)的 Groups 当时为 [groups-v0.1.0-preview.1](https://github.com/gonglei007/GGFramework-GGResource/tree/groups-v0.1.0-preview.1) 对应的 `747d8a0`。用它复验兼容入口，并保留与该锁匹配的 Demo 源码。
- [GGClient](https://github.com/gonglei007/GGFramework-GGClient) 已有会话、候选场景和退出清理能力。[Demo 运行期](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.ClientRuntime.cs)负责把资源交给相应作用域。GGUI 页面由宿主绑定自己的释放动作。

### 任务顺序

- [x] **I1-01 · GGResource 与 Demo**　审查缓存命中、加载中、替换、清组和退出时的回调顺序。列出各消费点的借用、持有、释放责任和缺失测试。区分资源加载请求与持有句柄，记录取消其中一个对其他请求的影响。
- [x] **I1-02 · GGResource**　按下表补齐缺失的包级用例和最小宿主，复验旧 `Listen`、`Retain`、`Release`。只修复可复现的缺陷，写清同步回调、空结果和清组语义。
- [x] **I1-03 · GGResource**　更新 Groups 包版本、安装与迁移说明、变更记录。用公开 Git 验证旧版 → 候选 → 旧版，保留锁和测试报告。发布新预览版后核对标签、包版本与实际解析提交一致。
- [x] **I1-04 · Demo**　固定发布版本并更新锁。检查[本地缓存与双组加载](https://github.com/gonglei007/GGFramework-Demo/tree/main/unity_project/Assets/FrameworkShowcase/ResourceGroups)和[特效加载](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/Assets/FrameworkShowcase/Effects/FrameworkShowcase.Effects.cs)。即时读取用借用，跨帧使用由句柄持有。保留需要条目元数据的旧路径和兼容测试。
- [x] **I1-05 · Demo、GGClient、GGUI**　先用现有 API 将全局、账号、候选场景与[页面](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.PageLoading.cs)的资源分别登记。让用户可以切页、切场、切换账号并观察持有数。只在出现通用接口缺口时修改基础包。
- [x] **I1-06 · Demo 与 Docs**　汇总 I1-01～05 的包级与集成结果，对照通过条件核查独立克隆完整回归和[体验验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-verification.md)。同步矩阵和依赖图，回填本轮证据，复用到[里程碑清单](project-milestone-backlog.md)。I2 已提前完成，验收后继续 I3。

### 通过条件

| 层级 | 操作 | 可观察结果 |
| --- | --- | --- |
| 包 | 未命中、缓存命中、重复借用 | 借用不增加持有数。命中时即使同步回调，退出也能收回句柄。 |
| 包 | 同一资源两次持有，重复释放其中一个，再替换同名资源 | 另一持有者仍能用原对象。旧对象在最后一份持有归还后恰好回收一次。 |
| 包 | 加载失败、取消等待、清组后迟到或重复完成 | 无多余交付、无残留等待者，其他组的共享资源可用，下一次请求可成功。 |
| 集成 | 进入页面后立即返回，再打开同一页 | 旧结果不能更新新页面。页面退出后持有数回到进入前，公共资源仍可用。 |
| 集成 | 新关卡准备失败、取消，再成功切换 | 失败只释放候选资源，原场景可继续操作。成功后旧场景资源释放一次。 |
| 集成 | 共享资源跨大厅与关卡，切换账号后退出 | 退出单组时另一组可用。旧账号资源清零，全局资源保持到客户端关闭。 |
| 集成 | 单项清理抛错、重复退出 | 其他资源仍释放，错误可追踪。既有缓存、特效复用、启动及独立入口回归通过。 |

### I1 验收结论

2026-12-21，**已完成 7/7**。[Demo 验收明细](https://github.com/gonglei007/GGFramework-Demo/blob/4416f0baf4b4e90646ffb2f69621fdee83a5c409/documents/showcase-verification.md#i1-06-资源生命周期验收)逐项对应上表。Windows / Unity 6000.7.0f1 的包级与双端集成证据如下。

- **I1-01～03**　核对 [Groups 调用边界](https://github.com/gonglei007/GGFramework-GGResource/blob/0050ea65f884653c3aaff5157ebef7075a422f11/documents/groups-lifetime.md)和公开报告。16 项包测试覆盖借用、双持有与替换、失败、取消及迟到完成。加旧宿主后，原地升级和回退为 5 → 17 → 5 项，干净安装新标签 17/17。
- **I1-04～05**　[四处迁移](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50616415738)和[四类作用域](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50644853583)两次远端实际 Unity 作业均通过。后者两端各 9 项 Groups、11 项作用域断言，覆盖切页、切场失败与取消、换账号、共享和异常清理。
- **I1-06**　独立克隆与 [4416f0b 远端](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50647533782) 均补验同名页旧请求和同名资源替换后的销毁次数。[实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50647533782/job/156281596144)通过 11/11 阶段，Edit Mode 250/250，Audio Play Mode 15/15。Editor、Windows Player 冒烟分别为 140/140、139/139，启动与运行期均为 42/42。两端各通过 9 项 Groups 与 13 项作用域断言，含本轮新增的两项。UPM 依赖不变。移动端与 WebGL 未验。I2 已完成，下一项为 [I3-01](#i3-联机恢复)。

整轮回退到 [Demo 1e2bd5d](https://github.com/gonglei007/GGFramework-Demo/tree/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c) 时成组恢复消费代码、测试、CI 清单、manifest 和锁，再核对实际解析结果。仅降级依赖会使新接口调用无法编译。

## I2 配置驱动

**已完成**　按本轮指定优先交付独立 Config。I1 尚未整体完成，商店初版使用 `Listen(retain: true)`，已在 [I1-04](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/showcase-verification.md#i1-04-groups-preview2) 切换到 `AcquireAsset`。Config 只依赖 Unity Newtonsoft JSON，不介入加载或存档。保留启动 JSON、特效配方与资源缓存示例原有格式。

[Config 使用说明](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/Config/README.md) · [商店与错误表](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/config-shop.md) · [安装、回退与双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/showcase-verification.md#ggdata-config-配置商店)

**目标**　修改配置即可改变商店商品，错误数据不会破坏已运行的商店。沿用 I1 的图标持有和页面释放规则。

- [x] **I2-01**　盘点 Demo 启动 JSON 和业务配置，在 GGData 仓库确定 Config 独立包的边界、格式与依赖。首批只做 JSON、强类型读取、按 ID 查询、重复 ID 和必填项及引用校验。
- [x] **I2-02**　实现候选配置全量校验、成功后一次替换和失败保留旧版本。Demo 商店展示名称、价格和异步图标。保留原启动配置的兼容读取。
- [x] **I2-03**　验证有效配置即时生效，错误引用、缺字段或重复 ID 时仍显示上一版，快速换表和关页后旧图标不能覆盖新商品。验证不安装资源适配器也能读取本地表。

## I3 联机恢复

**目标**　前台恢复和断线事件同时发生时，客户端只执行一次恢复。使用现有 [ClientRecovery](https://github.com/gonglei007/GGFramework-GGClient/tree/main/ClientRecovery)、GGUser 会话和 GGNetwork 长连接，恢复顺序由宿主指定。

- [x] **I3-01**　沿用现有 `OnApplicationPause`，合并同一会话的恢复请求。先确认会话有效，再按需重连、恢复订阅和补拉遗漏状态。离线分支无需安装 GGUser 或网络适配器。
- [x] **I3-02**　回环服务注入重复断线、并发 401、瞬时 503 和刷新拒绝。验证单次刷新、单次有效订阅、有限重试和返回登录。只重放明确允许的请求，登录、支付不自动重放。
- [x] **I3-03 桌面**　重连等待期间退出大厅、登出或换账号，旧连接和迟到回调都不能恢复旧状态。[桌面验收](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/showcase-verification.md#i3-03-重连等待与旧回调隔离)
- [ ] **I3-03 真机切后台**　Android 从系统后台返回，复核会话校验与订阅数。[待验条件](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/android-regression.md#i3-03-真机切后台与切网)
- [ ] **I3-03 真机切网**　用非回环服务确认真实断线，复核退出、登出或换号后的隔离。[待验条件](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/android-regression.md#i3-03-真机切后台与切网)

**I3-01 验收**　[独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/documents/showcase-verification.md#i3-01-联机恢复)与[远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51083158782)的启动与运行期结果一致。[新增的 12 项断言](https://github.com/gonglei007/GGFramework-Demo/blob/31760b04bfd52ba7d05302396c042c6f93fb1766/documents/showcase-verification.md#i3-01-联机恢复)在两端各通过一次。健康连接回到前台时保留订阅。后台断线与会话过期同时发生时，只发起一轮恢复和一次刷新，重连后补回两条变更。超过 32 条历史时读取快照。刷新被拒后停止，重新登录后建立新订阅。以上结果来自回环服务，真实切网与切后台留到 I3-03。[操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/documents/client-startup-showcase.md#联机恢复)

**I3-02 验收**　[远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51102824866)与独立克隆的结果一致，[10 项故障断言](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#i3-02-联机故障注入)在两端各通过一次。[两次断线与并发认证](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/documents/showcase-verification.md#i3-02-联机故障注入)在一轮恢复内完成。两次 401 共用一次刷新，瞬时 503 和补拉前再次断线共用重试上限，第三次尝试补齐 4 条积分变更，有效订阅峰值为 1。持续 503 时首次请求加 3 次重试后停止。刷新被拒后回到登录，登录和模拟支付收到 401、503 时均只送达一次。只允许资料读取、订阅和差量查询自动重放。[操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/documents/client-startup-showcase.md#联机故障注入) · [请求边界](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/unity_project/Assets/FrameworkShowcase/Auth/ShowcaseRecoveryRequests.cs)

**I3-03 桌面验收**　[回环演练](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/client-startup-showcase.md#重连等待时退出或换号)在真实断线、资料校验收到 503 后中断首次重试等待。卸载大厅后连接不能重开，登出后须主动登录，换号时全局服务继续运行。把旧连接的状态通知和截留的积分推送交给主线程后，新账号仍从零开始，第一条新推送只加 1 分。[10 项断言](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/showcase-verification.md#i3-03-重连等待与旧回调隔离)在两端各通过一次。ADB 未发现设备，[系统切后台和真实切网](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/android-regression.md#i3-03-真机切后台与切网)分别待验，I3 保持待验收。

**I3-03 重连等待远端复核**　[53d2de2 的报告](https://github.com/gonglei007/GGFramework-Demo/blob/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa/documents/showcase-verification.md#53d2de2-远端验收)与独立克隆一致。登出与主动重登 4 项、退出大厅 2 项、切换账号 4 项在 Editor 和 Windows Player 各通过一次。两端各 74 项，后续补拉交接的 8 项计入 `1f1ceba` 的 82 项。

**I3-03 补拉交接**　[暂扣真实补拉回复](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md#i3-03-重连中结束会话)，先确认重连已完成订阅、游标尚未推进。切换后把回复按原代次放回主线程队列。新登录只收到一次新推送，换号后的本地会话保持离线，重复关闭后共享徽标引用归零。[双端作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51209012676/job/158171391432)还核对了模拟支付失败不会引发资料重读或新一轮恢复。桌面使用回环服务，未测试真实渠道与移动系统事件。

**I3-03 双端复核**　[7da04fa 的 18 项断言](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#7da04fa-远端验收)在两端各通过一次。首次重试前的 10 项覆盖登出重登、卸载大厅和换到另一个联机账号。恢复订阅后、补拉尚未应用时的 8 项覆盖登出重登、重复关闭和切换到本地会话。旧回复均被丢弃，新本地会话保持离线，重复关闭后共享徽标引用归零。系统切后台和真实切网仍待验。

**I3-03 后续复核**　[c3eb8f4 的报告](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-远端验收)与 `7da04fa` 结果一致。两端各 82 项中，重连等待 10 项、补拉交接 8 项均各通过一次。首次重试前换到另一联机账号，新连接只接收自己的推送。重新订阅后换到本地会话，旧补拉回复被丢弃，新会话保持离线。真机切后台、切网继续分别待验。

**I3-03 ab1a179 验收**　[两端各 18 项检查](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-远端验收)均逐项通过一次。重连等待时，登出、退出大厅、切换联机账号分别通过 4、2、4 项。补拉交接时，登出重登、重复关闭大厅、切换本地会话分别通过 4、2、2 项。Android 自动重试依赖导入后构建成功，真机两项仍待验。

## I4 跨启动更新

**目标**　将[启动演示](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md)中每次尝试的临时目录扩展为可选的持久化更新流程。复用 Version Store、FileDownloadClient 和 ClientStartup。

- [x] **I4-01**　GGResource 计算清单差异、所需空间和可清理版本，GGNetwork 负责传输、并发限制、进度和续传。宿主决定更新策略，隔离每次尝试的临时写入，保留上一可用版本。
- [x] **I4-02**　模拟部分下载后退出重开，校验远端文件身份再续传。远端变化或不支持续传时安全重下，已验证且未变化的文件不重复下载。
- [x] **I4-03**　验证空间不足、校验失败、激活中断都能重新启动，资源和 I2 配置保持同一可用版本。保留已有 v1 安装、v2 激活、v3 拒绝及 v2 缺失回退 v1 用例。

**I4-02 桌面通过**　[双进程续传](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/documents/showcase-verification.md#f6bb8c9-远端验收)在 CsAsync 和协程下都保留 v1，重开后从 262144 字节处继续并激活 v2。摘要变化或源站忽略 Range 时安全重下，未变化的已验证文件直接复用。

**I4-01 桌面通过**　[下载前计划](https://github.com/gonglei007/GGFramework-GGResource/blob/433040337f372fe7bf672358ac9ce472fbc7a6da/documents/hot-update.md#i4-01-下载前审核)按清单列出新增、修改、未变和移除。安装按路径计算空间，下载按摘要去重，复用已校验内容与续传前缀。Demo 决定是否清理，再按实测余量放行 GGNetwork。两端均验证拒绝、清理后仍不足、容量变化、恰好够用及 v3 回滚到 v2。见[验收明细](https://github.com/gonglei007/GGFramework-Demo/blob/3c0ee29544e5a6bbe542e526439bd9a177f12d39/documents/showcase-verification.md#i4-01-下载计划与空间预算)。

**I4-03 桌面通过**　[八步恢复](https://github.com/gonglei007/GGFramework-Demo/blob/e4a82f72246e7787a24a2bf5e6051b647531b2f3/documents/showcase-verification.md#i4-03-资源与商店同版)把 I2 商店与奖励表、Bundle、Lua 作为同一发布集验收。空间不足、摘要错误、版本错配、引用缺失和提交前中断后均能重开 v1。重新安装 v2 后读到 65 金币的远航护盾，移走 v2 商店文件后离线恢复 v1 和 20 金币的星露药剂。保留 [preview.12 矩阵](../architecture/dependency-graph.md#gghotupdate-运行时验收)的历史结果。低存储、系统强杀及恢复仍需 Android 真机验证。

## I5 运行时诊断

**目标**　开发者能在一次运行中定位资源未释放、重试和 UI 状态问题。GGDebug 为候选模块，各包按需提供诊断快照。

- [x] **I5-01**　先展示客户端阶段、资源分组与持有者、请求重试和页面栈。再按需扩展日志、性能、音频、特效、配置与存档视图。诊断读取不得延长资源寿命。
- [x] **I5-02**　开发构建可注入超时、断线、Token 过期和加载失败。复现 I1、I3 的异常并核对计数恢复。验证关闭面板后订阅释放，日志不含凭据，正式构建不提供故障注入入口。

**I5-01 桌面通过**　在启动页或大厅按 F3 打开 [Demo 运行诊断](https://github.com/gonglei007/GGFramework-Demo/blob/cfa1e5d69b392711d9bb7f333d195b098cdacbde/documents/runtime-diagnostics.md)。面板按需读取 GGClient、GGResource、GGNetwork 和 GGUI 的状态，冻结时仅保留一份标量快照。[双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/cfa1e5d69b392711d9bb7f333d195b098cdacbde/documents/showcase-verification.md#i5-01-运行诊断)核对切页、候选取消、账号替换、最后一次释放及 503 重试。

**I5-02 桌面通过**　在晴空港按 F3 进入[开发版故障演练](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/runtime-diagnostics.md#开发版故障演练)。离线核对任务超时与缺失资源，联机核对断线补拉、过期刷新和 503 重试。关闭时释放演练作用域，保留大厅唯一的业务订阅。[验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/showcase-verification.md#i5-02-故障注入)包括凭据检查与正式版隔离。

## I6 完整游戏样例

**目标**　在 Demo 保留各模块独立入口，新增一个最小 2D 闯关流程，验证 I1–I5 能在同一产品中配合工作。

- [x] **I6-01**　从默认启动进入大厅，配置选择关卡，加载资源并开局。用 GGUI 展示结算，GGRendering 与 GGAudio 提供命中反馈，GGData Persistence 保存进度。
- [x] **I6-02**　离线完成一关、重开读取进度，联机中断后恢复并继续。覆盖失败重试、返回大厅和切换账号。多轮往返后资源及订阅回到基线，移除诊断模块仍可完成游戏。保留独立模块冒烟用例。

**I6-02 桌面通过**　[星轨挑战](https://github.com/gonglei007/GGFramework-Demo/blob/a3ed6f8d14b58adec6860ce454d7d92d89d5fc18/documents/star-flight.md#断线续玩与换号)跨进程保留离线成绩。联机断线与资料 503 恢复后继续原局，8 轮失败、重试、胜利、回大厅后资源和订阅回到基线。换号拒收旧推送。移除诊断模块后重复读档与联机测试。[I6-02 双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/a3ed6f8d14b58adec6860ce454d7d92d89d5fc18/documents/showcase-verification.md#i6-02-星轨续玩)使用本地回环服务，真机切网仍需单验。

**I6-01 桌面通过**　从晴空港进入[星轨挑战](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/star-flight.md)，异步装载目标，命中后触发声画反馈。超时可重试，通关后显示 GGUI 结算，保存最高分并解锁下一关。[双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/showcase-verification.md#i6-01-星轨挑战)覆盖取消、退出、同进程重读和坏档保护。

**前期航标巡游记录**　[云海航线同构建补验](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/documents/showcase-verification.md#f6bb8c9-云海航线启动)从出发页离线进入晴空港，完成 3 个信标并只领取一次奖励。模块往返能保留本次进度。当时尚未覆盖关卡结算和存档。

## 候选清单

候选项按场景选入后续迭代。进入开发前补充编号、责任仓和验收用例。新模块名称只表示提案，不表示已有仓库或可安装包。

| 优先级 | 责任范围 | 下一步与验收重点 |
| --- | --- | --- |
| P1 | GGData Config 扩展 | 按策划需求引入 CSV、Excel 导入、代码生成、环境覆盖及多字段索引。导入错误定位到表和行。 |
| P1 | Core、GGData、GGUI | 通用观察机制、游戏数据模型和界面绑定、虚拟列表、红点、Loading、Toast 和引导。页面退出解除订阅，复用行不残留旧数据。 |
| P1 | GGLocalization 提案 | 文本、字体和图片随语言切换，缺键回退，旧语言资源可释放。 |
| P1 | GGAudio | 分组音量、淡入淡出、音乐交叉切换和并发上限。暂停与场景退出后无残留声源。 |
| P1 | GGRendering | 编排闪白、拖尾、震屏与音效反馈，取消时恢复原相机和材质状态。 |
| P1 | GGData SaveGame（规划） | 在 Persistence 上封装类型化存档、版本迁移与备份恢复。多账号、多槽位互不可见，升级失败后旧档仍能读取。 |
| P1 | GGData SecureStorage（实验性） | 分别在 Android 和 iOS 真机验证安装、密钥访问、升级、保留原件和中断恢复。通过后再评估独立标签。 |
| P2 | GGData、GGClient | 按需扩展 Preferences、自动保存和退出时机。验证切换账号不会跨账号写入。 |
| P2 | GGData、GGNetwork、GGUser | 评估云存档和离线冲突合并，网络重试及身份授权由对应模块负责。 |
| P2 | GGUser | 游客绑定、渠道切换、真机登录与沙箱支付补单。重复通知只处理一次，明确渠道和设备范围。 |
| P2 | 编辑器工具 | 从空项目选择离线或联机组合，生成可复验的配置和依赖，重复运行不覆盖用户配置。 |
| P2 | Core、GGDebug | 比较多轮切场的内存、计时器、对象池与资源持有快照，定位未释放对象。 |
