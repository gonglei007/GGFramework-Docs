# 独立包发布状态

[返回框架首页](../README.md) · [Demo 依赖图与版本矩阵](../architecture/dependency-graph.md#demo-独立包与兼容代码) · [功能与发布里程碑](project-status.md)

2026-12-22 更新。GGFramework 整体处于**公开预览**阶段。9 个模块仓库共维护 27 个独立包或导出方案，23 个有公开版本标签，1 个通过固定提交提供预览，另有 3 个处于实验阶段。Demo 与 Docs 分别作为集成体验和文档入口持续更新。

[Core](#core) · [GGData](#ggdata) · [GGClient](#ggclient) · [GGResource](#ggresource) · [GGNetwork](#ggnetwork) · [GGUI](#ggui) · [GGUser](#gguser) · [GGRendering](#ggrendering) · [GGAudio](#ggaudio) · [首批候选](#首批候选)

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
| ClientStartup<br>`ggclient.startup` | 公开预览 | [`v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGClient/blob/v0.1.0-preview.2/ClientStartup/package.json) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGClient/blob/d6d594fcec2eb1ed71c00cee0985e74931d89645/ClientStartup/package.json) | `0.1.0-preview.2` · [`7c3f47e`](https://github.com/gonglei007/GGFramework-GGClient/blob/7c3f47e9ca44938930c9030b869ed7c4409cc77c/ClientStartup/package.json) |
| ClientRuntime<br>`ggclient.runtime` | 公开预览 | [`runtime-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGClient/blob/runtime-v0.1.0-preview.1/ClientRuntime/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGClient/blob/d6d594fcec2eb1ed71c00cee0985e74931d89645/ClientRuntime/package.json) | `0.1.0-preview.1` · [`655730c`](https://github.com/gonglei007/GGFramework-GGClient/blob/655730ce3577d6776933671047d7cf565349e41f/ClientRuntime/package.json) |
| ClientFlow<br>`ggclient.flow` | 公开预览 | [`flow-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGClient/blob/flow-v0.1.0-preview.1/ClientFlow/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGClient/blob/d6d594fcec2eb1ed71c00cee0985e74931d89645/ClientFlow/package.json) | `0.1.0-preview.1` · [`655730c`](https://github.com/gonglei007/GGFramework-GGClient/blob/655730ce3577d6776933671047d7cf565349e41f/ClientFlow/package.json) |
| ClientRecovery<br>`ggclient.recovery` | 公开预览 | [`recovery-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGClient/blob/recovery-v0.1.0-preview.1/ClientRecovery/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGClient/blob/d6d594fcec2eb1ed71c00cee0985e74931d89645/ClientRecovery/package.json) | `0.1.0-preview.1` · [`655730c`](https://github.com/gonglei007/GGFramework-GGClient/blob/655730ce3577d6776933671047d7cf565349e41f/ClientRecovery/package.json) |

ClientStartup 独立发布。Demo 固定的 `7c3f47e` 与启动标签的清单版本相同，[两次提交之间仅更新文档](https://github.com/gonglei007/GGFramework-GGClient/compare/7c3f47e...v0.1.0-preview.2)。其余三个包各有标签，解析到同一提交。可查阅[安装组合与回退](https://github.com/gonglei007/GGFramework-GGClient/blob/runtime-v0.1.0-preview.1/Validation/README.md)和[运行期回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709)。

## GGResource

[Demo 1833ed5](https://github.com/gonglei007/GGFramework-Demo/blob/1833ed53205f31bc7129546a1686f512d93c0c36/unity_project/Packages/packages-lock.json) 通过 UPM 锁定下列三个 Git 标签。GGHotUpdate 和 GGHotUpdate.Editor 已支持跨组激活与整体回滚，GGLua 保持原版本。运行时依赖 GGNetwork Transport 和 GGResource Versioning。[接入与发布指南](https://github.com/gonglei007/GGFramework-GGResource/blob/9c9706162f67120bb43974de5874d8323a509e0d/documents/hot-update.md) · [Demo 验证步骤](https://github.com/gonglei007/GGFramework-Demo/blob/1833ed53205f31bc7129546a1686f512d93c0c36/documents/hot-release.md)

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| GGHotUpdate<br>`gghotupdate` | 公开预览 | [`hotupdate-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-v0.1.0-preview.2) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-v0.1.0-preview.2/HotUpdate/package.json) | `0.1.0-preview.2` · [`9c97061`](https://github.com/gonglei007/GGFramework-GGResource/commit/9c9706162f67120bb43974de5874d8323a509e0d) |
| GGLua<br>`gglua` | 公开预览 | [`lua-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/lua-v0.1.0-preview.1) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/lua-v0.1.0-preview.1/Lua/package.json) | `0.1.0-preview.1` · [`d97ea7c`](https://github.com/gonglei007/GGFramework-GGResource/commit/d97ea7c9b07ff9c4986b860cd9be0573340a65f5) |
| GGHotUpdate.Editor<br>`gghotupdate.editor` | 公开预览 | [`hotupdate-editor-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-editor-v0.1.0-preview.2) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-editor-v0.1.0-preview.2/HotUpdate.Editor/package.json) | `0.1.0-preview.2` · [`9c97061`](https://github.com/gonglei007/GGFramework-GGResource/commit/9c9706162f67120bb43974de5874d8323a509e0d) |
| Groups<br>`ggresource.groups` | 公开预览 | [`groups-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGResource/blob/groups-v0.1.0-preview.2/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/package.json) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGResource/blob/0050ea65f884653c3aaff5157ebef7075a422f11/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/package.json) | `0.1.0-preview.2` · [`0050ea6`](https://github.com/gonglei007/GGFramework-GGResource/blob/0050ea65f884653c3aaff5157ebef7075a422f11/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/package.json) |
| Loading<br>`ggresource.loading` | 已打标签 | [`loading-v0.1.0`](https://github.com/gonglei007/GGFramework-GGResource/blob/loading-v0.1.0/GGResource/Packages/com.gonglei.ggframework.ggresource.loading/package.json) | [`0.1.0`](https://github.com/gonglei007/GGFramework-GGResource/blob/94e8900b8c82e3c4f984387419f0734648c69364/GGResource/Packages/com.gonglei.ggframework.ggresource.loading/package.json) | 未接入 |
| Native AssetBundles<br>`ggresource.nativebundles` | 公开预览 | [`nativebundles-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/nativebundles-v0.1.0-preview.1/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/f096ce0c6385c1b6202ccb6125960bf34a08ac01/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/package.json) | `0.1.0-preview.1` · [`6668567`](https://github.com/gonglei007/GGFramework-GGResource/blob/666856737c5a4653ebd8dcea181aae4edcd69c79/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/package.json) |
| Bundle Version Store<br>`ggresource.versioning` | 公开预览 | [`versioning-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/versioning-v0.1.0-preview.1/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/f096ce0c6385c1b6202ccb6125960bf34a08ac01/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/package.json) | `0.1.0-preview.1` · [`fb82f48`](https://github.com/gonglei007/GGFramework-GGResource/blob/fb82f48dd87934ad800cc98716f3bf1b920df46a/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/package.json) |

Groups 的 [FindAsset 和 AcquireAsset](https://github.com/gonglei007/GGFramework-GGResource/commit/32e10dd) 已进入 [preview.2](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/groups-v0.1.0-preview.2)。[Demo](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/showcase-verification.md#i1-04-groups-preview2) 已切到该标签，保留 [preview.1](https://github.com/gonglei007/GGFramework-GGResource/tree/groups-v0.1.0-preview.1) 的旧接口兼容回归。Loading 的发布清单声明依赖 Core、Groups preview.1 和 UnityWebRequest，完整工程已与嵌入的 Groups preview.2 联测，Loxodon 路径适配留在完整工程。

## GGNetwork

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| Transport<br>`ggnetwork.transport` | 公开预览 | [`transport-v0.1.0-preview.5`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/transport-v0.1.0-preview.5/Transport/package.json) | [`0.1.0-preview.5`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/9ae9e51d56e54270f8c72e64b3161621dc4a5cee/Packaging/transport-package.json) | `0.1.0-preview.5` · [`c988306`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/c9883069717586a478aa5c21b57b15553da566f1/Transport/package.json) |
| HttpDNS<br>`ggnetwork.httpdns` | 公开预览 | [`httpdns-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/httpdns-v0.1.0-preview.2/HttpDNS/package.json) | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/9ae9e51d56e54270f8c72e64b3161621dc4a5cee/Packaging/httpdns-package.json) | `0.1.0-preview.2` · [`35d90b2`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/35d90b2221ff6f0fc2bf077672cc417347040cf1/HttpDNS/package.json) |
| WebSocket / Pomelo<br>`ggnetwork.websocket` | 公开预览 | [`websocket-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/websocket-v0.1.0-preview.1/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/9ae9e51d56e54270f8c72e64b3161621dc4a5cee/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) | `0.1.0-preview.1` · [`faaf563`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/faaf563ac508046e2b88c02e8c33be65392bfa4e/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) |
| Outbox<br>`ggnetwork.outbox` | 实验性 | 无 | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/9ae9e51d56e54270f8c72e64b3161621dc4a5cee/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.outbox/package.json) | 未接入 |

Transport 的候选范围限于 HTTP 与文件下载。WebSocket 标签及 Demo 尚未包含[旧连接隔离与待处理请求清理](https://github.com/gonglei007/GGFramework-GGNetwork/commit/d8324cf)。Outbox 需宿主提供持久化写入，并由服务端按消息 ID 去重，尚待联合验证。

## GGUI

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| UGUI / TMP<br>`ggui.ugui` | 公开预览 | [`ugui-v0.1.0-preview.4`](https://github.com/gonglei007/GGFramework-GGUI/blob/ugui-v0.1.0-preview.4/UGUI/package.json) | [`0.1.0-preview.4`](https://github.com/gonglei007/GGFramework-GGUI/blob/2c5dbe3a3da96a67b9f1dc22393d961719deb337/Packaging/hosted-package.json) | `0.1.0-preview.4` · [`e9fd344`](https://github.com/gonglei007/GGFramework-GGUI/blob/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI/package.json) |

UGUI/TMP 候选取自 `e9fd344`，与 Demo 使用同一来源。[弹窗展示异常时按取消处理](https://github.com/gonglei007/GGFramework-GGUI/commit/9bc4152) 的修复较晚，需更新候选并复验。NGUI 与资源适配随完整工程维护。

## GGUser

| 独立包 | 成熟度 | 公开标签 | 源码清单 | Demo 版本与提交 |
| --- | --- | --- | --- | --- |
| Game Server Auth<br>`gguser.auth` | 公开预览 | [`auth-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGUser/blob/auth-v0.1.0-preview.1/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGUser/blob/052950805064185911ba0c67611df5b16e3b8833/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) | `0.1.0-preview.1` · [`26f93c5`](https://github.com/gonglei007/GGFramework-GGUser/blob/26f93c5918e0f31f1af9fa39984c61cb039e7f1f/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) |
| GGNetwork 认证适配器<br>`gguser.auth.ggnetwork` | 公开预览 | [`auth-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGUser/blob/auth-v0.1.0-preview.1/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGUser/blob/052950805064185911ba0c67611df5b16e3b8833/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/package.json) | `0.1.0-preview.1` · [`26f93c5`](https://github.com/gonglei007/GGFramework-GGUser/blob/26f93c5918e0f31f1af9fa39984c61cb039e7f1f/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/package.json) |
| Channels<br>`gguser.channels` | 公开预览 | [`channels-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGUser/blob/channels-v0.1.0-preview.1/GGUser/Packages/com.gonglei.ggframework.gguser.channels/package.json) | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGUser/blob/052950805064185911ba0c67611df5b16e3b8833/GGUser/Packages/com.gonglei.ggframework.gguser.channels/package.json) | `0.1.0-preview.1` · [`f30d0c8`](https://github.com/gonglei007/GGFramework-GGUser/blob/f30d0c8ce2b3c7e17995469e65a0a0c2ee6957b7/GGUser/Packages/com.gonglei.ggframework.gguser.channels/package.json) |
| GGClient 启动适配器<br>`gguser.startup` | 源码预览 | 无 | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGUser/blob/052950805064185911ba0c67611df5b16e3b8833/Startup/package.json) | `0.1.0-preview.1` · [`a6ace65`](https://github.com/gonglei007/GGFramework-GGUser/blob/a6ace652db0fbdc1a70ddab696833a858312f079/Startup/package.json) |
| Hosted Session<br>`gguser.session` | 实验性 | 无 | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGUser/blob/052950805064185911ba0c67611df5b16e3b8833/Packaging/session-package.json) | 未接入 |

Auth 和 GGNetwork 认证适配器共用一个标签，安装路径不同。标签及 Demo 尚未包含[重新登录后隔离旧请求](https://github.com/gonglei007/GGFramework-GGUser/commit/8546bb1)的修复。启动适配器按提交接入，单机可以省略。Channels 的模拟支付验证不覆盖原生渠道和支付沙箱。Hosted Session 目前仅提供导出方案。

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

Core 主包、GGNetwork Transport、GGUI UGUI/TMP 的 `1.0.0` 候选归档已通过[隔离工程组合回归](first-wave-1.0.0-distribution-verification.md)。三个包均未发布 `1.0.0` 标签。正式分发前还需确认授权、公开 API 和支持范围，验收最终构件。GGUI 另需实体键鼠验证。

[Core 验收](core-rc2-verification.md) · [Transport 验收](transport-rc1-verification.md) · [UGUI/TMP 验收](ugui-rc1-verification.md) · [放行签核单](first-wave-r4-signoff.md)

## 维护说明

发布或调整 Demo 依赖后，核对标签指向的包 ID、版本和提交，更新本页对应行、核对日期和模块首页徽章。源码清单列固定到核对时的提交。Demo 版本以[依赖快照](../architecture/demo-dependencies.json)为准。包的测试结果记入对应验收文档，保留既往版本的证据。
