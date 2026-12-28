# 热更新登录、文件替换和大厅清理验收

2026-12-28 · [发布清单](release-acceptance-checklist.md) · [机器记录与 SHA-256](evidence/startup-stability-regression.json) · [上轮发现](http-retry-verification.md#失败记录与放行范围)

[Demo dc8b343](https://github.com/gonglei007/GGFramework-Demo/commit/dc8b343f0103b69f873f3ff7bcb767f3f49e9f37) 在 [ff560df](https://github.com/gonglei007/GGFramework-Demo/commit/ff560df02e93429ef3ce6c1fc6db61d9af1e85c7) 上修复了三条宿主路径。基线、升级、回退和再升级均完成桌面 11 阶段与 D3D11 检查。未改动框架包、包版本或依赖锁。历史故障缺少分项时序，下面可复现的是失败机制，不能断定每一次历史超时或断连都有相同原因。

后续合并版也完成了[升级、回退和再升级](#合并后再跑一轮升级回退)。首批三包仍处于 R3。

## 三项对照

Windows x64、Unity 6000.7.0f1。机械盘上分别新建基线和诊断工程，从空 Library 开始导入，再在各自的同一工程运行后续用例。故障注入只存在于隔离诊断工程。正式回归及远端作业检出提交本身，不包含注入代码。

| 条件 | 旧版 | 修复版 |
| --- | --- | --- |
| 受保护内容加载时，给等待取消的登录增加 16 秒前置延迟 | 登录尚未发出便报 `Missing held login` | 第 4、5 轮各注入一次，回包分别用时 11、7 ms，均成功取消 |
| 模拟服务处理登录后、写入回包前重置连接 | Curl 56 后只报 `Missing held login` | 23 ms 后报告认证阶段、原始 IOException 和请求数 1，按预期失败 |
| 单组和版本集分别占用 `current.json` 650 ms | `Rollback`、`RollbackSet` 均在 `ReplaceCurrent` 失败 | 两组均按 100、200、400 ms 退避后切换并读回成功 |
| 占用单组指针 5.5 秒 | 未单测长锁，短锁下已观察到清理异常遮盖替换错误 | 四次退避耗尽后拒绝通过，保留替换与清理两条异常 |
| 预算纹理延迟 650 ms 销毁 | 大厅释放后的组合断言失败 | 等待清理阶段实测 634 ms，事件、资源和对象池检查通过 |
| 故意保留预算纹理 | — | 5 秒内未释放，按预期失败，只有 `texture=True`，租约数为 0 |

本地时间为 UTC+8。修复版单组锁对照所在冷启动进程与基线 Windows 构建重叠。延迟登录时，Android 工程正在冷导入，升级工程也在执行 Editor 测试。登录断连进程 12:52:12 至 12:55:24 完整落在升级版 Windows 构建的 12:52:11 至 12:55:50 窗口内。并发描述指进程时间重叠，只有显式注入的条件用于对照因果。

### 复现方法

从同一份 Demo 锁文件建立两个隔离副本，只在诊断副本中逐次改变一个条件。每次还原上一处注入，保留首次失败的日志和退出码。机器记录中的 `old`、`pre` 为旧版，后者在清理前记录原异常。`new`、`confirm` 为修复版。退出码 1 代表用例拒绝通过，断连、持续占用和真实残留均应如此。

1. 在 OnlineHeld 进入 `LoadProtectedAsync` 前延迟 16 秒。另一次只在回环服务处理登录后、写响应前重置连接。检查客户端阶段和服务端请求计数。
2. 生成样例包时，在重选 table v2 或最终选回 v2 版本集前，用 `FileShare.Read` 打开对应指针文件，后台计时后释放句柄。核对每次退避和最终读回。
3. 只将大厅预算纹理 A 的销毁延后 0.65 秒，再单独做一次跳过销毁的反例。检查同步持有数与最终残留清单。

### 登录

[启动演练](https://github.com/gonglei007/GGFramework-Demo/blob/dc8b343f0103b69f873f3ff7bcb767f3f49e9f37/unity_project/Assets/FrameworkShowcase/StartupShowcase.cs)将受保护内容加载与等待登录回复分开。登录 POST 发出时才开始计算 15 秒，六轮分别核对一次请求并提交进度。两轮 OnlineHeld 必须先收到成功回复，再取消并检查会话退出。原有 40 秒无进展和 240 秒总上限保留。[回环端](https://github.com/gonglei007/GGFramework-Demo/blob/dc8b343f0103b69f873f3ff7bcb767f3f49e9f37/unity_project/Assets/FrameworkShowcase/ShowcaseServer.cs)在剩余时间内一次写出小型登录响应，记录端口、收发时刻和次数，不记录凭据。真实断连仍应失败，禁止自动重发登录。先看认证阶段和次数，再按端口关联收发记录。

### 文件替换

[样例发布](https://github.com/gonglei007/GGFramework-Demo/blob/dc8b343f0103b69f873f3ff7bcb767f3f49e9f37/unity_project/Assets/FrameworkShowcase/Editor/BuildHotReleases.cs)原先对初次发布已有保护，但直接恢复单组和最终选回 v2 版本集时漏掉了重试。两处现在都由临时单写者目录内的选择逻辑处理，每次重新验证目标，读回 `current.json` 与目标描述文件逐字比较。持续占用最多退避 100、200、400、800 ms，内容不符立即失败。沿用 GGResource 原子替换，不删除原指针或覆盖不可变版本。[新增三项测试](https://github.com/gonglei007/GGFramework-Demo/blob/dc8b343f0103b69f873f3ff7bcb767f3f49e9f37/unity_project/Assets/FrameworkShowcase/Tests/Editor/HotReleaseTests.cs)检查短暂占用、持续占用和内容错配。真实发布环境的并发写入不在此结论内。

### 大厅清理

[大厅关闭验证](https://github.com/gonglei007/GGFramework-Demo/blob/dc8b343f0103b69f873f3ff7bcb767f3f49e9f37/unity_project/Assets/FrameworkShowcase/StartupShowcase.cs)保留故意抛错的交接资源和重复关闭，先同步核对订阅、持有数、缓存和对象池归零。Unity 对场景卸载和对象销毁的完成通知可能跨帧，旧检查只在场景状态变化后多等一帧。现在在原有 5 秒内检查场景、播放、租约、纹理、池对象和两张资源卡，超时逐项列出残留。

## 完整回归与升级回退

同一工程保留 Library，逐轮重建 Windows x64 Mono Player。每行分别统计 EditMode / PlayMode、冒烟及启动断言。生命周期和 UGUI 检查已计入 11 阶段。

| 操作 | Demo | EditMode / PlayMode | Editor 冒烟 | Player 冒烟 | 启动（双端各） | 阶段 / D3D11 |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 基线 | ff560df | 323 / 15 | 255 | 254 | 90 | 11/11 通过 |
| 升级 | dc8b343 | 326 / 15 | 261 | 260 | 91 | 11/11 通过 |
| 回退 | ff560df | 323 / 15 | 255 | 254 | 90 | 11/11 通过 |
| 再升级 | dc8b343 | 326 / 15 | 261 | 260 | 91 | 11/11 通过 |

四份安装快照一致，25 个框架包、237 个源码与清单文件、15 条内部依赖无差异。按 LF 规范化的锁 SHA-256 为 `318dd0476652553ffeef36cfc5547ff5e0a1cd0073531ab9a37d60ea3fd51c51`。54 项 CI 工具测试通过，Editor 和 Windows Player 都核对了 HTTP 503 手动重试只增加一次请求。

再升级后的同一 Player 通过重启结算、移动、追逐、音频与场景生命周期专项。Android ARM64 IL2CPP 开发包通过构建、包内容、签名与 SHA-256 回读。APK 摘要为 `e4b4716b681669eafbba7bd43ee9bb50ee2fad2443942ab79677f652e2a4567e`。Android 的 91 条启动和 115 条热更断言已写入[实机合同](https://github.com/gonglei007/GGFramework-Demo/blob/dc8b343f0103b69f873f3ff7bcb767f3f49e9f37/documents/android-regression.md)，设备状态为 `NotRun`。

### 远端首次失败与复验

[dc8b343 首次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52233393700/attempts/1)的桌面 11 阶段、五项专项、D3D11 和 ARM64 IL2CPP APK 校验通过。随后清理 Android 临时工程时，Unity 仍占用 `Library/DataStore/uds.db`，作业失败。该文件与样例发布的 `current.json` 分属不同路径，分别记录。

同一提交的[第 2 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52233393700/attempts/2)通过 11 阶段、D3D11、五项 Player 专项与 Android 开发包检查。Editor 和 Player 分别记录了六轮单次登录，正常关停时大厅的异步清理分别耗时 9 和 3 ms。重跑的八份公开报告均回读为同一提交。上传日志的归档 SHA-256 与 GitHub 记录一致。

### 合并后再跑一轮升级回退

修复推送后，主线合入 [#19](https://github.com/gonglei007/GGFramework-Demo/pull/19)。[2f7206e](https://github.com/gonglei007/GGFramework-Demo/commit/2f7206ed1f9b4910c24d08a093508dea06e01c24) 包含上述修复，并另增[共享资源租约专项](https://github.com/gonglei007/GGFramework-Demo/blob/2f7206ed1f9b4910c24d08a093508dea06e01c24/documents/player-leases.md)和 [Android 临时工程清理重试](https://github.com/gonglei007/GGFramework-Demo/commit/2807c518a3682f74ca5897865e9509dcd59b3b58)。后者在路径校验通过后每隔 3 秒重试，最多重试 30 次，持续占用仍然失败。

保留上表最后一轮的工程和 Library，继续执行以下三轮。每轮均重建 Player 并回读安装内容。

| 操作 | Demo | EditMode / PlayMode | Editor 冒烟 | Player 冒烟 | 启动（双端各） | 阶段 / D3D11 |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| 升到合并版 | 2f7206e | 326 / 15 | 261 | 260 | 91 | 11/11 通过 |
| 回退到基线 | ff560df | 323 / 15 | 255 | 254 | 90 | 11/11 通过 |
| 再升合并版 | 2f7206e | 326 / 15 | 261 | 260 | 91 | 11/11 通过 |

两张表共 7 轮、77 个通过阶段，7 份安装快照完全一致。合并版 61 项工具测试与六项 Player 专项通过。新增专项覆盖两种释放顺序、两次取消和两次迟到交付。[合并版 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52238716021) 通过，包括 Android 开发包校验和临时工程清理。归档 SHA-256 `fcb46ad0e59f6d07ab93fa5bd85a9aa69cb774c50353d174112e4a6eacfdfa05` 与上传日志一致。两版均未运行 Android 真机。

## 首次失败与证据边界

- 诊断工程两次额外对照启动遇到 Unity Data Store 共享状态未释放，未运行到用例。等待服务退出后复验，清理前捕获了两个原始替换异常。持续占用对照修正临时日志的时长标签并复验，摘要取标注 5,500 ms 的一轮。
- 回退首轮在 Editor 冒烟完成后报告 `Owned Unity helper did not finish teardown`。确认相关进程退出，保留失败报告，原提交从第一阶段复跑。首次失败与反向用例未计入上述 77 个通过阶段。持续跟踪冷机并发导入和 Unity 子进程退出，保留首次失败日志。
- 回退到 ff560df 会恢复此前的登录计时、两条直接指针切换和单帧清理检查。若线上出现丢失回复，核对会话与请求记录，不依赖重复登录掩盖故障。
- [首批剩余放行项](release-acceptance-checklist.md#首批剩余放行项)继续跟踪签核、实体输入、设备及正式分发，以上通过不改变发布准备度。
