# preview.17 热更新联调与事故演练

适用于 0.1.0-preview.17 的四个预发布包。按宿主选择适配器，纯资源模式不安装代码适配器。发布、续签和暂停放量沿用 [preview.16 演练](16-production.md)。下列处置按一次启动和一个安装根执行。回退以整套配置、二进制资源和逻辑为单位。

[GGHotUpdate](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-v0.1.0-preview.17) · [Editor](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-editor-v0.1.0-preview.17) · [ToLua](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-tolua-v0.1.0-preview.17) · [HybridCLR](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-hybridclr-v0.1.0-preview.17)

[Demo 锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/packages-lock.json)直接引用核心、Editor 和 ToLua 的 Git 标签。HybridCLR 在独立工程中按同一版本解析，四包均锁定到 [fa1651b](https://github.com/gonglei007/GGFramework-GGResource/commit/fa1651b449374cd8f36c03da59c9f806d5ba5884)。

## 客户端接入

```mermaid
flowchart TD
    A["完整验证并登记启动 ID"] --> B["执行工厂和代码入口"]
    B --> C["暂停计次，复查新旧授权与有效期"]
    C -->|通过| D["原子切换，镜像同步，下载收尾"]
    C -->|拒绝| E["保留磁盘退路，停止已失效的运行时"]
    D --> F["恢复同一次启动计次，交给业务"]
    F -->|首屏通过| G["确认健康"]
    G --> H["空闲时清理退役目录"]
    F -->|确定业务失败| I["隔离本次版本，关闭运行时"]
    I -->|上一版健康且可用| J["新进程验证并恢复上一版"]
    I -->|无法确认退路| K["停用，检查存储或进入救援"]
    F -->|用户主动取消| L["放弃本次启动"]
```

1. 严格模式设置 `requireRollback` 和足够的 `minimumRollbackSeconds`。在 Unity 线程同步读取宿主授权，策略可变时为 `AuthorizationRevision` 提供单调修订号。预检结束后还要复核两端。授权被拒的旧运行时会停止。遇到 `RollbackUnavailable`、IO 或授权异常时，检查 `Active`、`RecoveryError`、`PersistenceError` 和适配器重启要求，禁止继续使用已缓存的旧对象。
2. 工厂执行和业务接管后仍计次。提交与镜像维护期间退出不会增加本次失败计数。公开调用返回后尽快完成真正的首屏检查。上报时用 `Channel + Platform + Version + StartupAttemptId` 串联各阶段，按 `Sequence` 对照发布决策，按 `OperationId` 区分每次调用。旧日志缺失的启动 ID 留空。
3. 只在验证通过后确认健康。在空闲期单独调度 `CleanRetiredAsync`，等待完成后再更新或释放管理器。清理保护内存及主备选择引用，持写租约，目录之间可取消。启动前废弃下载的恢复及空间不足时经批准的回收仍生效。监控可用空间、清理时长和失败重试。
4. 日志原格式通过校验后升级到 schema 8。旧主包不能直接读取升级后的日志。降级前演练独立根目录、可信包内基线和联网授权。保留安全日志，禁止通过清空目录绕过撤回记录。

## 首屏判坏

下面代码位于受保护的运行时返回后。业务检查应区分确定的内容错误和临时服务故障。传给上报接口的是本次启动 ID。过期回调没有资格隔离新启动。

```csharp
var active = manager.Active;
if (active == null) return;
var attempt = active.StartupAttemptId;
if (await CheckFirstScreenAsync(active, token))
{
    manager.ConfirmHealthy();
    return;
}
var result = await manager.ReportUnhealthyAndRollbackAsync(attempt, "first-screen", token);
```

| 观察结果 | 宿主和 QA 的处置 |
| --- | --- |
| RestartRequired | 停止使用当前对象，退出进程。断网启动验证上一套的配置、Bundle 和代码入口，成功后再确认。要求在线时先取得有效授权 |
| NoUsableRelease | 排查磁盘、撤回与有效期。保持停用，进入可信包内救援或联网修复。没有可用旧版时不显示回退成功 |
| Declined | 核对管理器、当前尝试和持久化状态。禁止把旧回调重定向到新启动 |
| 写入异常 | 停止业务，恢复存储，检查隔离意图是否重放。双写均失败时无法保证下次启动已有本地隔离，立即配合线上撤回 |

只对确定的业务失败执行隔离。用户取消可调用 `AbandonStartup()`。禁止通过虚假确认换取回退资格。加载 HybridCLR DLL 后须在新的进程中恢复。隔离后使用全新的版本 ID 发布修复。

## 值班指令与重试

假设 v2 正在运行，v1 是已确认的上一版。运维先停发，必要时用更高序号撤回 v2，确保后续线上决策与处置一致。可信宿主将同一条指令映射为 `await manager.RollbackToAsync("v2", "v1", "incident-17", token)`。每次重试保留原操作 ID。不要自动重试交换式 `RollbackAsync`。

- Installed 后检查首屏并确认。Current 表示目标已在运行，确认它仍是业务期望版本。指令不会再次交换版本。
- NextLaunch 或 RestartRequired 只表示排队。记录下一次启动的真实结果，在线决策可能覆盖排队。Declined 时停止自动重试，检查期望版本、操作 ID、目标健康状态和冲突队列。
- 操作记录随选择文件原子保存。服务端还应按设备和发布序号去重。多次重新安装、选择文件损坏后的旧镜像恢复及业务数据写入，均需要单独的处置方案。

## 构建机上的性能复测

2027-01-02 在 Windows 构建机运行 .NET 进程夹具，使用签名版本集、临时目录、本地传输和轻量工厂。每个文件 128 字节，v1、v2 已确认，v3 排队。首轮复核两个目录，再轮询 10 次，P95 为 10 次中的最大值。晋升和回退各开新进程一次，时间单位为毫秒。另行清理在回退返回并确认健康后单独计时，包含扫描和删除。该阶段中断不应增加失败次数。

| 每版文件数 | 首轮查询 | 后续 P50 | 后续 P95 | 每轮分配 MiB | 晋升 v3 | 回退 v2 | 另行清理 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1000 | 193.0 | 58.4 | 285.9 | 5.5 | 3076.4 | 2158.3 | 143.5 |
| 10000 | 938.2 | 516.9 | 534.4 | 53.4 | 2982.3 | 2060.4 | 759.9 |
| 50000 | 31793.4 | 3100.5 | 4431.0 | 299.0 | 15993.9 | 21464.3 | 11372.0 |

单目录另测 6 种布局，每种轮询 100 次。5 万个小文件的 P95 为 2756.8 毫秒。2 GiB 单文件的缓存命中 P95 为 0.10 毫秒，变更后的重验为 1444.1 毫秒。使用相同输入独立复测时应记录主机负载和文件系统缓存状态。

5 万文件仍有明显的等待与内存分配开销。回退交接和后续维护都要单独留出时间。优先合并小文件并依据终端预算限制轮询频率。历史版本的主机负载和统计口径不同，不能从单次样本推断固定提速比例或移动设备时延。

## 本地验收记录

2027-01-02 使用 Unity 6000.7.0f1 在 Windows 本地验证。源码基线为 GGResource `43d72c0` 和 Demo `dab43dd`，叠加本轮改动。隔离验证快照 `147cb93` 仅在本地。核对四包 64 个源码文件，启动工程的核心、Editor 与 ToLua 归档及导入缓存一致，独立矩阵引用同源代码。报告不代表远端 Git 标签验收。

| 验收范围 | 结果 |
| --- | --- |
| 自动化 | 框架 147 项、Demo 工具 118 项、文档锁测试 3 项和包边界检查全部通过 |
| 桌面 | CsAsync 11 阶段、协程 6 阶段。EditMode 351 项，PlayMode 15 项通过 |
| Editor 和 Windows Player | 两条路径各有 308 和 307 条冒烟断言，各含 137 条热更断言。完整启动分别为 CsAsync 196 条、协程 190 条 |
| 恢复 | 两条路径在 262144 字节处中断并跨进程续传。业务状态恢复到 v1。纯资源 3 个进程、HybridCLR 17 个进程通过，含真实 DLL 加载后重复判坏与离线恢复 |
| Android | 三份 ARM64 IL2CPP APK 通过签名及静态检查。主包 98 项测试资源，包含 libtolua.so 和 libggreward.so。另两包均未带入这两份插件。未连接设备运行 |

第一次框架回归暴露了旧的清理预期、测试绑定不一致和主机内存不足。修复用例并错峰重跑通过。Unity 初次导入发现新增测试变量重名，修正后重新打包。首次桌面 Player 在第 125 条检查后达到 600 秒总预算。文件压力测试结束后，在全新目录重跑全部桌面阶段通过，没有增加超时或删除断言。保留首轮失败记录。验收范围不含真机、实际 CDN 和线上业务数据迁移。

## 放量检查

QA 需要记录主选择落盘、镜像同步、清理中断和接管后的强杀结果。前几项不得误隔离，真实未确认退出达到阈值后必须隔离并能追到上次启动。分别在立即激活、排队、热轮询和冷启动时撤掉一端或两端授权，确认没有错误晋升。再验证同一事故指令重试、过期指令、旧版不可用和上报写入中断。

正式放量还需实测目标设备弱网、低空间和进程回收，演练实际 CDN 停发、续签、撤回、密钥轮换及灰度停止条件。确认旧版能读取新版存档，支付和奖励写入具备幂等或补偿措施。APK 构建和静态检查无法替代这些验收。
