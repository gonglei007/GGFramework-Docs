[热更新岗位手册](README.md) / 构建与工具 · preview.10

# 用 Release Manager 做一次本地发布

用 Unity 6000.7.0f1 打开 Demo 的 `unity_project`。以下路径均相对此目录。先为演练选一个空输出目录，同一轮 v1 和 v2 共用它。

![配置摘录 · 由 v2.json 排版，显示每组源目录和包含规则。](images/profile.png)

*配置摘录 · 由 v2.json 排版，显示每组源目录和包含规则。*

## 从 v1 开始

1. 运行 `GGFramework → Demo → Build Sample Bundles`，等 Console 完成。打开 `GGFramework → Demo → Hot Update → Open v1 Release Profile`。通用入口是 `GGFramework → Hot Update → Release Manager → 打开 JSON`。
2. 核对输出目录。默认是 `Build/ShowcaseReleases`。点「预览差异」，核对三组新增和客户端范围，再点「发布到本地目录」。在输出下核对 `release-sets/v1.json` 和 `release-sets/current.json` 内容。
3. 同一菜单打开 `Open v2 Release Profile`，核对输出相同。先预览，确认表和脚本有修改、旧文件移除、包名变化，再发布。核对 current.json 选中 v2，v1 仍可读。

## 只发一张表

点「生成下一版」，指定 table 的新源目录。为 bundle 和 asset 勾选「复用已发布快照」，组版本填回 v2。预览后另存 JSON，验证版本集引用新表和两套原组快照。

> 重复版本号会被拒绝。先核对已有快照，改用新版本号或全新演练目录。窗口发布不会自动替换游戏大厅内置的回环样例。

[发布窗口说明](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/release-manager.md) · [Demo 配置](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/HotReleaseProfiles/v2.json)

---

# 预览差异和实际下载量为什么不同

预览基线来自输出目录的 `release-sets/current.json`。没有基线时按首次发布核对。若原本预计只改一个文件却显示全部新增，先核对输出目录。

![交互图截图 · 统一下载的最后一步。脚本重试成功，业务仍运行 v1。](images/download.png)

*交互图截图 · 统一下载的最后一步。脚本重试成功，业务仍运行 v1。*

## 发布前核对

1. 比较新增、修改、删除和整组移除。v2 的 `items.csv` 与 `Hotfix/Reward_HF.lua` 应变化，asset 下的 `obsolete.txt` 应移除。两个组都要能读到相同内容的 `shared.txt`。
2. 确认 `include` 大小写和相对目录，排除规则优先。v1 支持 1.2.*，v2 增加 1.3.*。同一份 v1 → v2 升级演练可用 1.2.3。复用组沿用历史范围。
3. 区分散文件估算、压缩包大小与实测网络字节。预览按 SHA-256 去重，实际还受本机缓存、断点、清单、压缩和重试影响。图中 129 KiB 只用于演示。

## 转交 QA 和运维

交付版本集描述、各组版本与摘要、适用范围、构建平台和预览差异。保留不可变输出。若发布途中断，先查描述及快照是否存在，按实际情况复验后复用或改用新编号。

> 下载完成后仍要准备候选并提交主选择记录。不要以进度条到达 100% 作为版本生效的证据。

[演示统一下载](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#download) · [下载与版本集说明](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/hot-update.md)

[填写交接记录](10-forms.md) · [返回岗位目录](README.md)
