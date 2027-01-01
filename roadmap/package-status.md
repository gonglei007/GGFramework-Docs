# 独立包发布状态

[返回框架首页](../README.md) · [Demo 依赖图与版本矩阵](../architecture/dependency-graph.md#demo-独立包与兼容代码) · [功能与发布里程碑](project-status.md)

2026-12-31 更新 GGResource 热更新源码接入。GGFramework 整体处于**公开预览**阶段。9 个模块仓库共维护 29 个独立包或导出方案，28 个有公开版本标签，SecureStorage 仍处于实验阶段。Demo 与 Docs 分别作为集成体验和文档入口持续更新。

[Core](#core) · [GGData](#ggdata) · [GGClient](#ggclient) · [GGResource](#ggresource) · [GGNetwork](#ggnetwork) · [GGUI](#ggui) · [GGUser](#gguser) · [GGRendering](#ggrendering) · [GGAudio](#ggaudio) · [首批候选](#首批候选)

[登录、文件替换与大厅清理](startup-stability-verification.md) · [HTTP 503 重试验收](http-retry-verification.md) · [发布前稳定性](stability-verification.md) · [P2 验收](p2-verification.md) · [P1 升级与验收](p1-verification.md) · [所有权验收](ownership-verification.md) · [四项 P0 修复、组合回归与回退](p0-lifecycle-verification.md)

## 如何选择版本

- **稳定版**适合按该版本的 API 与支持范围接入。**公开预览**和**源码预览**可供试用，升级前请核对变更和回退路径。**实验性**包尚未独立发布。
- **公开标签**链接到对应的发布页或包清单。无标签时可查看源码清单，但清单中的版本号本身不表示已发布。表内包名下方是包 ID 去掉 `com.gonglei.ggframework.` 后的部分。
- **Demo** 列显示实际安装的版本与提交。相同版本号可能对应不同代码。复现实例时使用 [版本矩阵所列的锁文件](../architecture/dependency-graph.md#demo-独立包与兼容代码)，不要直接以最新标签替换。

## Core

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| Core Runtime<br>`core` | 稳定版、公开预览 | [`v0.3.0`](https://github.com/gonglei007/GGFramework-Core/blob/v0.3.0/package.json)<br>[`v0.4.0-preview.3`](https://github.com/gonglei007/GGFramework-Core/blob/v0.4.0-preview.3/package.json) | [`0.4.0-preview.3`](https://github.com/gonglei007/GGFramework-Core/blob/1052d0ba53023e93ebde31654b12ea05cd0e64b9/package.json) | `0.4.0-preview.3` · [`7bb636f`](https://github.com/gonglei007/GGFramework-Core/blob/7bb636fafc54521676da4e7ac08a7d98e4ad9876/package.json) |

**主包**可选择稳定版或预览版。Demo 使用预览版的代次令牌、预算缓存和请求准入。音频及存档由各自仓库独立验收。

## GGData

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| Persistence<br>`core.persistence` | 公开预览 | [`persistence-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGData/blob/persistence-v0.1.0-preview.2/Persistence/package.json) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGData/blob/612b956ad348851c8afccf3b1899fc3fa4f208ae/Persistence/package.json) | `0.1.0-preview.2` · [`612b956`](https://github.com/gonglei007/GGFramework-GGData/commit/612b956ad348851c8afccf3b1899fc3fa4f208ae) |
| Config<br>`ggdata.config` | 公开预览 | [`config-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGData/blob/config-v0.1.0-preview.1/Config/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/Config/package.json) | `0.1.0-preview.1` · [`594e914`](https://github.com/gonglei007/GGFramework-GGData/commit/594e914e028749bb8a80cf11234a88ebeee1644b) |
| SecureStorage<br>`core.securestorage` | 实验性 | 无 | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGData/blob/612b956ad348851c8afccf3b1899fc3fa4f208ae/SecureStorage/package.json) | 未接入 |

[Config 预览版](https://github.com/gonglei007/GGFramework-GGData/releases/tag/config-v0.1.0-preview.1)仅依赖 Unity Newtonsoft JSON 3.2.2，已通过[独立安装与双端商店验收](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/showcase-verification.md#ggdata-config-配置商店)。

[Persistence 预览版](https://github.com/gonglei007/GGFramework-GGData/releases/tag/persistence-v0.1.0-preview.2)保留原包 ID。与 [Demo 旧基线](https://github.com/gonglei007/GGFramework-Core/tree/10dcb4e05dfaed3fdb683028c5400360c44bd49d/Optional~/Persistence) 相比，增加账号目录、旧档认领和待处理操作。SecureStorage 依赖 Persistence 0.1.0-preview.2 与 Android JNI，已修复中断恢复，Android、iOS 真机仍待验证。[双包回归](https://github.com/gonglei007/GGFramework-GGData/actions/runs/50602025785) · [Demo 验收](https://github.com/gonglei007/GGFramework-Demo/blob/aaf2e45b09cf3832322e4a8f4f13c50d6a9b0fd3/documents/showcase-verification.md#ggdata-persistence-独立包回归) · [升级与回退](https://github.com/gonglei007/GGFramework-GGData#安装与迁移)

## GGClient

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| ClientStartup<br>`ggclient.startup` | 公开预览 | [`v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGClient/blob/v0.1.0-preview.2/ClientStartup/package.json) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGClient/blob/d6d594fcec2eb1ed71c00cee0985e74931d89645/ClientStartup/package.json) | `0.1.0-preview.2` · [`74628d0`](https://github.com/gonglei007/GGFramework-GGClient/blob/74628d0aa0b03358f5da8c00f579762f3ce4746e/ClientStartup/package.json) |
| ClientRuntime<br>`ggclient.runtime` | 已打标签 | [`runtime-v0.1.3`](https://github.com/gonglei007/GGFramework-GGClient/tree/runtime-v0.1.3) | [`0.1.3`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRuntime/package.json) | `0.1.3` · [`284b9b1`](https://github.com/gonglei007/GGFramework-GGClient/commit/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0) |
| ClientFlow<br>`ggclient.flow` | 公开预览 | [`flow-v0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGClient/tree/flow-v0.1.0-preview.3) | [`0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientFlow/package.json) | `0.1.0-preview.3` · [`284b9b1`](https://github.com/gonglei007/GGFramework-GGClient/commit/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0) |
| ClientRecovery<br>`ggclient.recovery` | 公开预览 | [`recovery-v0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGClient/tree/recovery-v0.1.0-preview.3) | [`0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRecovery/package.json) | `0.1.0-preview.3` · [`284b9b1`](https://github.com/gonglei007/GGFramework-GGClient/commit/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0) |

ClientStartup 独立发布。Demo 已从 `7c3f47e` 切到 `v0.1.0-preview.2`（`74628d0`），[两次提交之间仅更新文档](https://github.com/gonglei007/GGFramework-GGClient/compare/7c3f47e...v0.1.0-preview.2)。Runtime、Flow 与 Recovery 固定到同一提交。新接入使用 IClientContext，模块、根和会话由 GameClient 释放。历史记录见 [Runtime 0.1.1 安装指南](https://github.com/gonglei007/GGFramework-GGClient/blob/runtime-v0.1.1/Validation/README.md)和[首批运行期标签的 Demo 回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709)。

### GGClient 独立安装验收

2026-12-31，GGClient 使用 Unity `6000.7.0f1` 在六个空工程中通过公开 Git 标签安装。各组均含 Core `0.4.0-preview.3` 和 Runtime `0.1.3`。Flow、Recovery 均为 `0.1.0-preview.3`，Startup 为 `0.1.0-preview.2`。Editor 与 Windows x64 Mono Player 在无图形模式下逐行比对行为断言。

| 组合 | 在 Core 和 Runtime 上加装 | Edit Mode | Editor | Windows Player |
| --- | --- | ---: | ---: | ---: |
| Runtime | 无 | 16/16 | 6/6 | 6/6 |
| Flow | Flow | 25/25 | 9/9 | 9/9 |
| Recovery | Recovery | 26/26 | 9/9 | 9/9 |
| Trio | Flow、Recovery | 37/37 | 12/12 | 12/12 |
| StartupRuntime | Startup | 29/29 | 9/9 | 9/9 |
| All | Startup、Flow、Recovery | 50/50 | 15/15 | 15/15 |
| **累计执行** | 含各组合重复用例 | **183/183** | **60/60** | **60/60** |

**对照 Demo**　[Demo 锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/d38ce8c3cd1fa3f887f197e94f80c72f0c86fae5/unity_project/Packages/packages-lock.json)与空工程 `All` 的五个标签一致。Core 解析到 `7bb636f`，ClientStartup 到 `74628d0`，三个运行期包到 `284b9b1`。完整 Demo 还包含 GGUser 启动适配包和内嵌的 GGClient Memory，后者依赖 Runtime `0.1.3`。[Demo 标签验收](https://github.com/gonglei007/GGFramework-Demo/blob/d38ce8c3cd1fa3f887f197e94f80c72f0c86fae5/documents/showcase-verification.md#clientstartup-发布标签独立克隆验收)记录完整工程的独立克隆验证。

**原地升级与回退**　两条路径分别在同一 `All` 工程保留 `Library` 和锁文件。每步 Editor 和 Windows Player 各 **15/15**，回退后的锁文件与各自起点逐字节一致。

- 上一组标签 `22f449f` → 当前标签 `284b9b1` → `22f449f`，Edit Mode **49/49 → 50/50 → 49/49**，每步含三项跨包测试。
- 开发提交 `38de9aa` → 首批 preview.1 标签 `655730c` → `38de9aa`，Edit Mode **26/26 → 37/37 → 26/26**，只计各版本自带的包级测试。

**最低版本**　Unity `6000.3.13f1` 仅补测 Core 与 Runtime，Edit Mode **16/16**，Editor 和 Windows Player 各 **6/6**。两条回退和最低版本补测均单独计数。完整 Demo 使用 Unity `6000.7.0f1`。

[六种组合的复现命令](https://github.com/gonglei007/GGFramework-GGClient/blob/6d974b3a070dd7f6fcb211095d3c36369cd49856/Validation/README.md#六种空工程组合) · [标签验收](https://github.com/gonglei007/GGFramework-GGClient/blob/6d974b3a070dd7f6fcb211095d3c36369cd49856/Validation/README.md#当前标签验收) · [回退与最低版本](https://github.com/gonglei007/GGFramework-GGClient/blob/6d974b3a070dd7f6fcb211095d3c36369cd49856/Validation/README.md#同工程往返记录) · [JSON 验收摘要](https://github.com/gonglei007/GGFramework-GGClient/blob/6d974b3a070dd7f6fcb211095d3c36369cd49856/Validation/release-284b9b1.json)

## GGResource

[Demo c620763 的锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/c6207633b9edca5fea12516c69b44d1c285a78f3/unity_project/Packages/packages-lock.json)固定到 [GGResource 9e915b0](https://github.com/gonglei007/GGFramework-GGResource/commit/9e915b03188222815f44b55f19ad27d5815d9a71)，支持 [I4-01 下载前审核](https://github.com/gonglei007/GGFramework-GGResource/blob/9e915b03188222815f44b55f19ad27d5815d9a71/documents/hot-update.md#i4-01-下载前审核)。主工程使用三个 preview.15 发布标签，独立 HybridCLR 工程使用第四个标签。四包提交一致。[I4-03 同版恢复验收](https://github.com/gonglei007/GGFramework-Demo/blob/e4a82f72246e7787a24a2bf5e6051b647531b2f3/documents/showcase-verification.md#i4-03-资源与商店同版)记录了此前的联调基线，商店校验与交接由 Demo 负责。见[发布、启动和回退演练](../guides/hot-update/15-production.md)。

**历史基线**　[Demo f6bb8c9](https://github.com/gonglei007/GGFramework-Demo/blob/f6bb8c93580f860068c8794789a9f5b84b61a239/unity_project/Packages/packages-lock.json) 直接安装 GGHotUpdate、Editor 和 ToLua，独立工程按同一版本选择 HybridCLR。四个标签均指向 [26d6029](https://github.com/gonglei007/GGFramework-GGResource/commit/26d6029806ea2dcaa7d2e594a51c9f4e64e882c0)。见[三种运行时验收](../architecture/dependency-graph.md#gghotupdate-运行时验收)。

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| GGHotUpdate<br>`gghotupdate` | 公开预览 | [`hotupdate-v0.1.0-preview.15`](https://github.com/gonglei007/GGFramework-GGResource/tree/hotupdate-v0.1.0-preview.15) | [`0.1.0-preview.15`](https://github.com/gonglei007/GGFramework-GGResource/blob/9e915b03188222815f44b55f19ad27d5815d9a71/HotUpdate/package.json) | 标签 · [`9e915b0`](https://github.com/gonglei007/GGFramework-GGResource/commit/9e915b03188222815f44b55f19ad27d5815d9a71) |
| GGHotUpdate.Editor<br>`gghotupdate.editor` | 公开预览 | [`hotupdate-editor-v0.1.0-preview.15`](https://github.com/gonglei007/GGFramework-GGResource/tree/hotupdate-editor-v0.1.0-preview.15) | [`0.1.0-preview.15`](https://github.com/gonglei007/GGFramework-GGResource/blob/9e915b03188222815f44b55f19ad27d5815d9a71/HotUpdate.Editor/package.json) | 标签 · [`9e915b0`](https://github.com/gonglei007/GGFramework-GGResource/commit/9e915b03188222815f44b55f19ad27d5815d9a71) |
| GGHotUpdate.ToLua<br>`gghotupdate.tolua` | 公开预览 | [`hotupdate-tolua-v0.1.0-preview.15`](https://github.com/gonglei007/GGFramework-GGResource/tree/hotupdate-tolua-v0.1.0-preview.15) | [`0.1.0-preview.15`](https://github.com/gonglei007/GGFramework-GGResource/blob/9e915b03188222815f44b55f19ad27d5815d9a71/HotUpdate.ToLua/package.json) | 标签 · [`9e915b0`](https://github.com/gonglei007/GGFramework-GGResource/commit/9e915b03188222815f44b55f19ad27d5815d9a71) |
| GGHotUpdate.HybridCLR<br>`gghotupdate.hybridclr` | 公开预览 | [`hotupdate-hybridclr-v0.1.0-preview.15`](https://github.com/gonglei007/GGFramework-GGResource/tree/hotupdate-hybridclr-v0.1.0-preview.15) | [`0.1.0-preview.15`](https://github.com/gonglei007/GGFramework-GGResource/blob/9e915b03188222815f44b55f19ad27d5815d9a71/HotUpdate.HybridCLR/package.json) | 仅独立运行时矩阵 · [`9e915b0`](https://github.com/gonglei007/GGFramework-GGResource/commit/9e915b03188222815f44b55f19ad27d5815d9a71) |
| GGLua<br>`gglua` | 公开预览 | [`lua-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/lua-v0.1.0-preview.1) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/lua-v0.1.0-preview.1/Lua/package.json) | `0.1.0-preview.1` · [`d97ea7c`](https://github.com/gonglei007/GGFramework-GGResource/commit/d97ea7c9b07ff9c4986b860cd9be0573340a65f5) |
| Groups<br>`ggresource.groups` | 公开预览 | [`groups-v0.1.0-preview.5`](https://github.com/gonglei007/GGFramework-GGResource/tree/groups-v0.1.0-preview.5) | [`0.1.0-preview.5`](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/package.json) | `0.1.0-preview.5` · [`0265c13`](https://github.com/gonglei007/GGFramework-GGResource/commit/0265c13c0452558528062a124bb1bd9d6a4c137c) |
| Loading<br>`ggresource.loading` | 已打标签 | [`loading-v0.1.3`](https://github.com/gonglei007/GGFramework-GGResource/tree/loading-v0.1.3) | [`0.1.3`](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.loading/package.json) | 未接入 |
| Native AssetBundles<br>`ggresource.nativebundles` | 公开预览 | [`nativebundles-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/nativebundles-v0.1.0-preview.1/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/f096ce0c6385c1b6202ccb6125960bf34a08ac01/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/package.json) | `0.1.0-preview.1` · [`6668567`](https://github.com/gonglei007/GGFramework-GGResource/blob/666856737c5a4653ebd8dcea181aae4edcd69c79/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/package.json) |
| Bundle Version Store<br>`ggresource.versioning` | 公开预览 | [`versioning-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/versioning-v0.1.0-preview.1/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/f096ce0c6385c1b6202ccb6125960bf34a08ac01/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/package.json) | `0.1.0-preview.1` · [`fb82f48`](https://github.com/gonglei007/GGFramework-GGResource/blob/fb82f48dd87934ad800cc98716f3bf1b920df46a/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/package.json) |

<details>
<summary>历史记录 · preview.7 和 preview.10</summary>

[Demo 9ed3ff2](https://github.com/gonglei007/GGFramework-Demo/blob/9ed3ff284cf311eac4abd31bdf920e2989ef0c22/unity_project/Packages/packages-lock.json) 锁定热更新运行时和编辑器 preview.7，GGLua 保持 preview.1。[启动恢复](../architecture/architecture-diagram.md#preview7-启动恢复)

HotUpdate 和 Editor 均为 preview.10，两个标签同指向 [fe774dc](https://github.com/gonglei007/GGFramework-GGResource/commit/fe774dcd30c834811e5b369133f3331c419489f3)。四阶段验收及合并后的证据见[所有权验收](ownership-verification.md)。

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| GGHotUpdate<br>`gghotupdate` | 公开预览 | [`hotupdate-v0.1.0-preview.10`](https://github.com/gonglei007/GGFramework-GGResource/tree/hotupdate-v0.1.0-preview.10) | [`0.1.0-preview.10`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/HotUpdate/package.json) | `0.1.0-preview.10` · [`fe774dc`](https://github.com/gonglei007/GGFramework-GGResource/commit/fe774dcd30c834811e5b369133f3331c419489f3) |
| GGHotUpdate.Editor<br>`gghotupdate.editor` | 公开预览 | [`hotupdate-editor-v0.1.0-preview.10`](https://github.com/gonglei007/GGFramework-GGResource/tree/hotupdate-editor-v0.1.0-preview.10) | [`0.1.0-preview.10`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/HotUpdate.Editor/package.json) | `0.1.0-preview.10` · [`fe774dc`](https://github.com/gonglei007/GGFramework-GGResource/commit/fe774dcd30c834811e5b369133f3331c419489f3) |

</details>

Groups preview.5 提供 FindAsset、AcquireAsset、ListenAsset、EntryCount 和只读 Inspect。Loading 0.1.3 使用只读查询与可撤销监听，Demo 直接使用 Groups。Loxodon 路径适配留在完整工程。

## GGNetwork

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| Transport<br>`ggnetwork.transport` | 公开预览 | [`transport-v0.1.0-preview.6`](https://github.com/gonglei007/GGFramework-GGNetwork/releases/tag/transport-v0.1.0-preview.6) | [`0.1.0-preview.6`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/87163ff9eb97c70a093a98b4c0cb11ab33586a00/Packaging/transport-package.json) | `0.1.0-preview.6` · [`87067bb`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/87067bb990c117f3ac656421df4d5353e82c03c8) |
| HttpDNS<br>`ggnetwork.httpdns` | 公开预览 | [`httpdns-v0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGNetwork/tree/httpdns-v0.1.0-preview.3) | [`0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d/HttpDNS/package.json) | `0.1.0-preview.3` · [`ed9f389`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d) |
| WebSocket / Pomelo<br>`ggnetwork.websocket` | 公开预览 | [`websocket-v0.1.0-preview.4`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/websocket-v0.1.0-preview.4/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) | [`0.1.0-preview.4`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/550c58821557a5f892f97ee2fffd343712902a2f/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) | `0.1.0-preview.4` · [`550c588`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/550c58821557a5f892f97ee2fffd343712902a2f/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) |
| Outbox<br>`ggnetwork.outbox` | 公开预览 | [`outbox-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGNetwork/tree/outbox-v0.1.0-preview.2) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/bba683dbe648c658b215f637be02b1ff15f94732/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.outbox/package.json) | `0.1.0-preview.2` · [`bba683d`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/bba683dbe648c658b215f637be02b1ff15f94732) |

Transport 的候选范围限于 HTTP 与文件下载。WebSocket preview.4 提供单次请求超时和取消，并保留[旧连接隔离与待处理请求清理](https://github.com/gonglei007/GGFramework-GGNetwork/commit/d8324cf)。Outbox 由宿主注入 GGData 写入。[P2 演练](p2-verification.md)覆盖冲突和重开，生产服务端仍须按消息 ID 去重。

## GGUI

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| UGUI / TMP<br>`ggui.ugui` | 公开预览 | [`ugui-v0.1.0-preview.6`](https://github.com/gonglei007/GGFramework-GGUI/blob/ugui-v0.1.0-preview.6/UGUI/package.json) | [`0.1.0-preview.6`](https://github.com/gonglei007/GGFramework-GGUI/blob/3f86e93b3a1b776688b35e0e25a3a4f783f2b5a3/Packaging/hosted-package.json) | `0.1.0-preview.6` · [`12fa7c7`](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/package.json) |

UGUI preview.6 支持后端初始化失败后重试，保留了[弹窗展示异常时按取消处理](https://github.com/gonglei007/GGFramework-GGUI/commit/9bc4152)的修复。旧 1.0.0 候选来源为 `e9fd344`，正式放行前仍须重新打包并复验。NGUI 与资源适配随完整工程维护。

## GGUser

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| Game Server Auth<br>`gguser.auth` | 公开预览 | [`auth-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/auth-v0.1.0-preview.2/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/321aed85709d788043d6324077f35f09edd545f6/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) | `0.1.0-preview.2` · [`4df2197`](https://github.com/gonglei007/GGFramework-GGUser/blob/4df2197c328b332e8284fe81cc05e97a19dd44b5/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) |
| GGNetwork 认证适配器<br>`gguser.auth.ggnetwork` | 公开预览 | [`auth-ggnetwork-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/tree/auth-ggnetwork-v0.1.0-preview.2) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/package.json) | `0.1.0-preview.2` · [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) |
| Channels<br>`gguser.channels` | 公开预览 | [`channels-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/tree/channels-v0.1.0-preview.2) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.channels/package.json) | `0.1.0-preview.2` · [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) |
| GGClient 启动适配器<br>`gguser.startup` | 公开预览 | [`startup-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/tree/startup-v0.1.0-preview.2) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/Startup/package.json) | `0.1.0-preview.2` · [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) |
| Hosted Session<br>`gguser.session` | 公开预览 | [`session-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/tree/session-v0.1.0-preview.2) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.session/package.json) | `0.1.0-preview.2` · [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) |

网络和启动适配器共同使用 Auth preview.2。单机可省略联机启动适配器。Channels 与 Session 请成对升级，直接引用生命周期类型的程序集需引用 GGFramework.GGUser.Hosting。渠道模拟测试未覆盖原生 SDK 和支付沙箱。

## GGRendering

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| Effects<br>`ggrendering.effects` | 公开预览 | [`v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGRendering/blob/v0.1.0-preview.2/Effects/package.json) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGRendering/blob/2357515dd27d00efc0290bbb22f6bc6a05b9fe75/Effects/package.json) | `0.1.0-preview.2` · [`1d0365a`](https://github.com/gonglei007/GGFramework-GGRendering/blob/1d0365a98800b71782f2237b720e64a0d61dd93b/Effects/package.json) |

Demo 的清单版本与公开预览版相同，但 `1d0365a` 还包含[单个租约释放异常时继续清理其他实例](https://github.com/gonglei007/GGFramework-GGRendering/commit/1d0365a)的修复。复现该行为请使用 Demo 锁定提交。[已发布版本与未发布变更](https://github.com/gonglei007/GGFramework-GGRendering/blob/main/CHANGELOG.md) · [上一预览版](https://github.com/gonglei007/GGFramework-GGRendering/releases/tag/v0.1.0-preview.1)

## GGAudio

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| GGAudio<br>`core.audio` | 公开预览 | [`v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGAudio/blob/v0.1.0-preview.2/package.json) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGAudio/blob/b9d35f696c182fa3a6f1f41c163b35527d47e766/package.json) | `0.1.0-preview.2` · [`b9d35f6`](https://github.com/gonglei007/GGFramework-GGAudio/commit/b9d35f696c182fa3a6f1f41c163b35527d47e766) |

[首个独立预览版](https://github.com/gonglei007/GGFramework-GGAudio/releases/tag/v0.1.0-preview.2)保留了原包 ID、命名空间、程序集和 Unity GUID。迁移时替换依赖 URL，保留 [Core 旧包](https://github.com/gonglei007/GGFramework-Core/tree/10dcb4e05dfaed3fdb683028c5400360c44bd49d/Optional~/Audio)对应的清单和锁文件供回退。[独立包回归](https://github.com/gonglei007/GGFramework-GGAudio/actions/runs/50596344044) · [Demo 验收](https://github.com/gonglei007/GGFramework-Demo/blob/d7df814badcafa1297f0e7b5679bde265845ff37/documents/showcase-verification.md#ggaudio-独立包回归)

## 首批候选

**2026-12-28 · R3（60%）。** [早期本地 1.0.0 归档](first-wave-1.0.0-distribution-verification.md)已通过当时的九阶段测试。[稳定性演练 Demo](startup-stability-verification.md)锁定 Core 0.4.0-preview.3、Transport 与 UGUI/TMP 0.1.0-preview.6。正式包仍需按[修订路线图](stable-release-roadmap.md)重新构建和验收。建议 Core → Transport → UGUI/TMP 逐包放行，授权、API、支持范围与签署均待确认，GGUI 实体键鼠待验。

[签前复验](r4-preparation-verification.md) · [Core 验收](core-rc2-verification.md) · [Transport 验收](transport-rc1-verification.md) · [UGUI/TMP 验收](ugui-rc1-verification.md) · [放行签核单](first-wave-r4-signoff.md)

## 维护说明

发布或调整 Demo 依赖后，核对标签指向的包 ID、版本和提交，更新本页对应行、核对日期和模块首页徽章。源码清单列固定到核对时的提交。Demo 版本以[依赖快照](../architecture/demo-dependencies.json)为准。包的测试结果记入对应验收文档，保留既往版本的证据。
