# 包名、程序集与命名空间

[整体架构](overview.md) · [框架包与版本](framework-inventory.md) · [Demo 依赖锁](dependency-graph.md#demo-独立包与兼容代码) · [公开 API 索引](api/index.json)

安装时在 `Packages/manifest.json` 中使用 **UPM 包 ID**，编译时在业务 `.asmdef` 的 `references` 中引用 **程序集**，源码中用 `using` 导入 **命名空间**。提交修复时按维护仓库定位源码。旧包名里的 `core` 可能沿用迁移前的名字。

例如接入音频，安装 `com.gonglei.ggframework.core.audio`，引用 `GGFramework.Core.Audio.Runtime`，写 `using GGFramework.Core.Audio;`。音频修复提交给 GGAudio。仅安装 Core 无法取得 `AudioChannels`。

## 独立包对照

点击包 ID 查看对应提交的 `package.json`，点击程序集查看 `.asmdef`。命名空间取自独立包的公开类型。全局类型无需 `using`。标有「类型转发至」的条目只为部分旧类型提供兼容入口。签名列链接到该程序集的 API 基线。表内不含测试与示例代码，宿主程序集另见[框架快照](framework-inventory.md)。

<!-- package-names:start -->
| 维护仓库 | UPM 包 ID | 程序集 | 公开命名空间 | API |
| --- | --- | --- | --- | --- |
| GGFramework-Core | [`com.gonglei.ggframework.core`](https://github.com/gonglei007/GGFramework-Core/blob/d955b316d454ae8f9d697f937e07246dd2b1b792/package.json) | [`GGFramework.Core.Runtime`](https://github.com/gonglei007/GGFramework-Core/blob/d955b316d454ae8f9d697f937e07246dd2b1b792/Runtime/GGFramework.Core.Runtime.asmdef) | 全局<br>`GGFramework.Core`<br>`GGFramework.GGTask` | [签名](api/GGFramework.Core.Runtime.txt) |
| GGFramework-GGResource | [`com.gonglei.ggframework.ggresource.groups`](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/package.json) | [`GGFramework.GGResource.Groups`](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/Runtime/GGFramework.GGResource.Groups.asmdef) | `GGFramework.GGResource.Groups` | [签名](api/GGFramework.GGResource.Groups.txt) |
| GGFramework-GGResource | [`com.gonglei.ggframework.ggresource.loading`](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.loading/package.json) | [`GGFramework.GGResource.Loading`](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.loading/Runtime/GGFramework.GGResource.Loading.asmdef) | `GGFramework.GGResource.Loading` | [签名](api/GGFramework.GGResource.Loading.txt) |
| GGFramework-GGResource | [`com.gonglei.ggframework.ggresource.nativebundles`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/package.json) | [`GGFramework.GGResource.NativeBundles`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/Runtime/GGFramework.GGResource.NativeBundles.asmdef) | `GGFramework.GGResource` | [签名](api/GGFramework.GGResource.NativeBundles.txt) |
| GGFramework-GGResource | [`com.gonglei.ggframework.ggresource.versioning`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/package.json) | [`GGFramework.GGResource.Versioning`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/Runtime/GGFramework.GGResource.Versioning.asmdef) | `GGFramework.GGResource.Versioning` | [签名](api/GGFramework.GGResource.Versioning.txt) |
| GGFramework-GGResource | [`com.gonglei.ggframework.gghotupdate.editor`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/HotUpdate.Editor/package.json) | [`GGFramework.GGHotUpdate.Editor`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/HotUpdate.Editor/Editor/GGFramework.GGHotUpdate.Editor.asmdef) | `GGFramework.GGHotUpdate.Editor` | [签名](api/GGFramework.GGHotUpdate.Editor.txt) |
| GGFramework-GGResource | [`com.gonglei.ggframework.gghotupdate`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/HotUpdate/package.json) | [`GGFramework.GGHotUpdate`](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/HotUpdate/Runtime/GGFramework.GGHotUpdate.asmdef) | `GGFramework.GGHotUpdate` | [签名](api/GGFramework.GGHotUpdate.txt) |
| GGFramework-GGResource | [`com.gonglei.ggframework.gglua`](https://github.com/gonglei007/GGFramework-GGResource/blob/d97ea7c9b07ff9c4986b860cd9be0573340a65f5/Lua/package.json) | [`GGFramework.GGLua`](https://github.com/gonglei007/GGFramework-GGResource/blob/d97ea7c9b07ff9c4986b860cd9be0573340a65f5/Lua/Runtime/GGFramework.GGLua.asmdef) | `GGFramework.GGLua` | [签名](api/GGFramework.GGLua.txt) |
| GGFramework-GGNetwork | [`com.gonglei.ggframework.ggnetwork.outbox`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/bba683dbe648c658b215f637be02b1ff15f94732/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.outbox/package.json) | [`GGFramework.GGNetwork.Outbox.Runtime`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/bba683dbe648c658b215f637be02b1ff15f94732/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.outbox/Runtime/GGFramework.GGNetwork.Outbox.Runtime.asmdef) | `GGFramework.GGNetwork.Outbox` | [签名](api/GGFramework.GGNetwork.Outbox.Runtime.txt) |
| GGFramework-GGNetwork | [`com.gonglei.ggframework.ggnetwork.websocket`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/550c58821557a5f892f97ee2fffd343712902a2f/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) | [`GGFramework.GGNetwork.WebSocket`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/550c58821557a5f892f97ee2fffd343712902a2f/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/Runtime/GGFramework.GGNetwork.WebSocket.asmdef) | `GGFramework.GGNetwork.Socket`<br>`SimpleJson` | [签名](api/GGFramework.GGNetwork.WebSocket.txt) |
| GGFramework-GGNetwork | [`com.gonglei.ggframework.ggnetwork.transport`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/87067bb990c117f3ac656421df4d5353e82c03c8/Transport/package.json) | [`GGFramework.GGNetwork.Runtime`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/87067bb990c117f3ac656421df4d5353e82c03c8/Transport/Runtime/GGFramework.GGNetwork.Runtime.asmdef) | `GGFramework.GGNetwork.Transport` | [签名](api/GGFramework.GGNetwork.Runtime.txt) |
| GGFramework-GGNetwork | [`com.gonglei.ggframework.ggnetwork.httpdns`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d/HttpDNS/package.json) | [`GGFramework.GGNetwork.HttpDns`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d/HttpDNS/Runtime/GGFramework.GGNetwork.HttpDns.asmdef) | `GGFramework.GGNetwork.HttpDns` | [签名](api/GGFramework.GGNetwork.HttpDns.txt) |
| GGFramework-GGUI | [`com.gonglei.ggframework.ggui.ugui`](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/package.json) | [`GGFramework.GGUI.Runtime`](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/Runtime/GGFramework.GGUI.Runtime.asmdef) | 全局<br>`GGFramework.GGUI`<br>`GGFramework.GGUI.UGUI` | [签名](api/GGFramework.GGUI.Runtime.txt) |
| GGFramework-GGUser | [`com.gonglei.ggframework.gguser.auth.ggnetwork`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/package.json) | [`GGFramework.GGUser.Auth.GGNetwork`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/Runtime/GGFramework.GGUser.Auth.GGNetwork.asmdef) | `GGFramework.GGUser.Auth` | [签名](api/GGFramework.GGUser.Auth.GGNetwork.txt) |
| GGFramework-GGUser | [`com.gonglei.ggframework.gguser.auth`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) | [`GGFramework.GGUser.Auth`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/GGUser/Packages/com.gonglei.ggframework.gguser.auth/Runtime/GGFramework.GGUser.Auth.asmdef) | `GGFramework.GGUser`<br>`GGFramework.GGUser.Auth` | [签名](api/GGFramework.GGUser.Auth.txt) |
| GGFramework-GGUser | [`com.gonglei.ggframework.gguser.channels`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/GGUser/Packages/com.gonglei.ggframework.gguser.channels/package.json) | [`GGFramework.GGUser.Channels`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/GGUser/Packages/com.gonglei.ggframework.gguser.channels/Runtime/GGFramework.GGUser.Channels.asmdef) | `GGFramework.GGUser.Channels`<br>类型转发至 `GGFramework.GGUser.Hosting` | [签名](api/GGFramework.GGUser.Channels.txt) |
| GGFramework-GGUser | [`com.gonglei.ggframework.gguser.session`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/GGUser/Packages/com.gonglei.ggframework.gguser.session/package.json) | [`GGFramework.GGUser.Hosting`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/GGUser/Packages/com.gonglei.ggframework.gguser.session/Runtime/GGFramework.GGUser.Hosting.asmdef) | `GGFramework.GGUser.Hosting` | [签名](api/GGFramework.GGUser.Hosting.txt) |
| GGFramework-GGUser | [`com.gonglei.ggframework.gguser.startup`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/Startup/package.json) | [`GGFramework.GGUser.Startup`](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/Startup/Runtime/GGFramework.GGUser.Startup.asmdef) | `GGFramework.GGUser.Startup` | [签名](api/GGFramework.GGUser.Startup.txt) |
| GGFramework-GGRendering | [`com.gonglei.ggframework.ggrendering.effects`](https://github.com/gonglei007/GGFramework-GGRendering/blob/8ff4633987af61246d7bf88c4bab05da9c8b25a3/Effects/package.json) | [`GGFramework.GGRendering.Effects`](https://github.com/gonglei007/GGFramework-GGRendering/blob/8ff4633987af61246d7bf88c4bab05da9c8b25a3/Effects/Runtime/GGFramework.GGRendering.Effects.asmdef) | `GGFramework.GGRendering.Effects` | [签名](api/GGFramework.GGRendering.Effects.txt) |
| GGFramework-GGClient | [`com.gonglei.ggframework.ggclient.flow`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientFlow/package.json) | [`GGFramework.GGClient.Flow`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientFlow/Runtime/GGFramework.GGClient.Flow.asmdef) | `GGFramework.GGClient.Flow` | [签名](api/GGFramework.GGClient.Flow.txt) |
| GGFramework-GGClient | [`com.gonglei.ggframework.ggclient.recovery`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRecovery/package.json) | [`GGFramework.GGClient.Recovery`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRecovery/Runtime/GGFramework.GGClient.Recovery.asmdef) | `GGFramework.GGClient.Recovery` | [签名](api/GGFramework.GGClient.Recovery.txt) |
| GGFramework-GGClient | [`com.gonglei.ggframework.ggclient.runtime`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRuntime/package.json) | [`GGFramework.GGClient.Runtime`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRuntime/Runtime/GGFramework.GGClient.Runtime.asmdef) | `GGFramework.GGClient.Runtime` | [签名](api/GGFramework.GGClient.Runtime.txt) |
| GGFramework-GGClient | [`com.gonglei.ggframework.ggclient.startup`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientStartup/package.json) | [`GGFramework.GGClient.Startup`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientStartup/Runtime/GGFramework.GGClient.Startup.asmdef) | `GGFramework.GGClient.Startup` | [签名](api/GGFramework.GGClient.Startup.txt) |
| GGFramework-GGAudio | [`com.gonglei.ggframework.core.audio`](https://github.com/gonglei007/GGFramework-GGAudio/blob/b9d35f696c182fa3a6f1f41c163b35527d47e766/package.json) | [`GGFramework.Core.Audio.Runtime`](https://github.com/gonglei007/GGFramework-GGAudio/blob/b9d35f696c182fa3a6f1f41c163b35527d47e766/Runtime/GGFramework.Core.Audio.Runtime.asmdef) | `GGFramework.Core.Audio` | [签名](api/GGFramework.Core.Audio.Runtime.txt) |
| GGFramework-GGData | [`com.gonglei.ggframework.ggdata.config`](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/Config/package.json) | [`GGFramework.GGData.Config.Runtime`](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/Config/Runtime/GGFramework.GGData.Config.Runtime.asmdef) | `GGFramework.GGData.Config` | [签名](api/GGFramework.GGData.Config.Runtime.txt) |
| GGFramework-GGData | [`com.gonglei.ggframework.core.persistence`](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/Persistence/package.json) | [`GGFramework.Core.Persistence.Runtime`](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/Persistence/Runtime/GGFramework.Core.Persistence.Runtime.asmdef) | `GGFramework.Core.Persistence` | [签名](api/GGFramework.Core.Persistence.Runtime.txt) |
| GGFramework-GGData | [`com.gonglei.ggframework.core.securestorage`](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/SecureStorage/package.json) | [`GGFramework.Core.SecureStorage.Runtime`](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/SecureStorage/Runtime/GGFramework.Core.SecureStorage.Runtime.asmdef) | `GGFramework.Core.SecureStorage` | [签名](api/GGFramework.Core.SecureStorage.Runtime.txt) |
<!-- package-names:end -->

### 容易混淆的入口

- Core 在全局空间保留 `Singleton<T>`、`SingletonLifetime` 和 `CoroutineUtil`。导入时同时移除宿主重复定义。任务类型使用 `GGFramework.GGTask`。GGUI 导出的 `IFunction` 也在全局空间。
- Transport 通过 `GGFramework.GGNetwork.Runtime` 提供 `GGFramework.GGNetwork.Transport`。WebSocket 通过 `GGFramework.GGNetwork.WebSocket` 提供 `GGFramework.GGNetwork.Socket`。WebSocket 包也提供 `SimpleJson.JsonObject`，迁入时移除项目中同名的 SimpleJson 副本。
- `NativeBundleLoader` 位于 `GGFramework.GGResource`，引用其 `NativeBundles` 程序集。认证核心与 GGNetwork 适配器共享 `GGFramework.GGUser.Auth`，使用 `GGNetworkGameServerTransport` 时还需安装并引用适配器。
- `GGHotUpdate.Editor` 供编辑器发布工具使用。Player 只接入运行时程序集。

## 从 Core 的 Optional~ 目录迁移

| 旧 Core 路径 | 目标来源 | 迁移操作 |
| --- | --- | --- |
| [Optional~/Audio](https://github.com/gonglei007/GGFramework-Core/tree/10dcb4e05dfaed3fdb683028c5400360c44bd49d/Optional~/Audio) | [GGAudio 根包](https://github.com/gonglei007/GGFramework-GGAudio/tree/b9d35f696c182fa3a6f1f41c163b35527d47e766) | 直接替换 Git URL，移除 `?path=` 参数 |
| [Optional~/Persistence](https://github.com/gonglei007/GGFramework-Core/tree/3197cca882e5b6d23e3d75f1b9cdc185174902cc/Optional~/Persistence) | [GGData/Persistence](https://github.com/gonglei007/GGFramework-GGData/tree/612b956ad348851c8afccf3b1899fc3fa4f208ae/Persistence) | 使用子路径 `?path=/Persistence`，备份原存档和清单 |
| [Optional~/SecureStorage](https://github.com/gonglei007/GGFramework-Core/tree/3197cca882e5b6d23e3d75f1b9cdc185174902cc/Optional~/SecureStorage) | [GGData/SecureStorage](https://github.com/gonglei007/GGFramework-GGData/tree/594e914e028749bb8a80cf11234a88ebeee1644b/SecureStorage) | 实验性源码。先安装 Persistence preview.2，按需从磁盘选取 SecureStorage/package.json，保留 Android JNI 和一份 iOS 插件 |

音频和存档的独立预览版可按需替换原 `dependencies` 中的同名条目。

```json
{
  "com.gonglei.ggframework.core.audio": "https://github.com/gonglei007/GGFramework-GGAudio.git#v0.1.0-preview.2",
  "com.gonglei.ggframework.core.persistence": "https://github.com/gonglei007/GGFramework-GGData.git?path=/Persistence#persistence-v0.1.0-preview.2"
}
```

1. 保留三包原有 ID、程序集引用、命名空间及资源 GUID，移除重复导入的旧源码。不要向 Core 当前分支请求旧目录。
2. Unity 重新解析后，核对 `packages-lock.json` 的来源和提交，检查原 Prefab、存档读写和 Player 编译，再一起提交清单和锁。回退时同时恢复两份文件及相关业务调用。
3. 使用 SecureStorage 时备份整个私有目录，保留密钥别名和文件名。回退代码不会还原明文。按[存档迁移说明](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/README.md#安装与迁移)恢复兼容数据。

**核对依据**　对上表链接的两端分别执行 `git rev-parse <提交>:<包目录>/Runtime`，仓库根包用 `<提交>:Runtime`。Audio 的两端目录对象均以 `88b1c6d` 开头，Persistence 均为 `0bb4771`。SecureStorage 两端目录不同，`git ls-tree -r <提交>:<包目录>/Runtime` 显示仅 `SecureDirectory.cs` 的内容变化，程序集定义、插件和元数据一致。

## 从 Channels 迁移会话类型

[旧 Channels preview.1](https://github.com/gonglei007/GGFramework-GGUser/tree/f30d0c8ce2b3c7e17995469e65a0a0c2ee6957b7/GGUser/Packages/com.gonglei.ggframework.gguser.channels/Runtime/Hosting) 自带会话实现。升级到 [Channels preview.2](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.channels/Runtime/ChannelSdkSession.cs) 时，按其依赖同步安装 [Session preview.2](https://github.com/gonglei007/GGFramework-GGUser/tree/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.session/Runtime/Hosting)。

- **业务源码**直接引用 Session 提供的 `GGFramework.GGUser.Hosting` 程序集，保留同名 `using`。只使用生命周期的业务可单装 Session。
- **旧 DLL**可经 Channels 中的两个 `TypeForwardedTo` 解析 `SessionLifecycle<TState>` 与 `SessionOperation`。新 Channels 缺少 Session 或版本错配时应拒绝构建。
- **回退**到旧 Channels 时移除独立 Session，同时回退直接引用 Hosting 程序集的业务改动，避免两份实现。复验见 [P1 二进制兼容记录](../roadmap/p1-verification.md)。

## 更新和检查

更新[框架数据](framework-architecture.json)和[API 索引](api/index.json)后，在 Docs 仓库执行以下命令。表格覆盖框架包清单中的每个程序集，含独立导出包和编辑器包。若兼容入口变化，先确认归属和迁移方案，再同步维护检查规则。

```sh
node tools/generate-package-names.mjs
node tools/generate-package-names.mjs --check
node --test tools/test-package-names.mjs
```
