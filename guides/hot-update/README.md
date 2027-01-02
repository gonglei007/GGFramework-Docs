# 热更新岗位手册

适用于 GGHotUpdate 与 GGHotUpdate.Editor 0.1.0-preview.10。以 Unity 6000.7.0f1 的 Demo 为例。选择自己的岗位开始，兼任多个岗位时可以按任务查阅。

[preview.17 联调与事故演练](17-production.md)覆盖启动失败、定向回退、清理和跨进程追踪。

使用 preview.16 预发布版时，请先看[停发、启动与回退演练](16-production.md)。

使用 preview.15 预发布版时请先看[发布、启动和回退演练](15-production.md)。

使用 preview.14 预发布版时，请先看[回退预检与放量演练](14-production.md)。使用 preview.13 预发布版时，请先看[发布隔离、稳定版续签和故障恢复](13-production.md)。使用 preview.12 预发布版时，先看[主包契约和故障处置补充](12-recovery.md)。使用 preview.11 时，先看[运行时选择与跨进程验收补充](11-runtimes.md)。下方 01–10 的截图、PDF 和归档保留原版本。

| 岗位 | 要完成的任务 |
| --- | --- |
| [01　项目负责人](01-owner.md) | 确定本次放量范围和停止条件 |
| [02　数值与配置策划](02-data.md) | 修改 CSV 并核对奖励读数 |
| [03　美术与资源制作](03-art.md) | 交付匹配目标平台的 Bundle 和清单 |
| [04　Lua 开发](04-lua.md) | 验证脚本输入、输出和执行预算 |
| [05　Unity 客户端](05-client.md) | 接入统一激活、启动确认与恢复 |
| [06　构建与工具](06-build.md) | 制作本地版本集并核对增量 |
| [07　测试与验收](07-qa.md) | 复现升级、故障和整体回滚 |
| [08　发布与运维](08-ops.md) | 校验签名、放量、回滚及撤回 |
| [09　客服与运营值班](09-support.md) | 采集反馈并判断转交对象 |
| [10　可复制模板](10-forms.md) | 填写发布单、验收记录和故障单 |

## 一次活动更新如何交接

策划、美术与 Lua 开发交付各自的内容和期望值 → 构建生成版本集 → 客户端准备整套候选 → QA 实测 → 负责人决定范围 → 运维发布并回读 → 客服收集反馈。生产中的审批人和阈值由项目自行确定。

![交互图截图 · 右侧跳到提交并激活后，底部读数一起切换。](images/upgrade.png)

*交互图截图 · 右侧跳到提交并激活后，底部读数一起切换。*

示例用一个版本集固定三组内容的版本，允许复用旧组。先[体验统一下载](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#download)，再看[跨组激活](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#upgrade)和[整体回滚](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#rollback)。点右侧步骤，对照底部业务读数和上方的磁盘选择。Demo 全组演练的 v1 为 10 / Bundle v1 / 7，v2 为 20 / Bundle v2 / 14。最后一列是 Grant(7)。

## 资料边界

- 演示截图来自 [持续更新的交互图](../../architecture/hot-update-architecture.html)。它模拟状态变化。历史大厅图来自 [Demo 原图](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/documents/images/showcase-hot-update-rollback.png)，只用于定位入口。
- 配置配图根据 [构建逻辑](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/FrameworkShowcase/Editor/BuildHotReleases.cs)、[v1](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/HotReleaseProfiles/v1.json) 与 [v2](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/HotReleaseProfiles/v2.json) 整理。报告摘录来自 [Demo 既有 CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51980774126/attempts/3)，其中 Android 只覆盖 APK 静态检查。
- [运行时与下载](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/hot-update.md) · [发布窗口](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/release-manager.md) · [受保护发布与恢复](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/protected-release.md) · [Demo 体验](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/documents/hot-release.md)。命令只在指定仓库和环境使用，正式发布前按实际版本复核。
