# Core 1.0.0-rc.2 发布候选验收

验证日期为 **2026-12-09**。本记录用于 Core 基础包的首发评审；[正式版验收清单](release-acceptance-checklist.md#core)登记放行状态。

## 首发 API 与支持范围

| 范围 | 首发契约 |
| --- | --- |
| Unity 基础运行时 | `Singleton<T>`、`SingletonLifetime`、`CoroutineUtil`、`GTask`、`TaskSystem`、`MainThreadDispatcher`。保留现有程序集名、命名空间与兼容脚本标识。Unity 对象和派发器宿主由主线程创建，工作线程通过 `Post`／`Enqueue` 交付回调。 |
| 状态与对象 | `StateMachine<TState>`、`EventBus`、`Pool<T>`、`GameObjectPool`。调用方管理状态作用域、订阅以及实例归还。 |
| 异步生命周期 | `GenerationScope`、`GenerationToken`、`ResourceRequestQueue<TKey,TRequest>` 及其 `Lease`。代次切换、取消和释放使旧结果失效。实际 I/O 的终止由宿主负责。 |
| 预算与基础工具 | `BudgetedResourceCache<TKey,TValue>`、`PersistentPathResolver`、`FormatUtil`、`NetUtil`、`GZipText`。预算缓存保护当前范围内的条目。GZip 首发覆盖 UTF-8 文本的 GZip 字节与 Base64 读入，保留旧数据兼容。 |

[公开 API 清单](evidence/core-1.0.0-rc.2-api.txt)记录了两个编辑器一致的 19 个导出类型及其公开／受保护声明成员。首发实测范围为 **Windows 上的 Unity 2021.3.45f1、6000.3.13f1 编辑器及各自的 Windows x64 Mono Player**。包清单的 Unity 安装声明仍为 `2021.3`。其他补丁版本、平台、IL2CPP 和 WebGL 没有本轮实测证据。Audio、Persistence 按独立包单独验收。

## 候选来源

- 候选归档 `com.gonglei.ggframework.core-1.0.0-rc.2.tgz`，SHA-256 `6d62f0bf854026be312fb4a0ebf92bafd950b110a20eff325ebe5f3bdace1f2b`。以 [Core 7bb636f](https://github.com/gonglei007/GGFramework-Core/tree/7bb636fafc54521676da4e7ac08a7d98e4ad9876) 为源码基线，写入候选版本号。`Runtime/` 按 LF 规范化后与该提交逐文件一致。
- 升级和回退对照为 [Core v0.3.0](https://github.com/gonglei007/GGFramework-Core/tree/c0567a89ebf3837754eaf504ae10e93a184ea146)，归档 SHA-256 `6c839f02384a9c7c3de884eb840e38e84ea4a05cfaa4bcd74e8df96f1ed803c8`。
- RC.1 的两项 `Task` 返回测试未被 Unity 2021 使用的 Test Framework 1.1.33 执行。RC.2 将其改为有超时的同步 NUnit 入口，保留原后台任务、竞态和断言，并修正了 Player 夹具初始化主线程派发器宿主的步骤。下表仅汇总 RC.2。 [测试兼容补丁](evidence/core-rc2-legacy-runner.patch) · [Unity Test Framework 1.1.33 的限制](https://docs.unity.cn/Packages/com.unity.test-framework%401.1/manual/index.html)

## 实测结果

| 阶段 | Unity 2021.3.45f1 | Unity 6000.3.13f1 |
| --- | --- | --- |
| 新建最小宿主，从同一 tarball 安装并运行 Edit Mode | 115/115 通过，Test Framework 1.1.33 | 115/115 通过，Test Framework 1.6.0 |
| 独立库存宿主 Player | Windows x64 Mono 构建成功，两次实际启动并退出，每轮 20 项断言通过 | Windows x64 Mono 构建成功，两次实际启动并退出，每轮 20 项断言通过 |
| 同一迁移宿主 `0.3.0 → 1.0.0-rc.2 → 0.3.0` | 初装、升级、回退均通过 | 初装、升级、回退均通过 |

独立宿主以库存更新为消费路径，实际运行状态机、事件、对象池、任务／协程和工作线程回派，并验证代次、资源预算、迟到结果隔离及 GZip。迁移宿主的场景和 Prefab 在三个阶段均可重新打开。包内脚本组件引用、资源 GUID、场景／Prefab 字节和既有文本／GZip 数据的哈希均保持一致。候选阶段也读回了由外部编码器生成的旧 GZip 数据。

隔离 [Demo 5baf907](https://github.com/gonglei007/GGFramework-Demo/tree/5baf907fd8aef243ac34f5adf7ae645a74b5a87a)使用同一 Core tarball，其余 12 个框架包按原锁定提交安装。Edit Mode **158/158**，失败和跳过均为 0。上表的 Player 结果来自独立宿主；Demo 的组合 Player 流程留到首批包组合验收。

## 复验与放行

用候选和基线归档创建干净宿主、迁移宿主。在 `Packages/manifest.json` 使用 `file:` 指向待测归档，核对解析后的锁文件与 SHA-256。先执行 Core Edit Mode，构建 Windows x64 Mono Player 并重开两轮。迁移宿主先保存带 `MainThreadDispatcher` 的 Prefab、引用该 Prefab 的场景和旧存档，再按表切换包，核对 GUID、脚本组件、序列化字段和文件哈希。 [机器可读结果与报告摘要哈希](evidence/core-1.0.0-rc.2-results.json)

候选归档保留在本轮本地验收目录。公开发布前仍需确认分发授权、维护人和正式 API 承诺，完成最终标签、包字节与依赖锁的回读。
