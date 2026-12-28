[热更新岗位手册](README.md) / Unity 客户端 · preview.10

# 在业务就绪后确认启动

在 Demo 的 `Packages/manifest.json` 核对 GGHotUpdate 与 GGHotUpdate.Editor 均锁定 0.1.0-preview.10。编辑器包用于构建，宿主负责验证游戏能否使用新内容。

![交互图截图 · 下载中断后复验 v1，交接给大厅，再确认本次启动。](images/standby.png)

*交互图截图 · 下载中断后复验 v1，交接给大厅，再确认本次启动。*

## 接入顺序

1. 为 `HotUpdateManager<GameContent>` 提供持久目录、客户端版本、必需组 table / bundle / asset 和候选工厂。受保护模式再配置渠道、平台、内置公钥、最低序号、分桶和失败阈值。
2. 调用 `UpdateAsync` 检查受保护入口。候选工厂独立解析表、加载真实包、在新 VM 试调脚本。全部通过才返回整套运行时。失败时释放候选，避免提前写全局表或替换旧 VM。
3. 读取 `Active`，为空则进入受限恢复流程。主选择记录提交后从同一实例取三项读数。保持管理器存活到场景加载、账户资料接收、首页和关键业务检查完成，调用一次 `ConfirmHealthy()`。

## 失败如何归类

- 已知用户取消或认证拒绝，在释放前调用 `AbandonStartup()`。内容崩溃保留未确认记录。只有确定的内容错误才映射为内容失败，临时 I/O 和外部服务故障分开记录。
- 记录版本集、启动阶段、失败原因及确认结果。快速重试前等待前一次任务退出并释放写锁。

> 强制在线策略下，每次启动先完成在线验签。未通过前，不能通过本地恢复或回滚绕过限制。

[宿主接入示例](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/protected-release.md) · [Demo 保护用例](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/FrameworkShowcase/HotUpdate/ReleaseExercise.Protection.cs)

---

# 无可用版本时，先判断能否修复

记录 `Active`、`PersistenceError`、`CanRepairSelection` 和授权结果。先保留主备选择、安全日志及异常现场。现场副本按受控权限保存，工单只附脱敏摘要。

![交互图截图 · 主备选择损坏时，从可信 v1 重建，原记录另存证据。](images/repair.png)

*交互图截图 · 主备选择损坏时，从可信 v1 重建，原记录另存证据。*

## 按观察到的状态分流

1. 可用历史仍在时，按策略走正常恢复。临时锁定、访问被拒或磁盘故障时先恢复存储，再重试。`IsMemoryOnly` 为真时分别记录内存版本和磁盘版本。
2. 已取得可信授权但返回 `NoUsableRelease` 时，确认宿主允许回退、没有可用 Active 且没有持久化错误。准备可验证的全量授权和完整包内文件，缺件时停止。
3. 有效选择不存在且至少一份结构损坏，先经过恢复或更新检查。仅在 `CanRepairSelection` 为真时走 `RepairFromBootstrapAsync`，由管理器复读并保存 `.damaged`。正常首装基线走 `InstallBootstrapAsync`。
4. 复核 Active、备份状态与持久化错误，交接业务后确认健康。再冷启动，检查三项读数和旧序号拒绝结果。留意 `LastCleanupError` 和磁盘余量。

> 既有安全日志丢失、校验不通过或撤回意图冲突时停止受保护启动。禁止删除 release-safety.json、扫描目录猜版本或用未验签响应授权救援。

[恢复矩阵与调用条件](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/protected-release.md) · [演示选择修复](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#repair)

[填写交接记录](10-forms.md) · [返回岗位目录](README.md)
