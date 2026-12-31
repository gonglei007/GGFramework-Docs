# 框架运行时路径与证据

运行关系按框架仓库的实现、场景和测试记录梳理。包清单与程序集引用见[框架依赖与部署边界](framework-inventory.md)。下表区分源码路径、已有回归和仍需采集的证据。Demo 可以提供消费端回归证据。

## 模块之间如何交接资源

下图实线表示包依赖，虚线表示宿主调用。[四项 P2 验收](../roadmap/p2-verification.md) · [五项 P1 验收](../roadmap/p1-verification.md) · [所有权与回退验收](../roadmap/ownership-verification.md) · [上一轮模块边界验收](../roadmap/module-boundaries-verification.md)

```mermaid
flowchart TB
    subgraph ClientBoundary["GGClient"]
      Flow["Flow · FlowStage.Context"] --> Runtime["Runtime · IClientContext"]
      Recovery["Recovery"] --> Runtime
    end
    subgraph UserBoundary["GGUser"]
      Channels["Channels"] --> Session["Session · SessionLifecycle"]
      Adapter["认证传输"] --> Auth["Auth · GameServerSession"]
      Startup["启动适配器"] --> Auth
    end
    subgraph ResourceBoundary["GGResource"]
      Loading["Loading · Unbind"] --> Groups["Groups · FindAsset / ListenAsset / EntryCount"]
    end
    subgraph NetworkBoundary["GGNetwork"]
      Outbox["DurableOutbox · FIFO"]
      DNS["HttpDNS"] --> Transport["Transport · HTTP"]
    end
    Adapter --> Transport
    Host["宿主"] -.->|"登记清理"| Runtime
    Host -.->|"TryEnqueue · Resolve"| Outbox
    Outbox -.->|"快照回调"| Writer["宿主 · 序列化与冲突处理"]
    Writer -.->|"Write"| Storage["GGData · CompareExchangeTextFile"]
    Host -.->|"切换场景"| Flow
    Host -.->|"登录渠道"| Channels
    Host -.->|"领取会话"| Startup
    Host -.->|"Inspect · 只读诊断"| Groups
    Host -.->|"AcquireAsset"| Groups
    Groups -.->|"返回实例句柄"| Lease["IDisposable · 释放本次持有"]
    Host -.->|"Subscribe / SubscribeJson"| Socket["WebSocketPomeloClient"]
    Host -.->|"RequestAsync · 超时和取消"| Socket
    Socket -.->|"完成后回收编号和路由"| Pending["单次请求"]
    Host -.->|"Initialize"| UI["GGUI · UIHost"]
    UI -.->|"Init 成功才接管窗口"| Backend["IUIImplementation"]
    Socket -.->|"返回订阅句柄"| Subscription["IDisposable · 解绑本次监听"]
```

