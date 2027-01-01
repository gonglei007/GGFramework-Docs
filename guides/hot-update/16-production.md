# preview.16 热更新停发、启动与回退演练

适用于 [0.1.0-preview.16 四个发布包](../../roadmap/package-status.md)。所有场景都以同一套配置、资源和代码为单位。客户端先统一升级核心包、Editor 和所选适配器，纯资源项目不安装代码适配器。发布工具、CDN 和值班步骤沿用 [preview.15 发布与回退手册](15-production.md)。四个标签均指向 [GGResource 43d72c0](https://github.com/gonglei007/GGFramework-GGResource/commit/43d72c0835c65dbeb3cd292568a4806be871fd8c)。

[Demo 主工程](https://github.com/gonglei007/GGFramework-Demo/blob/692d3e7afadf5a2625cd3ffbdc0ed576610b5412/unity_project/Packages/manifest.json)通过 Git UPM 标签直接安装核心、Editor 和 ToLua。[独立工程矩阵](https://github.com/gonglei007/GGFramework-Demo/tree/692d3e7afadf5a2625cd3ffbdc0ed576610b5412/tools/runtime-matrix)分别安装纯资源组合和同版本 HybridCLR。验收时请核对锁文件的 hash 与上述提交一致。

## 客户端如何选择版本

假设 v1 为上一健康版，v2 为当前健康版，v3 已排队，计划下次启动安装。服务端随后发布序号 4，暂停 v3 或改推 v4。

```mermaid
flowchart TD
    A["客户端收到序号 4"] --> B["持久化发布决策的序号与指纹"]
    B --> C{"能否完成选择文件更新"}
    C -->|能| D["清理旧队列并处理新目标"]
    C -->|被占用或进程退出| E["保留已有选择文件"]
    E --> F["下一次启动先恢复日志，再核对候选授权"]
    F --> G{"符合最近决策且允许离线晋升"}
    G -->|否| H["独立验证 v2，必要时恢复 v1"]
    G -->|是| I["验证旧版可回退，准备候选"]
    I --> J["完整复验、检查宿主策略，再提交选择"]
    H --> K["联网复核，禁止提示安装旧候选"]
```

强制在线的宿主先取得本次有效在线决策。已经断网的客户端无法获知尚未送达的暂停。需要禁止某版继续运行时，按原流程发布更高序号并显式撤回，不能只降低灰度比例。发布序号写入失败且没有可重放的意图文件时，不应记录为已送达。

## 各岗位的处理动作

| 岗位 | 核对动作 | 通过条件 |
| --- | --- | --- |
| 发布、运营 | 暂停 v3 后检查目标、比例、稳定版和客户端已接受序号 | 已接受新决策的客户端断网重启不再晋升旧候选。继续发布时使用新序号 |
| 客户端 | 使用稳定分桶，生产建议启用 requireRollback，并给 minimumRollbackSeconds 留足启动和重启时间 | 收到 promotion-held 或 RollbackUnavailable 不提示安装。仅在 Active 有效时继续业务 |
| 配置、资源、逻辑 | 使用同一 ReleaseView 读表、加载 Bundle、调用入口。保持候选初始化可释放 | 三组数据和行为对应同一版本。全部验证通过后才 ConfirmHealthy |
| QA | 检查上一版被占用、当前授权过期、候选已排队、换目标和中断的组合 | 当前版可独立续签。回退基线不可用时不允许继续升级 |
| 运维 | 以 OperationId 关联事件，结合 Sequence、Role 和 Version 分组，分别统计验证、下载、启动和健康确认 | 能区分业务加载失败、存储故障、等待新决策、实际隔离和整体回退 |

## 客户端事件与边界

| 观察结果 | 处理 |
| --- | --- |
| promotion-held | 候选等待最新授权复核。保留缓存，联网后重新调用 UpdateAsync。不要依据 HasQueuedRelease 单独提示安装 |
| commit-verifying | 工厂已返回，正在执行提交校验。此阶段进程退出不计一次候选启动失败 |
| activation-check | VerificationMilliseconds、HashedFiles 记录首次校验。CommitMilliseconds 记录提交和收尾，不含工厂时间。与随后 activated、healthy 关联 |
| rollback-unavailable | 核对 Role、Reason 和错误。当前整套能启动时继续业务，限频重试。没有可启动版本时进入包内救援或修复页 |
| factory-failed、quarantined | 分开统计不可逆加载、内容错误和未确认退出。HybridCLR 已加载程序集后需退出当前初始化并按要求重启 |

工厂执行期间仍记录启动尝试。最终选择前重新记入同一次尝试，直到宿主明确确认健康。正常取消可显式放弃，不能无条件确认。应用被系统回收和真正崩溃仍可能在这些阶段产生相同的未确认记录。

## 验收顺序

1. 在 NextLaunch 和 RestartRequired 下分别重放停发、换目标、上一版被占用和续签中断。检查断网重启未进入旧候选工厂。恢复放量后检查授权续签和晋升，显式回退仍可用。
2. 把当前版旧授权置为过期，提供与本地内容一致的新授权。占用上一版目录或授权文件，确认当前版启动且没有晋升，再解锁重试。
3. 在最终回退基线预检期间变更宿主策略。确认没有写入被拒绝的候选，原选择和旧实例保持可用。再连续三次中断提交校验，检查下一次仍可安装。另用真正的初始化失败验证隔离。
4. 在实际业务清单上记录双目录轮询、晋升、回退和业务健康确认的分位耗时、分配量与剩余空间。分组合并大量小文件，降低轮询频率后复测。不要放宽正式激活的完整校验。
5. 分开记录 Windows、APK、真机和真实 CDN 验收。Android APK 构建和静态检查不能替代设备实跑。生产放量前仍需在真实渠道演练暂停、撤回、断网、弱网、磁盘不足和告警联动。

## 本地验收记录

2027-01-01，Unity 6000.7.0f1。基于 GGResource `9e915b0` 和 Demo `c620763` 加本次修改，使用隔离副本和本地 UPM 包。本轮本地验证在创建发布标签之前完成，未覆盖同期其他集成改动。

- 框架 141 项、Demo 工具 110 项通过。主工程 11 阶段和协程 6 阶段通过，两种配置的 Editor 和 Windows Player 各含 134 条热更断言。并发负载下发生编译退出、线程创建失败及一次协程停滞超时，串行重跑通过，保留原超时条件。
- Windows IL2CPP 纯资源 3 项、HybridCLR 14 项通过，覆盖暂停放量后中断和断网重启。Player 性能与 13 项专项探针通过。三个 Android ARM64 APK 通过签名和静态检查，未在真机或真实 CDN 上验收。
- Windows 临时目录实测每版 5 万个 128 字节文件，双目录轮询 10 次的 P95 约 14.9 秒，单次回退约 89.9 秒，包含旧目录清理。构建机存在并行任务。此规模需合并小文件并按目标机型复测，不能直接外推线上时延。

## 发布后验证

[远端验收记录](../../architecture/dependency-graph.md#preview16-远端验收)区分包锁提交和实际运行提交。复查时打开 [Demo 工作流](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53151116560)，确认 Verify optional runtime matrix 步骤为成功。常规推送可能跳过该步骤。手动运行 Unity Regression 时启用 `runtime_matrix`。

此前冷导入出现 Windows 1455 和 Git 连接中断。缺失锁定依赖时仅对匹配的 Git 错误重试，冷导入最多执行三次，包锁变动仍会失败。此前的冒烟测试还在保护场景中出现过停滞。Demo 现在把签发完成以及返回 Installed 或 Current 的更新视为进展。只有通过的业务检查能增加总预算，40 秒无进展和 600 秒总上限保持不变。这些调整只涉及 Demo。构建机并发负载和外网稳定性仍会影响结果。

下表来自最终远端构建，用于区分此前本地联调产物。Android 验证截至 APK。

| 模式 | APK 字节数 | SHA-256 |
| --- | ---: | --- |
| ToLua | 52,436,502 | `e6a969cd62bfe7bccba41c6f5e8bdc0ecea6f3b949ca6ad95e62086e52783571` |
| None | 22,225,462 | `7f3d5a50d063b2b7867055d8551880d6be5a05ed19c0c25021b16bd18dff34c0` |
| HybridCLR | 23,507,566 | `ffb58015f8986732cc5b3d18ffdbe765c8c88c1a30cb1f4626075d9347f74d9b` |
