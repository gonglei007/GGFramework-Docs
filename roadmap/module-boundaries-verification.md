# 模块边界调整与组合回归

2026-12-26 · [运行时交接图](../architecture/runtime-paths.md#模块之间如何交接资源) · [包版本与安装标签](package-status.md) · [框架依赖明细](../architecture/framework-inventory.md) · [前四项 P0](p0-lifecycle-verification.md)

## 先核对上一轮

[Demo #51793567474](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51793567474)、[GGUser #51793382695](https://github.com/gonglei007/GGFramework-GGUser/actions/runs/51793382695)、[GGUI #51793515041](https://github.com/gonglei007/GGFramework-GGUI/actions/runs/51793515041) 和 [GGNetwork #51793426186](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/51793426186) 的 Unity Regression 均已通过。三个排队的框架作业使用一次性执行器，GGNetwork 重连后沿用原运行号完成。GGClient 上轮没有对应的远端 Unity 工作流。下表是本轮候选提交的本地实测，不能用上一轮的绿灯代替。

## 调整顺序和使用影响

按生命周期风险、重复实现和依赖差异排序。以 [Docs 改前快照](https://github.com/gonglei007/GGFramework-Docs/blob/6778c277cc450c0d9a19ba49f4250ceae87c2fed/architecture/framework-architecture.json) 为对照，框架内部 18 条包依赖中，声明版本与目标源码版本不一致的条数由 **9 降到 0**。这项比较只说明版本对齐，不判定旧组合必然不兼容。

| 顺序 | 代码变更与调用证据 | 升级注意 |
| --- | --- | --- |
| 1 · GGClient [`22f449f`](https://github.com/gonglei007/GGFramework-GGClient/commit/22f449fab20a59c8c44c1c653dff9074980e396d) | 模块不能绕过 GameClient 单独销毁自己的作用域。Flow 与 Recovery 新增 IClientContext 入口。旧场景的退出回调同步换号时，SwitchAsync 再检查当前上下文并取消过期结果。见 `ModuleCannotEndItsOwnLifetimeWhileClientKeepsRunning`、`ExitReplacingSessionCannotReturnAnAlreadyRetiredStage`、`BorrowedContextCancelsPendingRecoveryWithoutStoppingRoot`。 | Flow、Recovery 从声明 Runtime preview.1 改为 0.1.2。保留 ClientScope 构造入口。宿主用 RootContext、SessionContext、FlowStage.Context 登记清理。 |
| 2 · GGUser [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) | Hosting 类型从 Channels 移入 Session。原来 Channels 和导出 Session 各自依赖 Core 0.2.0、0.4.0-preview.1，现在 Channels → Session → Core 0.4.0-preview.3。见 `HostingHasOneOwnerAndNoChannelDependency`。两个适配器随 Auth 升到 preview.2，网络适配器的 Transport 从 preview.3 升到 preview.6。 | Channels 与 Session 成对安装 preview.2。旧 Channels 内置同名类型，不能与新 Session 混装。旧程序集保留类型转发，直接使用 SessionLifecycle 或 SessionOperation 的源码要引用 `GGFramework.GGUser.Hosting`。未单独验证第三方预编译 DLL。 |
| 3 · GGResource [`cbb13b0`](https://github.com/gonglei007/GGFramework-GGResource/commit/cbb13b0075c82875791f8caee5030547a80f8483) | Loading 不再读取可变资源表，改用 EntryCount、FindAsset 和 ListenAsset。Unbind 立即撤销该目标的监听，不影响同键的其他读者。见 `AssetOnlyObserverCanCancelAndNeverTakesOwnership`、`UnbindingOneTargetKeepsOtherReadersAndTheBorrowedEntry`。 | Loading 0.1.1 声明 Groups preview.3，旧声明为 preview.1。借用不增加持有计数，需要持续持有时用 AcquireAsset。Demo 只装 Groups。 |
| 4 · GGNetwork [`9bd8b3c`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/9bd8b3ccbe5a6b1b901fa89c4a6cc3ee3d70eb55) | HttpDNS 时钟抛错时所有共享等待者结束并允许重试。时钟回调关闭解析器时取消当前请求。见 `ClockFailureCompletesSharedWaitersAndAllowsRetry`、`ClockDisposingResolverCancelsCurrentRequest`。 | HttpDNS preview.3 使用 Transport preview.6，原声明为 preview.5。安装用 [导出提交](https://github.com/gonglei007/GGFramework-GGNetwork/tree/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d/HttpDNS)，与完整工程的提交不同。 |
| 5 · GGUI [`f686e9a`](https://github.com/gonglei007/GGFramework-GGUI/commit/f686e9a04d81126b785fbacb1fa3323b67a22e8e) | 完整工程把 Core 从 0.1.1 升到 0.4.0-preview.3，与其余使用 Core 的框架宿主一致。 | 独立 UGUI/TMP 仍是 preview.5，无新增 Core 依赖。 |
| 6 · Demo [`1b265e7`](https://github.com/gonglei007/GGFramework-Demo/commit/1b265e7fcd4bd002af51fa4ddec47c1f2ae7c4f6) | 大厅、资源作用域、联机恢复及验证代码改用借用上下文。[锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/1b265e7fcd4bd002af51fa4ddec47c1f2ae7c4f6/unity_project/Packages/packages-lock.json) 增加 Session。 | 保留基线 [`4701bbe`](https://github.com/gonglei007/GGFramework-Demo/commit/4701bbe0fe4262f7f08160b2cb89b13877c4cfbe) 的性能测试。锁定的 ClientStartup 仍为 `7c3f47e`。 |

## 验收记录

推送前从本地 Git 对象解析候选标签，沿用 Git UPM 地址和路径。用 Unity 6000.7.0f1，Runtime 的最低版本单独使用 6000.3.13f1。点击项目名查看测试名、报告摘要或探针输出。

| 范围 | 通过结果 |
| --- | --- |
| [GGClient Runtime](evidence/module-boundaries/GGClient-Runtime.json) | 独立宿主 16/16，Editor 与 Windows Player 各 6/6 |
| [GGClient 四包](evidence/module-boundaries/GGClient-All.json) | 49/49，Editor 与 Windows Player 各 15/15。此组合使用 Startup 公开标签 `74628d0` |
| [GGUser](evidence/module-boundaries/GGUser.json) | EditMode 102/102，PlayMode 14/14。另导出 Session 压缩包，SHA-256 为 `67aebe80a52fa6c290d35b12cbe9ec28919b25cd9f825d378765afbd1a735538` |
| [GGResource](evidence/module-boundaries/GGResource.json) | EditMode 53/53，PlayMode 3/3 |
| [GGNetwork](evidence/module-boundaries/GGNetwork.json) | EditMode 185/185 |
| [GGUI](evidence/module-boundaries/GGUI.json) | EditMode 33/33 |
| [Demo](evidence/module-boundaries/Demo.json) | 11/11 阶段。EditMode 298/298，音频 PlayMode 15/15，Editor 冒烟 225/225，Windows x64 Mono Player 冒烟 224/224。启动各 90/90，生命周期 Editor 三轮各 44 项另加 3 项检查，Player 44/44，独立 UGUI 14/14 |
| [D3D11 性能](evidence/module-boundaries/performance.json) | 对象池、UI、特效、网格与房间场景通过。RTX 4060 Ti 单机四轮房间 A/B 各 512 / 128 次绘制。B 的就绪时间约 50 ms，高于 A 的 12–22 ms。不可据此推断移动端表现 |
| Android | [ARM64 IL2CPP 开发包](evidence/module-boundaries/android.json) 首次导入 24/24，构建、提交号、96 个样例文件与签名检查通过。独立检出暂存到 D 盘，初次导入超时上限从 12 分钟调至 60 分钟，未修改构建及校验规则。真机未跑 |

[Demo 安装回读](evidence/module-boundaries/installed.json)逐包核对 24 个 Git 引用、锁定提交、包清单与声明依赖。将 Library/PackageCache 中的 package.json、C#、asmdef 和 asmref 与各提交目录相比，统一换行后 227 个文件一致。已安装包间共 15 条依赖，未安装 Loading、Outbox、SecureStorage。框架快照的另外 3 条依赖来自 Loading 和 SecureStorage。

## 如何复核与回退

- 在同级目录检出各仓库及导出标签，在 Docs 运行 `node tools/generate-framework-architecture.mjs --check`、`node tools/sync-demo-dependencies.mjs --check`、`node tools/check-package-boundaries.mjs`。最后一项核对本次对齐目标、包间具名程序集引用和交互图内嵌数据，不要求历史快照也满足相同版本策略。
- 若需回退，先将 Demo 源码、manifest 与锁文件一起还原到 [`4701bbe`](https://github.com/gonglei007/GGFramework-Demo/commit/4701bbe0fe4262f7f08160b2cb89b13877c4cfbe)。原组合为 Runtime 0.1.1、Flow 与 Recovery preview.1、Groups preview.2、HttpDNS `35d90b2`、Channels `f30d0c8`、网络适配器 `26f93c5`、启动适配器 `a6ace65`，不单装 Session。独立 Loading 消费方同时恢复原 0.1.0 与其原锁。保留所有旧标签。本轮未实机演练此回退。
- GGUI 实体 Tab、Shift+Tab、Esc 和鼠标确认仍待验。原生渠道 SDK、支付沙箱、Android 真机及正式版签核均不在本轮通过范围。见[发布清单](release-acceptance-checklist.md)。
