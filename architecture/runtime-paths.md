# 框架运行时路径与证据

运行关系按框架仓库的实现、场景和测试记录梳理。包清单与程序集引用见[框架依赖与部署边界](framework-inventory.md)。下表区分源码路径、已有回归和仍需采集的证据。Demo 可以提供消费端回归证据。

## 谁调用、谁拥有、在哪里结束

| 范围 | 触发、交接与终止 | 证据与适用范围 |
| --- | --- | --- |
| Core 事件与主线程 | 消费者通过 `EventBus.Subscribe<T>` 注册。发布者调用 `Publish<T>`，事件总线按类型取得订阅列表快照，再调用该次的处理器。消费者撤销订阅。需要主线程执行的工作经 `MainThreadDispatcher.Post` 入队，由 Unity 的 `Update` 执行。需要拒绝旧结果的宿主用 `GenerationScope.Advance` 或 `Dispose` 使上代令牌失效。 | 同步派发、订阅顺序及派发中解除订阅有框架单测。实际宿主的订阅者与线程仍由接入路径决定。 [EventBus](https://github.com/gonglei007/GGFramework-Core/blob/ede03316a3316bc916570475d5e72da8ed61d74f/Runtime/EventBus.cs#L59) · [EventBus 测试](https://github.com/gonglei007/GGFramework-Core/blob/ede03316a3316bc916570475d5e72da8ed61d74f/Tests/EventBusTests.cs#L80) · [主线程派发](https://github.com/gonglei007/GGFramework-Core/blob/ede03316a3316bc916570475d5e72da8ed61d74f/Runtime/MainThreadDispatcher.cs#L78) · [Core 候选回归](../roadmap/core-rc2-verification.md) |
| GGResource 加载与释放 | 宿主为资源组提供加载后端与资源释放策略。借用查询走 `FindAsset`，需要跨回调持有的消费者用 `AcquireAsset` 取得可释放订阅。该入口调用 `Listen(..., retain: true)`，消费者释放句柄，资源组负责引用和底层资源清理。AssetBundle 装载和版本选择分别由独立包处理。 | [Groups preview.2](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/groups-v0.1.0-preview.2) 提供 `AcquireAsset`。[Demo 四处调用](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/resource-groups-showcase.md)已切换到同一标签，另测旧订阅与按名计数兼容。 [资源组入口](https://github.com/gonglei007/GGFramework-GGResource/blob/0050ea65f884653c3aaff5157ebef7075a422f11/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/Runtime/ResourceGroups.cs) · [框架组测试](https://github.com/gonglei007/GGFramework-GGResource/blob/0050ea65f884653c3aaff5157ebef7075a422f11/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/Tests/Editor/ResourceGroupsTests.cs) |
| GGNetwork HTTP、下载与 HttpDNS | `RawHttpClient` 创建请求交换对象，`RawHttpExchange.SendAsync` 经主线程驱动操作 UnityWebRequest。取消或宿主释放会终止在途交换和请求。下载器维护同路径占用、进度及临时文件，成功才提交目标文件。HttpDNS 通过其 Transport 适配发送解析请求，旧版工程通过 `HTTPDNSSystem` 进入。HTTP 后端可由宿主注入，BestHTTP 路径受条件编译控制。 | 候选证据覆盖默认 HTTPS、取消、目录回退及异常清理。真实 BestHTTP/EagleEye 服务仍单独验收。 [请求交换](https://github.com/gonglei007/GGFramework-GGNetwork/blob/c9883069717586a478aa5c21b57b15553da566f1/Transport/Runtime/Raw/RawHttpExchange.cs#L27) · [下载释放](https://github.com/gonglei007/GGFramework-GGNetwork/blob/c9883069717586a478aa5c21b57b15553da566f1/Transport/Runtime/Raw/FileDownloadClient.cs#L303) · [完整工程的后端选择](https://github.com/gonglei007/GGFramework-GGNetwork/blob/3a52be41e602b9bebba48d378085d03e1f6cbc2f/GGNetwork/Assets/Scripts/GGNetwork/Systems/HttpNetworkSystem.cs#L111) · [Transport 候选验收](../roadmap/transport-rc1-verification.md) |
| GGNetwork WebSocket | `WebSocketPomeloClient` 在装配传输实例时订阅数据事件，回调经 `WithTransport` 判断当前实例，再进入协议分发。替换实例后，旧连接回调不能当成新会话事件。调用方负责连接会话的开始和结束。 | 源码能定位订阅及回调门禁，生产服务端推送、弱网重连和退场顺序需要实际宿主日志。 [Pomelo 接线](https://github.com/gonglei007/GGFramework-GGNetwork/blob/3a52be41e602b9bebba48d378085d03e1f6cbc2f/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/Runtime/WebSocketPomeloClient.cs#L78) |
| GGUI 窗口、Prefab 与 EventSystem | 独立 UGUI 通过 `UIHost` 的窗口租约判断当前视图，关闭或替换时退役旧实例，宿主销毁时释放自有后端。`ModalFocusScope` 读取按键并控制当前 EventSystem 选中对象，关闭时恢复原选中项。完整工程的 `IUIPrefabSource` 提供另一条宿主边界，默认适配器借用资源对象并订阅 `ObjectPublished`，完成或取消时撤销订阅。 | 候选验证载入已有场景和 Prefab、多宿主隔离及自动焦点循环。实体键鼠仍待确认。 [UIHost](https://github.com/gonglei007/GGFramework-GGUI/blob/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI/Runtime/Hosting/UIHost.cs#L54) · [焦点控制](https://github.com/gonglei007/GGFramework-GGUI/blob/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI/Runtime/Implementation/UGUI/ModalFocusScope.cs#L61) · [完整工程的资源接线](https://github.com/gonglei007/GGFramework-GGUI/blob/144092e3893b85f1574a3b31d180743634275a5e/GGUI/Assets/Scripts/GGUI/Bridge/LegacyUIPrefabSource.cs#L49) · [Prefab 与独立宿主证据](../roadmap/ugui-rc1-verification.md) · [实体输入状态](../roadmap/ggui-physical-keyboard-mouse-verification.md) |
| GGUser 游戏服会话与渠道 | 游戏服认证由 `GameServerSession` 维护，宿主注入认证传输接口，GGNetwork 适配器负责转交 HTTP 请求、响应和取消。渠道会话独立持有 `IChannelSdk`，收到 SDK 回调时确认操作仍有效，再更新状态并派发 `Changed`。完整工程的 QuickSDK Listener 只在 `QUICK_SDK` 编译路径内转发登录、登出和支付结果到 `UserSystem`。 | 宿主将渠道认证取得的票据传给游戏服会话，两个会话各自维护状态与生命周期。框架有独立会话、传输和模拟渠道测试。真实 SDK 线程、双回调和支付取消需要真机及沙箱证据。 [GameServerSession](https://github.com/gonglei007/GGFramework-GGUser/blob/15fc471383a466f65fbdf10eb0803bf45c429f2c/GGUser/Packages/com.gonglei.ggframework.gguser.auth/Runtime/GameServerSession.cs#L122) · [渠道会话](https://github.com/gonglei007/GGFramework-GGUser/blob/15fc471383a466f65fbdf10eb0803bf45c429f2c/GGUser/Packages/com.gonglei.ggframework.gguser.channels/Runtime/ChannelSdkSession.cs#L98) · [渠道回调入口](https://github.com/gonglei007/GGFramework-GGUser/blob/15fc471383a466f65fbdf10eb0803bf45c429f2c/GGUser/Assets/Scripts/GGUser/User/QuickSDK/QuickSDKEventHandle.cs#L13) · [渠道模拟测试](https://github.com/gonglei007/GGFramework-GGUser/blob/15fc471383a466f65fbdf10eb0803bf45c429f2c/GGUser/Packages/com.gonglei.ggframework.gguser.channels/Tests/Editor/ChannelSdkSessionTests.cs) |
| GGRendering Effects | 宿主注入异步 Prefab 加载函数，交付 `EffectPrefabLease`。Effects 在自己的作用域内用 Core `Pool<GameObject>` 管理实例。播放结束或主动停止时归池或销毁，`Clear` 释放实例与租约，迟到的加载结果也会归还。宿主可以选用 GGResource 实现加载函数。 | EffectsHost 在 Unity `6000.7.0f1` 的远端回归通过 4/4 项 Edit Mode 测试和 16/16 条 D3D11 Windows x64 Mono Player 断言。 [加载与归池](https://github.com/gonglei007/GGFramework-GGRendering/blob/faebc309169786f7f6b4c4208c748cc8951ed60b/Effects/Runtime/EffectPlayer.cs#L128) · [回归证据](https://github.com/gonglei007/GGFramework-GGRendering/blob/a52f17896dc6a0750c6c2d39d86d0100b2ce6b1c/docs/effects-regression.md) |
| GGClient 运行期 | 依次注册资源、大厅和网络模块，成功后会话接管启动资源。ClientFlow 准备失败保留旧场景，ClientRecovery 合并同类恢复任务。换账号结束会话，停止时逆序清理。 | [三个运行期包](https://github.com/gonglei007/GGFramework-GGClient/blob/runtime-v0.1.0-preview.1/Validation/README.md) 按各自的 `0.1.0-preview.1` 标签安装，空工程只加 Core 时通过 27 项 Edit Mode 和两端各 12 项运行检查。[开发提交 `38de9aa`](https://github.com/gonglei007/GGFramework-GGClient/tree/38de9aae6c758f72dc243c2dc6d501c01f3a95d4) 的历史结果为 14 项和两端各 8 项。Demo [`b3b91c9` 标签切换回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709)与此前 `797f11c` 的[远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375) 均通过 11/11 阶段，Editor 与 Windows Player 启动和运行期各 33/33。[接线和体验](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#运行切场与恢复) |
| GGClient ClientStartup | 宿主创建 `StartupFlow`，注入有序阶段并调用 `RunAsync`。取消时流程先使 Core 的旧代次失效，再通知阶段取消。`0.1.0-preview.2` 的阶段用 `TryOwn` 登记资源。流程结束时释放临时资源，过期阶段提交的资源立即释放。标记 `transferOnSuccess` 的资源仅由最新成功结果通过 `TryTakeHandoff` 领取一次。开始新尝试或流程释放时会回收未领取的交接。领取后由调用方处理场景加载失败时的释放，成功后由大厅接管。 | 空宿主 5 项包测试通过。Demo 接入提交 `ce49fa0` 在远端通过 11 个阶段，Editor 与 Windows x64 Player 各通过 7 条启动断言。 开发快照的独立克隆另通过 Editor 和 Windows x64 Mono Player 各 12 条启动断言。 [开发快照 API](https://github.com/gonglei007/GGFramework-GGClient/blob/7c3f47e9ca44938930c9030b869ed7c4409cc77c/ClientStartup/README.md) · [独立克隆验收](https://github.com/gonglei007/GGFramework-Demo/blob/f0976a2c0d220f5c6095c0fc60de59d6104e5840/documents/showcase-verification.md#clientstartup-资源交接独立克隆验收) · [preview.2 发布](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.2) · [preview.1 历史 API](https://github.com/gonglei007/GGFramework-GGClient/tree/v0.1.0-preview.1/ClientStartup) · [Demo 当前接线](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md) · [接入验收](https://github.com/gonglei007/GGFramework-Demo/actions/runs/48974536330) |

## 宿主与框架的资源交接

```mermaid
sequenceDiagram
    participant App as 宿主
    participant Loader as 宿主的 Prefab 加载实现
    participant FX as GGRendering Effects
    participant Pool as Core Pool
    App->>FX: 注入加载函数并请求播放
    FX->>Loader: 按 key 异步取得 Prefab
    Loader-->>FX: EffectPrefabLease
    FX->>Pool: Get 或创建实例
    App->>FX: 停止或清理
    FX->>Pool: Return 或销毁
    FX-->>Loader: Clear 时归还资源租约
```

这类接口接线由宿主实现决定。框架的包依赖显示 Effects 引用 Core，运行路径再说明宿主如何把加载能力交给 Effects。 [Effects 源码](https://github.com/gonglei007/GGFramework-GGRendering/blob/faebc309169786f7f6b4c4208c748cc8951ed60b/Effects/Runtime/EffectPlayer.cs#L82)

## 继续补证的运行边界

| 边界 | 所需证据 |
| --- | --- |
| 序列化与动态绑定 | 现有 Prefab 和 MonoScript GUID 兼容由 GGUI 候选记录覆盖。项目自定义 Prefab、反射注册、Lua 桥接和第三方内部监听器取决于实际宿主。补证时记录资产或注册点、运行时实际类型、目标方法和释放方式。 [GGUI Prefab 验收](../roadmap/ugui-rc1-verification.md) |
| 平台 SDK、支付和输入 | 记录宏、Unity InputModule、SDK 版本及设备，复验键鼠焦点归还，以及真机登录、登出、模拟或沙箱支付的成功、失败与取消。 |
| 事件与后台操作 | 为长生命周期宿主记录订阅与注销、任务取消、迟到回调、线程切换及所有者销毁的顺序，结合目标端日志确认。 |
| 产品启动 | 在真实宿主核对版本和资源阶段的取消、失败与回退，记录重试前的临时资源清理，以及当前尝试独占首屏或大厅切换的结果。 [ClientStartup 正式候选待验项](../roadmap/release-acceptance-checklist.md#后续包-ggclient-clientstartup) |