- **上报队列**　[Outbox](https://github.com/gonglei007/GGFramework-GGNetwork/tree/outbox-v0.1.0-preview.2/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.outbox) 管理队列和队首重试时间。[宿主](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/FrameworkShowcase/ShowcaseSmoke.Outbox.cs)注入 GGData 快照写入，区分 Full 与 Duplicate。默认满队不删除记录。仅允许丢弃的上报显式使用 EnqueueDroppingOldest 并处理被移除的记录。业务负责幂等、确认和保留策略。
- **作用域**　GameClient 管理模块、根和会话。ClientFlow 管理场景。调用方借用上下文登记清理，只有自己创建的子作用域可以主动释放。Flow 在旧场景退出后复核会话，若换号导致新场景失效，切换任务返回取消。
- **请求**　WebSocket 同时回收请求回调和协议路由。业务取消不会断开连接，也不会撤销服务器已执行的动作。GGClient 继续负责恢复编排，Demo 只决定哪些业务可重试。
- **界面**　UIHost 在初始化期间拒绝重入和挂载。Init 失败时，宿主释放已接管的 IDisposable 实现，借用后端的外部资源仍由提供方释放。
- **身份**　Session 管理操作的有效期。Channels 通过类型转发兼容旧 DLL。新业务直接引用 GGFramework.GGUser.Hosting。Channels 负责渠道行为，Auth 负责游戏服会话。两者不共享登录状态。
- **加载**　Loading 解绑目标时撤销自己的监听。其他目标仍可使用同一次加载。缓存与底层资源由 Groups 管理。生产者调用 RegisterAsset，观察者用 Inspect 查看持有计数。
- **解析**　HttpDNS 复用 Transport 发送请求。时钟异常或解析器关闭时，共用一次查询的调用方也应结束等待。

## 谁能结束一次操作

下图展示四个模块各自的调用和清理路径。实线表示正常调用，虚线表示迟到、异常或越权时的处理。版本与用例见[四项 P0 验收](../roadmap/p0-lifecycle-verification.md)。

```mermaid
flowchart TB
    subgraph Client["GGClient · ClientRuntime"]
        Owner["GameClient"] -->|"RootContext / SessionContext"| Borrow["IClientContext"]
        Owner -->|"ReplaceSession / Stop"| Retire["旧作用域失效并清理"]
        Borrow -->|"CreateChild"| Child["调用者可释放的子作用域"]
        Stage["ClientFlow"] -->|"FlowStage.Context"| Borrow
        Stage -->|"切换、取消或退出"| Retire
        Borrow -.->|"直接释放活动根、会话或场景"| Reject["拒绝释放"]
    end
    subgraph Login["GGUser · Auth"]
        User["GameServerSession"] -->|"重新登录"| Epoch["更新登录代次"]
        Reply["旧请求返回 200 或 401"] -.->|"代次不符"| Ignore["保留新会话"]
    end
    subgraph Socket["GGNetwork · WebSocket"]
        Pomelo["WebSocketPomeloClient"] -->|"断开"| Pending["清理待回复请求，保留推送订阅"]
        Pomelo -->|"逐个检查连接代次和订阅"| Notify["执行仍有效的推送回调"]
        Notify -.->|"回调中断开或销毁"| StopPush["终止本次剩余分发"]
        Late["旧连接事件"] -.->|"来源不符"| Drop["忽略，保留新连接"]
    end
    subgraph UI["GGUI · UGUI/TMP"]
        Show["UISystem.PopDialog"] -->|"展示成功"| Input["由用户选择"]
        Show -.->|"缺少弹窗或布局异常"| Cancel["仅回调一次 Cancel"]
    end
```

## 谁调用、谁拥有、在哪里结束

| 范围 | 触发、交接与终止 | 证据与适用范围 |
| --- | --- | --- |
| Core 事件与主线程 | 消费者通过 `EventBus.Subscribe<T>` 注册。发布者调用 `Publish<T>`，事件总线按类型取得订阅列表快照，再调用该次的处理器。消费者撤销订阅。需要主线程执行的工作经 `MainThreadDispatcher.Post` 入队，由 Unity 的 `Update` 执行。需要拒绝旧结果的宿主用 `GenerationScope.Advance` 或 `Dispose` 使上代令牌失效。 | 同步派发、订阅顺序及派发中解除订阅有框架单测。实际宿主的订阅者与线程仍由接入路径决定。 [EventBus](https://github.com/gonglei007/GGFramework-Core/blob/ede03316a3316bc916570475d5e72da8ed61d74f/Runtime/EventBus.cs#L59) · [EventBus 测试](https://github.com/gonglei007/GGFramework-Core/blob/ede03316a3316bc916570475d5e72da8ed61d74f/Tests/EventBusTests.cs#L80) · [主线程派发](https://github.com/gonglei007/GGFramework-Core/blob/ede03316a3316bc916570475d5e72da8ed61d74f/Runtime/MainThreadDispatcher.cs#L78) · [Core 候选回归](../roadmap/core-rc2-verification.md) |
| GGResource 加载与释放 | 宿主为资源组提供加载后端与资源释放策略。借用查询走 `FindAsset`，需要跨回调持有的消费者用 `AcquireAsset` 取得可释放订阅。该入口调用 `Observe(..., retain: true)`，消费者释放句柄，资源组负责引用和底层资源清理。AssetBundle 装载和版本选择分别由独立包处理。 | [Groups preview.2](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/groups-v0.1.0-preview.2) 提供 `AcquireAsset`。[Demo 四处调用](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/resource-groups-showcase.md)当时使用该标签，现为 preview.5，另测旧订阅与按名计数兼容、快照隔离和只读计数。 [资源组入口](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/Runtime/ResourceGroups.cs) · [框架组测试](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/Tests/Editor/GroupLifetimeTests.cs) |
| GGNetwork HTTP、下载与 HttpDNS | `RawHttpClient` 创建请求交换对象，`RawHttpExchange.SendAsync` 经主线程驱动操作 UnityWebRequest。取消或宿主释放会终止在途交换和请求。下载器维护同路径占用、进度及临时文件，成功才提交目标文件。热更新由 [RangeTransport](https://github.com/gonglei007/GGFramework-GGNetwork/blob/transport-v0.1.0-preview.6/Transport/Runtime/Raw/RangeTransport.cs) 执行分段传输，[GGHotUpdate](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-v0.1.0-preview.4/documents/hot-update.md) 统一调度、缓存、校验及切换各组。HttpDNS 通过其 Transport 适配发送解析请求，旧版工程通过 `HTTPDNSSystem` 进入。HTTP 后端可由宿主注入，BestHTTP 路径受条件编译控制。 | 候选证据覆盖默认 HTTPS、取消、目录回退及异常清理。真实 BestHTTP/EagleEye 服务仍单独验收。 [请求交换](https://github.com/gonglei007/GGFramework-GGNetwork/blob/c9883069717586a478aa5c21b57b15553da566f1/Transport/Runtime/Raw/RawHttpExchange.cs#L27) · [下载释放](https://github.com/gonglei007/GGFramework-GGNetwork/blob/c9883069717586a478aa5c21b57b15553da566f1/Transport/Runtime/Raw/FileDownloadClient.cs#L303) · [完整工程的后端选择](https://github.com/gonglei007/GGFramework-GGNetwork/blob/3a52be41e602b9bebba48d378085d03e1f6cbc2f/GGNetwork/Assets/Scripts/GGNetwork/Systems/HttpNetworkSystem.cs#L111) · [Transport 候选验收](../roadmap/transport-rc1-verification.md) |
| GGNetwork WebSocket | `WebSocketPomeloClient` 在装配传输实例时订阅数据事件，收包时由 `OnWsData` 判断当前实例，再进入协议分发。替换实例后，旧连接回调不能当成新会话事件。`RequestAsync` 支持单次超时与取消，终态回收回调和路由。断开时清理待完成的请求，保留推送订阅。调用方负责连接会话的开始和结束。 | 源码能定位订阅及回调门禁，生产服务端推送、弱网重连和退场顺序需要实际宿主日志。 [Pomelo 接线](https://github.com/gonglei007/GGFramework-GGNetwork/blob/550c58821557a5f892f97ee2fffd343712902a2f/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/Runtime/WebSocketPomeloClient.cs) |
| GGUI 窗口、Prefab 与 EventSystem | 独立 UGUI 通过 `UIHost` 的窗口租约判断当前视图，关闭或替换时退役旧实例，初始化失败或宿主销毁时释放自有后端。`ModalFocusScope` 读取按键并控制当前 EventSystem 选中对象，关闭时恢复原选中项。完整工程的 `IUIPrefabSource` 提供另一条宿主边界，默认适配器借用资源对象并订阅 `ObjectPublished`，完成或取消时撤销订阅。 | 候选验证载入已有场景和 Prefab、多宿主隔离及自动焦点循环。实体键鼠仍待确认。 [UIHost](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/Runtime/Hosting/UIHost.cs) · [焦点控制](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/Runtime/Implementation/UGUI/ModalFocusScope.cs#L61) · [完整工程的资源接线](https://github.com/gonglei007/GGFramework-GGUI/blob/144092e3893b85f1574a3b31d180743634275a5e/GGUI/Assets/Scripts/GGUI/Bridge/LegacyUIPrefabSource.cs#L49) · [Prefab 与独立宿主证据](../roadmap/ugui-rc1-verification.md) · [实体输入状态](../roadmap/ggui-physical-keyboard-mouse-verification.md) |
| GGUser 游戏服会话与渠道 | 游戏服认证由 `GameServerSession` 维护。每次重新登录都隔离旧请求，即使账号相同也不能沿用上一次的响应。宿主注入认证传输接口，GGNetwork 适配器负责转交 HTTP 请求、响应和取消。渠道会话独立持有 `IChannelSdk`，收到 SDK 回调时确认操作仍有效，再更新状态并派发 `Changed`。完整工程的 QuickSDK Listener 只在 `QUICK_SDK` 编译路径内转发登录、登出和支付结果到 `UserSystem`。 | 宿主将渠道认证取得的票据传给游戏服会话，两个会话各自维护状态与生命周期。框架有独立会话、传输和模拟渠道测试。真实 SDK 线程、双回调和支付取消需要真机及沙箱证据。 [GameServerSession](https://github.com/gonglei007/GGFramework-GGUser/blob/15fc471383a466f65fbdf10eb0803bf45c429f2c/GGUser/Packages/com.gonglei.ggframework.gguser.auth/Runtime/GameServerSession.cs#L122) · [渠道会话](https://github.com/gonglei007/GGFramework-GGUser/blob/15fc471383a466f65fbdf10eb0803bf45c429f2c/GGUser/Packages/com.gonglei.ggframework.gguser.channels/Runtime/ChannelSdkSession.cs#L98) · [渠道回调入口](https://github.com/gonglei007/GGFramework-GGUser/blob/15fc471383a466f65fbdf10eb0803bf45c429f2c/GGUser/Assets/Scripts/GGUser/User/QuickSDK/QuickSDKEventHandle.cs#L13) · [渠道模拟测试](https://github.com/gonglei007/GGFramework-GGUser/blob/15fc471383a466f65fbdf10eb0803bf45c429f2c/GGUser/Packages/com.gonglei.ggframework.gguser.channels/Tests/Editor/ChannelSdkSessionTests.cs) |
| GGRendering Effects | 宿主注入异步 Prefab 加载函数，交付 `EffectPrefabLease`。Effects 在自己的作用域内用 Core `Pool<GameObject>` 管理实例。播放结束或主动停止时归池或销毁，`Clear` 释放实例与租约，迟到的加载结果也会归还。宿主可以选用 GGResource 实现加载函数。 | EffectsHost 在 Unity `6000.7.0f1` 的远端回归通过 4/4 项 Edit Mode 测试和 16/16 条 D3D11 Windows x64 Mono Player 断言。 [加载与归池](https://github.com/gonglei007/GGFramework-GGRendering/blob/faebc309169786f7f6b4c4208c748cc8951ed60b/Effects/Runtime/EffectPlayer.cs#L128) · [回归证据](https://github.com/gonglei007/GGFramework-GGRendering/blob/a52f17896dc6a0750c6c2d39d86d0100b2ce6b1c/docs/effects-regression.md) |
| Demo 资源作用域 | Resources 模块持有共享纹理。会话、可见页、场景各持有同一纹理与自己的卡片。其他页面成为可见页时归还旧页持有。候选失败只释放候选，换账号时释放会话及其子作用域。 | [句柄登记](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/unity_project/Assets/FrameworkShowcase/ResourceGroups/FrameworkShowcase.ResourceScopes.cs) · [页面切换](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.PageLoading.cs) · [场景与会话](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.ClientRuntime.cs) · [验证](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/documents/showcase-verification.md#i1-05-四类资源作用域) |
| 中断重连等待 | 回环服务断开 WebSocket，资料校验返回 503。退出大厅、登出或切换账号时，Demo 释放联机作用域，取消 ClientRecovery 的等待。主线程按连接代次和当前作用域过滤旧事件。换号保留全局服务，由新 GGUser 会话重新订阅。 | [操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/client-startup-showcase.md#重连等待时退出或换号) · [独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/showcase-verification.md#i3-03-重连等待与旧回调隔离) · [53d2de2 双端各 10/10](https://github.com/gonglei007/GGFramework-Demo/blob/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa/documents/showcase-verification.md#53d2de2-远端验收) · [7da04fa 各 10/10](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#重连等待-10-项) · [c3eb8f4 各 10/10](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-重连等待-10-项) · [ab1a179 各 10/10](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-重连等待-10-项) · [真机复验条件](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/android-regression.md#i3-03-真机切后台与切网) |
| 已订阅但补拉未应用 | 延迟的回复保留原连接代次。会话结束时撤销订阅和等待，按持有范围释放资源。换号后的本地会话保持离线并保留应用级徽标，关闭大厅才释放最后一份引用。 | [三种交接时序](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md#i3-03-重连中结束会话) · [验证代码](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/unity_project/Assets/FrameworkShowcase/WebSocket/FrameworkShowcase.RecoveryBoundaries.cs) · [7da04fa 各 8/8](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#补拉交接-8-项) · [c3eb8f4 各 8/8](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-补拉交接-8-项) · [ab1a179 各 8/8](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-补拉交接-8-项) |
| 联机故障注入 | GGUser 合并并发 401 的刷新。ClientRecovery 限制 503 和重复断线的恢复次数。GGNetwork 重建连接后先订阅再补拉。登录和模拟支付不自动重发。 | [操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/documents/client-startup-showcase.md#联机故障注入) · [允许重放的请求](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/unity_project/Assets/FrameworkShowcase/Auth/ShowcaseRecoveryRequests.cs) · [双端 10 项断言](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#i3-02-联机故障注入) |
| 联机恢复 | Demo 在账号子作用域里使用独立的 ClientRecovery。系统前台与长连接断开事件合并。GGUser 验证会话，GGNetwork 按需重连。订阅确认后按序号同步积分，历史不足时读取快照。 | [协调器](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/unity_project/Assets/FrameworkShowcase/WebSocket/FrameworkShowcase.OnlineRecovery.cs) · [回环服务](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/unity_project/Assets/FrameworkShowcase/WebSocket/ShowcaseWebSocketServer.cs) · [操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/documents/client-startup-showcase.md#联机恢复) · [12 项恢复断言](https://github.com/gonglei007/GGFramework-Demo/blob/31760b04bfd52ba7d05302396c042c6f93fb1766/documents/showcase-verification.md#i3-01-联机恢复) |
| GGClient 运行期 | 依次注册资源、大厅和网络模块，成功后由 `SessionContext.Own` 接管启动资源。ClientFlow 准备失败保留旧场景，ClientRecovery 合并同类恢复任务。换账号结束会话，停止时逆序清理。 | [本轮四包组合](../roadmap/module-boundaries-verification.md) 通过 49 项 EditMode，Editor 与 Player 各 15 项。历史对照中，[三个运行期包](https://github.com/gonglei007/GGFramework-GGClient/blob/runtime-v0.1.0-preview.1/Validation/README.md) 按各自的 `0.1.0-preview.1` 标签安装，空工程只加 Core 时通过 27 项 Edit Mode 和两端各 12 项运行检查。[开发提交 `38de9aa`](https://github.com/gonglei007/GGFramework-GGClient/tree/38de9aae6c758f72dc243c2dc6d501c01f3a95d4) 的历史结果为 14 项和两端各 8 项。Demo [`b3b91c9` 标签切换回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709)与此前 `797f11c` 的[远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375) 均通过 11/11 阶段，Editor 与 Windows Player 启动和运行期各 33/33。[接线和体验](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#运行切场与恢复) |
| [Demo 异步任务监控](dependency-graph.md#异步任务监控) | Demo 让 CsAsync 和协程共用 4 个读取名额。取消或超时会移除排队项。已发出的 Unity 读取即使不再交付，也要等读取结束才归还名额。成功交付后，GGResource Groups 句柄可继续由大厅、商店页面或场景持有，直到所属作用域释放。监控历史只存最近 24 批的统计，不持有资源。 | [全局预算](https://github.com/gonglei007/GGFramework-Demo/blob/e34e735d4865d585f87482974d6fd1e5d5986435/unity_project/Assets/FrameworkShowcase/BatchBudget.cs) · [取消与超时](https://github.com/gonglei007/GGFramework-Demo/blob/e34e735d4865d585f87482974d6fd1e5d5986435/unity_project/Assets/FrameworkShowcase/LimitedBatch.cs) · [监控面板](https://github.com/gonglei007/GGFramework-Demo/blob/e34e735d4865d585f87482974d6fd1e5d5986435/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.Tasks.cs) |
| [配置商店图标批次](dependency-graph.md#配置商店图标批次) | GGData Config 校验成功后才换表。CsAsync 或协程分配并发名额，商品取得名额后才通过 Groups 订阅，发布图标时才持有副本。缺图只取消该项。换表、取消或退出时，商店先使旧批次失效，再取消等待、归还句柄并清组。已发出的读取可以结束，迟到结果不会写入新批次。 | [商店实现](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.Shop.cs) · [八项批次检查](https://github.com/gonglei007/GGFramework-Demo/blob/dc030ae60b300d5a7f20805f9f9563d1820c2ea5/documents/showcase-verification.md#41fa7ff-远端验收) |
| Demo 大厅资源预加载 | 宿主通过可选 CsAsync 或协程调度，读取到交付期间都占用并发名额。每次尝试用 `TryOwn` 登记独立批次，由 GGResource Groups 持有文本副本。失败或取消会释放句柄，迟到结果不能写回。仅当前成功尝试通过 `TryTakeHandoff` 交接一次。大厅复用标题、首页和背包资料、商店表与特效目录，会话结束时释放。 | [两种调度路径](dependency-graph.md#大厅资源预加载) · [读取与释放](https://github.com/gonglei007/GGFramework-Demo/blob/20627fe603f0b3ea4e7aaec9f2c41bd807a00e57/unity_project/Assets/FrameworkShowcase/LobbyPreload.cs) · [交接与回归](https://github.com/gonglei007/GGFramework-Demo/blob/20627fe603f0b3ea4e7aaec9f2c41bd807a00e57/unity_project/Assets/FrameworkShowcase/StartupShowcase.Preload.cs) |
| [Demo 场景切换](dependency-graph.md#场景切换与回滚) | CsAsync 或协程调度读取。Demo 通过 `FlowStage.Context.Own` 把 Groups 句柄登记到候选作用域。ClientFlow 提交后，新场景沿用已准备的资源，旧场景归还自己的引用。必要项失败或取消只清理候选。换号清理两者，迟到交付先检查 `IsCurrent`。 | [加载与交接](https://github.com/gonglei007/GGFramework-Demo/blob/4af05c33f7fc07c2c1237366a93ed3c8f72487b9/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.RoomLoad.cs) · [回滚、共享与换号断言](https://github.com/gonglei007/GGFramework-Demo/blob/2d6d6a3b4024832648b5b905becff62a3ef80b3a/documents/showcase-verification.md#4af05c3-切场断言) |
| Demo 可选 CsAsync 编排 | Demo 把 GGClient 页面作用域的取消令牌传给 `UnityFlow`。背包页接替主页时，`Parallel.CollectAsync` 停止等待，未启动的 2 项不会再执行。已发出的 2 个 `Resources.LoadAsync` 请求仍可完成，迟到结果不会写回旧页。新页按输入顺序收集 4 项结果，用 `InvokeAsync` 在主线程更新一次 UI。 | [版本与入口](dependency-graph.md#csasync-可选编排) · [Demo 适配器](https://github.com/gonglei007/GGFramework-Demo/blob/70c0c9a92bdc5985938bddecbef84650eb84819b/unity_project/Assets/FrameworkShowcase/Async/Package/CsAsyncDemo.cs) · [双端断言](https://github.com/gonglei007/GGFramework-Demo/blob/b2db7749e5cfdebf2f2dcd21a703b910ff81ff77/documents/showcase-verification.md#70c0c9a-远端验收) |
| GGClient ClientStartup | 宿主创建 `StartupFlow`，注入有序阶段并调用 `RunAsync`。取消时流程先使 Core 的旧代次失效，再通知阶段取消。`0.1.0-preview.2` 的阶段用 `TryOwn` 登记资源。流程结束时释放临时资源，过期阶段提交的资源立即释放。标记 `transferOnSuccess` 的资源仅由最新成功结果通过 `TryTakeHandoff` 领取一次。开始新尝试或流程释放时会回收未领取的交接。领取后由调用方处理场景加载失败时的释放，成功后由大厅接管。 | [Demo 标签验收](https://github.com/gonglei007/GGFramework-Demo/blob/d38ce8c3cd1fa3f887f197e94f80c72f0c86fae5/documents/showcase-verification.md#clientstartup-发布标签独立克隆验收)使用 `v0.1.0-preview.2`（`74628d0`），Editor 与 Windows Player 的启动与运行期各 196/196。历史记录中，空宿主 5 项包测试通过。Demo 接入提交 `ce49fa0` 在远端通过 11 个阶段，Editor 与 Windows x64 Player 各通过 7 条启动断言。 开发快照的独立克隆另通过 Editor 和 Windows x64 Mono Player 各 12 条启动断言。 [开发快照 API](https://github.com/gonglei007/GGFramework-GGClient/blob/7c3f47e9ca44938930c9030b869ed7c4409cc77c/ClientStartup/README.md) · [独立克隆验收](https://github.com/gonglei007/GGFramework-Demo/blob/f0976a2c0d220f5c6095c0fc60de59d6104e5840/documents/showcase-verification.md#clientstartup-资源交接独立克隆验收) · [preview.2 发布](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.2) · [preview.1 历史 API](https://github.com/gonglei007/GGFramework-GGClient/tree/v0.1.0-preview.1/ClientStartup) · [Demo 当前接线](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md) · [接入验收](https://github.com/gonglei007/GGFramework-Demo/actions/runs/48974536330) |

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

## 从启动到连续重玩

在 [Demo 启动套件](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#从登录到连续重玩)中筛选 `PASS: Journey`。先用一次完整报告复核下表，再用另一端的报告交叉验证。不同故障会重新进入大厅，换号和三局训练则在同一大厅连续执行。

| 交接点 | 一起看什么 | 不能接受的结果 |
|---|---|---|
| 资源与登录 | v2、登录后的受保护资料、主页卡片 | 大厅还持有上一轮的资料 |
| 换号 | A 的会话、房间与详情窗口，B 的第一条推送 | 旧房间仍在或新积分从旧值继续 |
| 训练场重玩 | Core 状态、GGUI 窗口、资源句柄和推送游标 | 重复末击多加分或退场后仍持有特效 |
| 热更失败 | 启动回退到 v1，另看冒烟中的表、Bundle 与 Lua | 只换了其中一组 |
| 模拟后台断开 | 重连后的有效订阅、补拉条数与最终积分 | 有两个订阅或重复补入积分 |

[知识库的实测记录](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/GGFramework完整业务流程与真机验证.md)区分桌面进程、Android 开发包与[真机两轮冷启动](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/android-regression.md)。真机复核需额外记录设备、安装包和两轮进程。应用内触发的暂停事件不覆盖系统切后台与低内存回收。

## 先让错误复现

想知道测试能不能抓住一次退化，在 Test Runner 的 EditMode 下运行 [FailureControlTests](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#先证明错误能被发现)。每项用同一个输入跑两种策略，错误侧要准确重现症状，修复侧还要保持正常功能。只看成功次数容易漏掉没有触发的故障。

| 交接点 | 保留什么对照 | 如何识别假通过 |
|---|---|---|
| 事件与退出 | 退出者最后一次调用、另一位监听者收到的总数 | 清空整条事件会误伤存活者 |
| 归还与再借 | 同一 GameObject 两次取出时的缩放 | 换了新实例就没有测到复用 |
| 资源与页面 | 旧结果到达后，是否写回、是否释放 | 跳过完成回调会同时掩盖两个问题 |
| 跨组发布 | 拒绝后读取两份版本，另验合法更新 | 永远停在旧组也能通过单一失败用例 |
| 刷新批次 | 提交次数、写入次数、逐格颜色 | 少画内容也会让工作量下降 |

这里使用编辑器隔离样例。验证真实组件协作要回到[启动和重玩](#从启动到连续重玩)及发布回退。对照[原始计时与两组服务端重试](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/失败案例与反向验证.md)，区分单次故障复现与生产结论。

## 弱网时恢复哪一层

[知识库的三进程实验](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/多人游戏弱网、预测与状态恢复.md)和 [Demo 的联机恢复](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#弱网与恢复对照)分别回答位置误差与业务进度的问题。排查时先画出各自的时间线。

| 观察 | 记录并核对 | 拒绝继续的条件 |
|---|---|---|
| 按下移动键有反馈，但随后跳回 | 本地预测首次呈现、快照号、连续确认号、同一输入时点的位置和待确认后缀 | 用最新预测直接与旧快照比较，或把缺口后的输入提前确认 |
| 远端角色停顿 | 快照到达时间、目标播放时刻两侧的样本、缓冲长度 | 插值偷看未来到达的数据，或只报流畅度不报额外等待 |
| 恢复连接但积分还落后 | 会话、订阅确认、服务端事件序号、本地已应用游标和保留窗口 | 同一条推送被应用两次，或旧账号的补拉写入新会话 |

移动实验的 UDP 代理在同一台机器上转发包。积分实验走 WebSocket 与本地 Pomelo 服务。移动输入可以重放，积分事件只能入账一次，支付请求还需要独立的业务幂等键和查单。任何一层的通过都不能替代其他层的验证。

## 领取超时后查什么

1. 先看帐号、会话代次、原业务键和发起次数。[Demo 启动回归](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#结算结果未知时)能检查模拟支付出现错误时是否自动重发，也能检查积分补拉后是否重复应用。
2. 再查权威回执。若收到的是旧帐号的回调，不能修改当前界面。若当前帐号的结算结果未知，保留原键待查。不要用客户端重试次数推断到账次数。
3. 由服务端按原键核对结算意图、回执、余额和榜单版本。[进程退出与缓存中断实验](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/服务端多进程与故障恢复实测.md)展示了提交前回滚和提交后丢失确认的区别。已入账但榜单滞后时只修复读榜。

第二步是接入建议。第三步是独立的 PostgreSQL 与 Redis 实验。GGFramework-Demo 没有接入这套服务，两端的结果不能合并为一次端到端验收。

## Windows Player 的工作量和释放

[四组实测](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/Unity客户端性能与渲染实测.md)使用独立的 D3D11 开发版 Player。普通启动不进入测量流程。[复现方法与检查脚本](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/player-performance.md)列出了固定设置。用同一提交生成的 `performance.json` 核对每轮结果。

| 改动 | 谁负责收尾 | 先排除什么误差 |
|---|---|---|
| 复用命中对象 | 测量场景拥有预建对象，卸载后检查实例 | 不漏掉池初始化成本和延迟销毁 |
| 局部更新 UI | 网格持有 128 个图标，按变化标脏 | 核对全部最终颜色，单独测真实界面的字体和遮挡 |
| 共享图标纹理 | 使用方随场景销毁，再由加载方卸载 | 分开计时资源就绪和逐帧查找 |
| 合并静态网格 | 释放相机渲染目标、合并 Mesh 和材质 | 先对比像素，再判断实际绘制调用和帧间隔 |

这些实验测量 Unity 原语和合成负载。它们不能证明 GGResource 缓存、GGUI 页面或 GGRendering 模块带来同等加速。接入项目时应换成实际资源、镜头和交互轨迹，在目标设备复测。

## 继续补证的运行边界

| 边界 | 所需证据 |
| --- | --- |
| 序列化与动态绑定 | 现有 Prefab 和 MonoScript GUID 兼容由 GGUI 候选记录覆盖。项目自定义 Prefab、反射注册、Lua 桥接和第三方内部监听器取决于实际宿主。补证时记录资产或注册点、运行时实际类型、目标方法和释放方式。 [GGUI Prefab 验收](../roadmap/ugui-rc1-verification.md) |
| 平台 SDK、支付和输入 | 记录宏、Unity InputModule、SDK 版本及设备，复验键鼠焦点归还，以及真机登录、登出、模拟或沙箱支付的成功、失败与取消。 |
| 事件与后台操作 | 为长生命周期宿主记录订阅与注销、任务取消、迟到回调、线程切换及所有者销毁的顺序，结合目标端日志确认。 |
| 产品启动 | 在真实宿主核对版本和资源阶段的取消、失败与回退，记录重试前的临时资源清理，以及当前尝试独占首屏或大厅切换的结果。 [ClientStartup 正式候选待验项](../roadmap/release-acceptance-checklist.md#后续包-ggclient-clientstartup) |
