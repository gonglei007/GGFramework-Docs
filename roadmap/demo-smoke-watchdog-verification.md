# Demo Editor 冒烟超时与并发构建验收

2026-12-29 · [Demo 9ca1020](https://github.com/gonglei007/GGFramework-Demo/commit/9ca10209afc5823552e29404c2c4fc3217e913cf) · [验收分支](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52338749070) · [主线](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52344613316) · [逐阶段数据与报告摘要](evidence/demo-smoke-watchdog.json) · [正式验收清单](release-acceptance-checklist.md)

**同一版本的本地、验收分支和主线回归均通过。** 慢盘加并发构建的自然负载下，新旧逻辑各通过两轮。额外加入可重复的累计停顿后，旧逻辑两次超时，修复后两次均完成 269 项。原始并发负载的偶发性仍需跟踪。

## 原因与修改

[商城首轮故障](demo-shop-verification.md#首轮中断与复验)中，Editor 在旧版 PackageSystem 收到 404 后触发看门狗。旧判定把所有普通阶段共用的 100 秒用完视为失败，只有热更新检查通过时才补偿时间。早期慢帧会挤占后续阶段的等待时间，最后一条请求日志不足以定位哪个阶段耗时最多。

对照中，两次都刚完成文件下载阶段的 8 条断言，累计 78 条。结束该阶段时已超出总预算，进入 DNS 后仅 74 和 141 毫秒就失败。两次失败都发生在热更新之前。能确认的是累计超时机制，无法据此断定原事故由单次网络请求、磁盘或某个 Unity 后台任务引起。

- [Editor 看门狗](https://github.com/gonglei007/GGFramework-Demo/blob/9ca10209afc5823552e29404c2c4fc3217e913cf/unity_project/Assets/FrameworkShowcase/Editor/ShowcaseTools.cs)仅在阶段切换且累计通过数增加时允许续期。单次窗口 100 秒，普通流程合计最多 200 秒。空帧、重复通知和已超时的回调不能续期。第一次结束后不再覆盖报告。
- 热更新沿用 40 秒停滞和 240 秒总限，按新增检查对应的累计耗时补偿，含补偿的上界为 440 秒。独立启动、HTTP 单项、Player 及外层进程的时限不变。
- [时序标记](https://github.com/gonglei007/GGFramework-Demo/blob/9ca10209afc5823552e29404c2c4fc3217e913cf/unity_project/Assets/FrameworkShowcase/ShowcaseSmoke.cs)覆盖进入播放、商城、下载、旧包、热更新、导航和网络等阶段。[CI 校验](https://github.com/gonglei007/GGFramework-Demo/blob/9ca10209afc5823552e29404c2c4fc3217e913cf/tools/ci/verify_results.py)检查 23 行时序的顺序、耗时、最长更新间隔与断言计数。成功见 `results.json`，失败见 `failure.json` 的已写入记录。详见[排查说明](https://github.com/gonglei007/GGFramework-Demo/blob/9ca10209afc5823552e29404c2c4fc3217e913cf/tools/ci/README.md#editor-冒烟计时)。

## 慢盘与并发构建对照

Windows、Unity 6000.7.0f1。每版在 D 盘机械硬盘独立检出，从空 Library 导入 26 个锁定的 Git 依赖并构建资源，随后使用独立 Editor 进程重复运行。每版只在第一轮前冷导入，未清系统盘缓存。并发负载为独立 SSD 工程的 Android 导入和 IL2CPP 构建，重叠区间按进程时间计算。下表每格依次列出两轮秒数，普通耗时为看门狗总耗时减去已计入的热更新补偿。

| 条件 | 普通耗时 | 看门狗总耗时 | 结果 |
| --- | ---: | ---: | --- |
| 旧版，自然负载 | 53.419 / 53.721 | 145.850 / 145.048 | 2/2 通过 |
| 旧版，叠加受控停顿 | 105.467 / 103.978 | 105.467 / 103.978 | 2/2 超时 |
| 修复后，自然负载 | 61.194 / 62.759 | 153.939 / 139.489 | 2/2 通过 |
| 修复后，叠加受控停顿 | 128.975 / 127.500 | 196.975 / 223.083 | 2/2 通过 |

旧版基于 41fa7ff 加时序日志，保留原判定。修复版使用与最终提交相同的看门狗和阶段标记。受控轮次只在隔离副本中，于记录指定的 11 次阶段切换前各暂停主线程 7 秒，计划共 77 秒。停顿未写入提交。数据中的 `gapMs` 包含同步工作与调度延迟，不能当作网络耗时。

两次作为负载的构建误继承了桌面专用的 `UNITY_THISISABUILDMACHINE`，Gradle 插件解析失败，只算并发负载。恢复原脚本环境后，第三次负载 APK 按其实际构建提交复核通过。中间候选一项新增测试把 100 秒续期再加 30 秒补偿的截止值误写为 220，已更正为 230 并补充中间断言。最终回归在合入 Player 作用域专项的 628d75d 上重跑，不混用中间产物。

## 最终提交复验

| 9ca1020 | 总耗时（秒） | 热更新补偿 | 普通耗时 | 最长更新间隔 |
| --- | ---: | ---: | ---: | ---: |
| 本地 | 78.057 | 32.106 | 45.951 | 3.446 |
| 远端验收分支 | 82.457 | 34.946 | 47.511 | 4.740 |
| 远端 main | 82.276 | 25.168 | 57.108 | 12.255 |

主线最长更新间隔发生在 `core` 阶段。旧版包下载阶段 `legacy-package` 耗时 12.580 秒，其中最长更新间隔仅 21 毫秒。排查时应将阶段耗时与更新间隔分开看。时序表的 `leftMs` 是阶段结束、续期前的剩余时间，`hotMs` 为截至该阶段累计计入的热更新补偿。

- 本地脚本 74 项通过。三次桌面均为 11/11，EditMode 330/330，含[看门狗测试](https://github.com/gonglei007/GGFramework-Demo/blob/9ca10209afc5823552e29404c2c4fc3217e913cf/unity_project/Assets/FrameworkShowcase/Tests/Editor/SmokeDeadlineTests.cs) 4 项，音频 15/15，Editor 与 Player 冒烟 269/269、268/268，商城每端 19/19。生命周期、启动和 Player UGUI 均通过。
- D3D11 性能和两次 Editor 导入恢复均通过。Player 的 8 项专项覆盖结算、移动、追逐、音频、生命周期、资源租约、渠道和作用域。作用域覆盖两种加载器顺序、正常退出和注入释放异常，终止时监听与对象均为零。
- 三次 Android ARM64 IL2CPP 开发包均通过检查。主线 APK 44,235,493 字节，SHA-256 为 `66899bddca59320307681f8575384506c0370c6e76bf760e9ce8099f05a0e2de`。已回读[主线归档](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52344613316/artifacts/18070919686)和[分支归档](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52338749070/artifacts/18069408598)并分别核对 ZIP 摘要与 12 份 JSON。原始归档保留 14 天。

本次未验证 Android 真机或 GGUI 实体键鼠，不改变正式版签核状态。
