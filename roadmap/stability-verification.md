# 正式发布前稳定性复验

2026-12-27 · [验收清单](release-acceptance-checklist.md) · [报告摘要与 SHA-256](evidence/stability-regression.json) · [剩余放行项](#剩余放行项)

本次复验覆盖 [P2 记录](p2-verification.md) 中的桌面冷启动与旧版退出确认。Demo 起点为合入音频的 [fe75c08](https://github.com/gonglei007/GGFramework-Demo/commit/fe75c0809e7eeb6a1b0c66778bd2ef707b899d54)，验收版本为 [8c17451](https://github.com/gonglei007/GGFramework-Demo/commit/8c174515e9a48f72d4753925a0e21bd6e39d4eb6)。GGUser 旧宿主单独验证，五个 GGUser UPM 包均未改版。三个首发包仍为 R3，发布准备度 60%。

## 机械硬盘与特效时序

使用 Windows、Unity 6000.7.0f1，工程在机械硬盘。旧版首次完整基线通过。随后在隔离工程复现了两种不同的失败，不能据此还原上次远端机器上的全部时序。

| 对照 | 观察与修复 |
| --- | --- |
| 冷导入后直接启动 Editor 冒烟 | Unity Ads 4.16.4 的 MobileDependencyResolverInstallerUnity 在批处理模式触发移动依赖导入。冒烟开始后出现 4 次同步重编译及程序集重载，其中一次刷新耗时 113.599 秒，最终触发 100 秒看门狗。 |
| Win64 构建机设置 | [启动器](https://github.com/gonglei007/GGFramework-Demo/blob/8c174515e9a48f72d4753925a0e21bd6e39d4eb6/tools/ci/RegressionProcess.ps1)只为 Demo 的 Win64 预导入和桌面 Editor 子进程设置 `UNITY_THISISABUILDMACHINE=1`，启动后恢复父环境。冷导入与回归结束后均未生成 Assets/MobileDependencyResolver。工具测试 50 项通过，含启动抛错时的环境恢复。 |
| 旧版晚读 | [根粒子](https://github.com/gonglei007/GGFramework-Demo/blob/8c174515e9a48f72d4753925a0e21bd6e39d4eb6/unity_project/Assets/FrameworkShowcase/Effects/Resources/ShowcaseEffects/ShowcaseHit.prefab)只在第 0 秒爆发，寿命 0.5525 至 0.85 秒，实例 1.5 秒后回池。刻意延迟 1.8 秒后读到播放已结束、粒子为 0，旧逻辑在 15 秒后报 Hit particles emit。 |
| 新版正向与反向 | [冒烟用例](https://github.com/gonglei007/GGFramework-Demo/blob/8c174515e9a48f72d4753925a0e21bd6e39d4eb6/unity_project/Assets/FrameworkShowcase/Effects/ShowcaseSmoke.Effects.cs)在加载完成时检查播放状态。若还未模拟首帧，推进当前系统 1/60 秒，禁止重启或注入粒子。另一次播放完全由引擎驱动并等到自然回池。对照中禁用发射器后读到 0，发射断言如期失败。 |

升级时的 Editor 记录为 `[Hit probe] frame=126 time=0.01666667 count=28`，Windows Player 为 `[Hit probe] frame=20777 time=0.01666667 count=28`。两条新增检查均进入 Editor 和 Player 的必需断言。原 15 秒等待、100 秒冒烟看门狗及热更新进度规则保持有效。故障注入只在临时检出运行，未计入通过次数。

## GGUser 旧宿主

[UIAdaptor](https://github.com/gonglei007/GGFramework-GGUser/blob/f5a47b898e46ae9650ec5fdbb16e09705c3389fd/GGUser/Assets/Scripts/GGUser/Adaptors/UIAdaptor.cs) 没有弹窗时对确认请求返回 false，对通知返回 true，允许空回调。NativeSDK 的 QuitGame 与 ZhiShangSDK 的 GameQuitDlg 汇入 [UserSystem.ConfirmQuit](https://github.com/gonglei007/GGFramework-GGUser/blob/f5a47b898e46ae9650ec5fdbb16e09705c3389fd/GGUser/Assets/Scripts/GGUser/Systems/UserSystem.cs)。只有首次明确同意才退出。取消后再同意、重复同意、切换 SDK 后的旧响应均不再触发退出。主动登出成功后的原有退出策略保留。

[测试](https://github.com/gonglei007/GGFramework-GGUser/blob/f5a47b898e46ae9650ec5fdbb16e09705c3389fd/GGUser/Assets/Tests/EditMode/SDKInjectionTests.cs)向两条真实渠道回调入口传入模拟事件，替换进程退出动作并计数。GGUser 单独复用 Library，在 [f5a47b8](https://github.com/gonglei007/GGFramework-GGUser/commit/f5a47b898e46ae9650ec5fdbb16e09705c3389fd) 通过 105 项 EditMode、14 项 PlayMode，回退到 `11f54c9` 通过 102、14 项并观察到旧默认同意契约，再升级通过 105、14 项。旧版回退会恢复该风险，回退前必须接入实际弹窗或保留修复。

Demo 的 [NativeSDK](https://github.com/gonglei007/GGFramework-Demo/blob/8c174515e9a48f72d4753925a0e21bd6e39d4eb6/unity_project/Assets/ggsource/Scripts/User/NativeSDK/NativeSDK.cs) 在缺少回调时不执行退出，[ZhiShangSDK](https://github.com/gonglei007/GGFramework-Demo/blob/8c174515e9a48f72d4753925a0e21bd6e39d4eb6/unity_project/Assets/ggsource/Scripts/User/ZhiShangSDK/ZhiShangSDK.cs) 只接受 Yes。两者没有调用旧 UIAdaptor，不能用 Demo 通过代替 GGUser 验收。

## Demo 完整回归与回退

原版基线独立运行。另一份原版检出切换到修复版，从空 Library 开始，随后在该工程保留 Library 回退和再升级。回退时为旧脚本显式提供相同的构建机标记。四次均重建 Windows x64 Mono Player，D3D11 性能检查均通过。

| 操作 | Demo | EditMode | PlayMode | Editor 冒烟 | Player 冒烟 | Editor 启动 | Player 启动 | 阶段 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 原版基线 | [fe75c08](https://github.com/gonglei007/GGFramework-Demo/commit/fe75c0809e7eeb6a1b0c66778bd2ef707b899d54) | 319 | 15 | 252 | 251 | 90 | 90 | 11/11 |
| 冷启动升级 | [8c17451](https://github.com/gonglei007/GGFramework-Demo/commit/8c174515e9a48f72d4753925a0e21bd6e39d4eb6) | 319 | 15 | 254 | 253 | 90 | 90 | 11/11 |
| 回退 | [fe75c08](https://github.com/gonglei007/GGFramework-Demo/commit/fe75c0809e7eeb6a1b0c66778bd2ef707b899d54) | 319 | 15 | 252 | 251 | 90 | 90 | 11/11 |
| 再升级 | [8c17451](https://github.com/gonglei007/GGFramework-Demo/commit/8c174515e9a48f72d4753925a0e21bd6e39d4eb6) | 319 | 15 | 254 | 253 | 90 | 90 | 11/11 |

四份安装快照逐字节相同，25 个框架包、237 个源码与清单文件、15 条内部依赖零差异。LF 规范化锁 SHA-256 为 `318dd0476652553ffeef36cfc5547ff5e0a1cd0073531ab9a37d60ea3fd51c51`。本次切换的是宿主和验收脚本，未改变 UPM 包版本。再升级后另验服务重启结算、角色和相机移动、NavMesh 追逐、音频抢占与场景卸载。

最终提交的 Android ARM64 IL2CPP 开发包通过签名和包内容检查，APK SHA-256 为 `2277ada523f229481ee2bce3ee35b492927af9e5d2a9838a12c81dbe5444f69f`。设备状态为 `NotRun`。

### 首次失败与复跑

最终候选首次冷启动的粒子和晚读断言均通过，随后出现 Curl 56 连接中止与 Retried HTTP 503 超时。该次与另一个 Android 构建重叠，尚无证据认定因果关系。保留第一次报告摘要，原提交在同一 Library、新报告目录从第一阶段重新运行。请求仍限 10 秒，等待仍限 15 秒，继续要求手动重试只增加一次请求。失败和诊断用例均未计入通过总数。[12 月 28 日跟进](http-retry-verification.md)已补双端时序、延迟与断连对照，并完成同一候选的升级回退。

## 推送后的独立复验

[GGUser Unity 回归](https://github.com/gonglei007/GGFramework-GGUser/actions/runs/52078017573)通过两个阶段。[Demo Unity 回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52078040156)桌面 11 个阶段及 D3D11、结算、移动、追逐、音频检查通过。Editor 和 Windows Player 均观察到 28 个粒子，均确认 HTTP 503 手动重试只增加一次请求。Android ARM64 IL2CPP 构建和签名检查通过，工作流未运行真机测试。

两仓上传日志与 GitHub 归档记录的 SHA-256 一致。完整摘要见[机器报告](evidence/stability-regression.json)。Docs 本地 15 项测试通过，按主线检查 10 仓 2,400 个 C# 文件，未发现未登记副本。

## 剩余放行项

- [ ] **C1、C2、C4**　按 [R4 签核单](first-wave-r4-signoff.md)逐包确认许可与署名、首发 API、支持矩阵、三处旧依赖策略、正式分发入口与发布顺序。
- [ ] **C3**　GGUI 实体键鼠复验 Tab、Shift+Tab、Esc、鼠标 Yes，记录焦点、结果、操作者和对应 Player 与依赖锁摘要。
- [ ] **扩展平台证据**　Android 真机检查和真实渠道 SDK 退出、取消、登出回调仍需单列。APK 检查与模拟事件仅覆盖自动化范围。
- [ ] **R4 → R5**　按获批方案重新打包、回读候选并签署。正式分发后从公开入口干净安装，核对提交、版本、SHA-256 与依赖锁，按同一版本复跑完整组合和回退，完成发布签署。
