# 模块依赖图与版本矩阵

[框架依赖与部署边界](framework-inventory.md)记录各框架仓库自身的包、Unity 宿主及程序集引用。[运行时路径和证据](runtime-paths.md)记录声明清单之外的动态接线。本文保留宿主与消费版本矩阵。

[交互式项目与模块关系图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html)的「Demo 包依赖」、[README 模块图](../README.md#了解架构)和本文的 [Demo 版本矩阵](#demo-独立包与兼容代码)使用同一个 [Demo 锁快照](demo-dependencies.json)。三处显示同一个锁文件提交，实线表示 GGFramework 包依赖，虚线表示 Demo 直接安装。在线图下方还保留带采集提交的源码证据，可查看跨模块引用、接口和调用链。

[同步工作流](../.github/workflows/sync-demo-dependencies.yml)在 Docs 主线更新、手动运行和定时任务中，从 Demo 公开 Git 历史读取同一份 main 快照。它核对锁文件最后一次变更的提交与当前文件内容，生成 README、版本矩阵、交互图和 JSON。只有内容变化才提交。定时任务每小时第 7、17、27、37、47、57 分钟计划运行，实际可能排队。没有变化也会核对 Pages，发现落后会重新发布。

[Demo 锁检查](https://github.com/gonglei007/GGFramework-Demo/blob/main/.github/workflows/notify-docs-demo-lock.yml)只在锁内容变化时检查拉取入口、比较摘要。检查成功仅说明完成比对，发布以 [Docs 作业](https://github.com/gonglei007/GGFramework-Docs/actions/workflows/sync-demo-dependencies.yml)和 [Pages 快照](https://gonglei007.github.io/GGFramework-Docs/architecture/demo-dependencies.json)为准。需要立即更新可在 Docs 手动运行，输入的 Demo 提交用于追踪请求，读取仍以 main 为准。

默认无需跨仓密钥。可选即时通知须在 Demo 配置仅限 Docs 且具有 Actions 写权限的专用 `DOCS_WORKFLOW_DISPATCH_TOKEN`，再将变量 `DOCS_IMMEDIATE_DISPATCH` 设为 `true`。凭据失效时该步骤会报错，定时拉取独立运行。可用 `compare_to` 指定锁不同的旧提交测试通知路径。

本地使用 Node 22、Git 和 curl（支持 `--retry-all-errors`），从 Docs 仓库根目录运行 `node tools/sync-demo-dependencies.mjs`，加 `--check` 可校验已提交文件。

## 1. 接线前现状（源码拷贝 / vendoring，历史快照）

实线 = 工程级依赖声明（几乎没有）；虚线 = 人工源码拷贝，无声明、无版本锁定、会漂移。下图为 **Phase 2 接线前**的历史状态，基础三类（`Singleton`/`CoroutineUtil`/`TaskSystem`）当时仍靠各仓副本；现已收敛到 Core（见 §2）。

```mermaid
graph TD
    GGResource -->|整包拷贝| GGUI
    GGResource -->|整包拷贝| Demo
    GGNetwork -->|拷贝 UIAdaptor/LogAdaptor| GGUser
    GGNetwork -.->|各自持有副本| Base[Singleton / CoroutineUtil / TaskSystem / GameDebugger / ZipUtil]
    GGResource -.->|各自持有副本| Base
    GGUI -.->|各自持有副本| Base
    GGUser -.->|各自持有副本| Base
    Demo -.->|扁平拷贝全部模块 138 文件| Base

    GGNetwork -->|UPM| ILRuntime[com.ourpalm.ilruntime]
```

要点：**接线前没有任何模块声明对另一个模块的依赖**；基础类所谓依赖全靠拷贝，因此修复/重构不会传播。

## 2. 当前依赖图（Phase 2 已完成：UPM git URL 单一源）

Phase 2 完成了当时五个工程对 Core 的 UPM Git 接线。GGRendering 的 Effects 预览包也声明了 Core 依赖，安装时由宿主显式提供对应的 Core Git 版本。

```mermaid
graph TD
    Core[GGFramework-Core<br/>Singleton / CoroutineUtil / TaskSystem]

    GGResource -->|UPM git URL| Core
    GGNetwork -->|UPM git URL| Core
    GGUI -->|UPM git URL| Core
    GGUser -->|UPM git URL| Core
    Demo -->|UPM git URL| Core
    Demo -->|固定 1d0365a| Effects[GGRendering Effects 0.1.0-preview.2]
    Demo -->|大厅预加载、缓存、双组、商店与特效| Groups[GGResource Groups 0.1.0-preview.5]
    Demo -->|固定 UPM Git 标签| Audio[GGAudio v0.1.0-preview.2]
    Audio --> UnityAudio[com.unity.modules.audio]
    Demo -->|固定 Git 标签| Storage[GGData Persistence 0.1.0-preview.2]
    Demo -->|配置商店| DataConfig[GGData Config 0.1.0-preview.1]
    DataConfig --> JsonNet[com.unity.nuget.newtonsoft-json 3.2.2]
    Secure[GGData SecureStorage 实验性] --> Storage
    Secure --> JNI[com.unity.modules.androidjni]
    Effects -->|Core 对象池| Core

    GGNetwork -->|UPM| ILRuntime[com.ourpalm.ilruntime]
```

Core 主包的引用示例。选用目标工程在下表声明的版本：

```json
"com.gonglei.ggframework.core": "https://github.com/gonglei007/GGFramework-Core.git#v0.1.1"
```

> **接线约束**：`Singleton`/`CoroutineUtil` 位于全局命名空间。消费方一旦引用 Core，又保留本地 `Assembly-CSharp` 同名副本，会触发**类型二义性编译错误**。因此"引用 Core"必须与"删除本地副本"**同批**完成。详见 [ADR-0002](../adr/0002-vendoring-转-upm-迁移路线.md)。

### HttpDNS 的包依赖与兼容入口

```mermaid
flowchart LR
    Demo["Demo · HTTP 网络回环体验"]
    Dns["HttpDNS UPM 0.1.0-preview.3"]
    Transport["Transport UPM 0.1.0-preview.6<br/>RawHttpClient / RangeTransport"]
    Legacy["完整 GGNetwork 工程<br/>HTTPDNSSystem 兼容入口"]
    Demo -->|"直接固定到 ed9f389"| Dns
    Demo -->|"直接固定到 87067bb"| Transport
    Dns -->|"声明 preview.6 · 发送解析请求"| Transport
    Hot["GGHotUpdate preview.7"] -->|"声明 preview.6 · 断点续传"| Transport
    Legacy -.->|"复用解析器源码"| Dns
```

实线表示包依赖，虚线表示完整工程的兼容入口复用同一份解析器源码。
Demo 回环页通过已发布的 HttpDNS 包体验首次解析、缓存命中、TTL 刷新和失败后保留原域名。 [GGNetwork 架构图](https://github.com/gonglei007/GGFramework-GGNetwork/blob/main/README.md#架构) · [Demo HttpDNS 实验](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md#httpdns-回环体验)

### Effects 的包依赖与命中特效

```mermaid
flowchart LR
    Hit["Demo · 渲染 / 特效"]
    Effects["GGRendering Effects UPM<br/>v0.1.0-preview.2"]
    Core["Core v0.4.0-preview.3<br/>Pool&lt;GameObject&gt;"]
    Groups["GGResource Groups UPM<br/>0.1.0-preview.5"]
    Prefab["Unity Resources<br/>命中粒子与 2D Prefab"]
    Hit -->|"固定清理修复 1d0365a"| Effects
    Hit -->|"groups-v0.1.0-preview.5 · 0265c13"| Groups
    Effects -->|"包依赖 · 池化实例"| Core
    Groups -->|"Demo 注入异步读取后端"| Prefab
```

Demo 适配器调用 `Resources.LoadAsync<GameObject>` 作为 Groups 的读取后端，并通过 `AcquireAsset` 持有 Prefab。Effects 接收适配器交付的 `EffectPrefabLease`，复用 Core 的 `Pool<GameObject>` 来管理播放、停止、归池和场景卸载清理。Effects 的框架包依赖为 Core，GGResource Groups 由 Demo 单独声明。 [Effects v0.1.0-preview.2 安装与 API](https://github.com/gonglei007/GGFramework-GGRendering/blob/v0.1.0-preview.2/Effects/README.md) · [Demo 命中特效](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/effects-showcase.md)

### GGClient 模块依赖与职责

先按产品需要选包。图中箭头从使用方指向直接依赖。下方的 [Demo 启动流程](#clientstartup-的依赖与启动流程)还包含宿主注册的资源、网络和调度适配器。

<p align="center">
  <a href="../images/ggclient/client-packages.png"><img src="../images/ggclient/client-packages.png" width="560" alt="ClientStartup 与 ClientRuntime 分别依赖 Core，ClientFlow 和 ClientRecovery 依赖 ClientRuntime，认证和内存监控按需接入"></a>
</p>

[高清 PNG](../images/ggclient/client-packages.png) · [SVG 源图](../images/ggclient/client-packages.svg) · [客户端全生命周期](architecture-diagram.md#ggclient-客户端全生命周期)

- **只做启动**　安装 Core 和 ClientStartup 即可。需要游戏服认证时，按[单机与联机接入](#单机与联机接入)挂载 GGUser Startup。
- **已有启动流程**　可直接安装 Core 和 ClientRuntime 管理模块与会话。需要切场回滚时加 ClientFlow，需要合并恢复请求和有限重试时加 ClientRecovery。两者可分别安装。
- **需要监控**　另接入 GGClient Memory 和 Core Memory，按[内存监控指南](memory.md)注册业务模块。

[安装配置](https://github.com/gonglei007/GGFramework-GGClient#快速开始) · [Demo 锁定版本](#demo-独立包与兼容代码) · [启动时序与大厅交接](technical-solution.md#启动时序与大厅交接)

### ClientStartup 的依赖与启动流程

```mermaid
flowchart LR
    Settings["Demo StartupSettings.json"] -->|"更新源、超时、重试、回退和大厅"| Host["Demo 默认首场景<br/>ClientStartup.unity"]
    Host -.->|"可选 · 串行初始化"| Async["CsAsync<br/>0.1.0-preview.1"]
    Host -->|"大厅预加载"| Batch["Demo · LimitedBatch"]
    Host -->|"提供启动阶段"| Startup["ClientStartup"]
    Startup -->|"代次令牌"| Core["Core"]
    Host -->|"下载清单与 Bundle"| Transport["GGNetwork Transport"]
    Host -->|"校验、选版与加载"| Resource["GGResource Version Store / Native Bundle Loader"]
    Startup -->|"当前成功结果可领取交接"| Host
    Host -->|"每次启动独立持有预加载副本"| Groups
    Host -->|"交接预加载结果与释放责任"| Lobby["Demo 体验大厅"]
    Lobby -->|"页面、商店与切场"| Batch
    Batch -.->|"可选调度"| Async
    Batch -->|"无包回退"| Coroutine["Unity 协程"]
    Batch -->|"按优先级申请"| Budget["Demo · BatchBudget<br/>全局 4 个名额"]
    Lobby -->|"SessionContext.Own 交接"| Runtime["ClientRuntime<br/>runtime-v0.1.3"]
    Runtime -->|"代次令牌"| Core
    Lobby -->|"管理持有期"| Scopes["Demo · 资源作用域"]
    Scopes -->|"借用与持有"| Groups["GGResource Groups preview.5"]
    Scopes -->|"全局与账号"| Runtime
    Scopes -->|"候选与当前场景"| Flow
    Scopes -->|"可见页切换"| Navigation["GGUI 页面栈"]
    Lobby -->|"切场提交与失败回滚"| Flow["ClientFlow<br/>flow-v0.1.0-preview.3"]
    Lobby -->|"资料重试与联机恢复分别协调"| Recovery["ClientRecovery<br/>recovery-v0.1.0-preview.3"]
    Flow --> Runtime
    Recovery --> Runtime
```

[Demo 的四类资源作用域](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/documents/client-startup-showcase.md#四类资源作用域)由宿主组合。GGResource Groups 提供资源句柄，GGClient 管理释放时机，GGUI 提供当前可见页。共享徽标只在最后一个持有者退出后销毁。资源作用域由 Demo 组合，Flow 无需依赖资源包。

ClientStartup 依赖 Core，负责编排阶段、报告进度、取消和隔离旧尝试。Demo 的启动场景读取 JSON 配置，通过适配器调用 GGNetwork 和 GGResource。每次尝试使用独立的临时版本目录。默认使用回环服务，正常启动读取 v2，启用回退时可在 v3 校验失败后读取本次已安装的 v1。[GGClient 启动流程](https://github.com/gonglei007/GGFramework-GGClient) · [ClientStartup 发布](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.2) · [Demo 配置说明](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#配置启动体验)

Demo 通过 [`v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.2) 安装 ClientStartup，锁定提交 [`74628d0`](https://github.com/gonglei007/GGFramework-GGClient/commit/74628d0aa0b03358f5da8c00f579762f3ce4746e)。调用方领取启动资源后把数据和释放责任交给大厅。保留 [preview.1 回退基线](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.1)。 [发布版 API](https://github.com/gonglei007/GGFramework-GGClient/blob/74628d0aa0b03358f5da8c00f579762f3ce4746e/ClientStartup/README.md) · [Demo 标签验收](https://github.com/gonglei007/GGFramework-Demo/blob/d38ce8c3cd1fa3f887f197e94f80c72f0c86fae5/documents/showcase-verification.md#clientstartup-发布标签独立克隆验收)

框架的 [ClientRuntime 0.1.0](https://github.com/gonglei007/GGFramework-GGClient/tree/c5062c0c3db747e3c236b3f1ca73eba2f70c8fcd/ClientRuntime) 已增加任务与播放作用域。上图展示 Demo 的预览版接线。

Demo 固定 [Runtime 0.1.3](https://github.com/gonglei007/GGFramework-GGClient/tree/runtime-v0.1.3)，Flow 和 Recovery 均为 preview.3，三个标签解析到 `284b9b1`。大厅通过 `SessionContext` 交接资源，切换场景时通过 `FlowStage.Context` 登记清理。旧场景退出期间换号会取消本次切换。[验收与回退](../roadmap/ownership-verification.md)

[GGClient 独立安装验收](../roadmap/package-status.md#ggclient-独立安装验收)覆盖六种组合和两条原地升级回退路径。对照 Demo 时请看 `All` 组合。两边的 Core、ClientStartup 和三个运行期包使用相同的标签与锁定提交。Demo 还内嵌 GGClient Memory `0.1.0`，它要求 Runtime `0.1.3`，回退前需同时核对 Memory 依赖。

2026-12-14，Demo `main` 提交 [`b3b91c9`](https://github.com/gonglei007/GGFramework-Demo/commit/b3b91c9ea3863b1fd7286ac7bb6f7012560945e4) 在 Unity `6000.7.0f1` 上完成标签切换后的远端回归，**11/11 阶段通过**，Editor 和 Windows x64 Mono Player 的启动与运行期断言各 **33/33**。[GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709) · [实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709/job/151409379436) · [Demo 验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/7313db09d2b115728aa680d85155b3d200ab0004/documents/showcase-verification.md#ggclient-运行期标签切换远端-unity-regression)

Demo [`b3b91c9` 标签切换验收](https://github.com/gonglei007/GGFramework-Demo/blob/b3b91c9ea3863b1fd7286ac7bb6f7012560945e4/documents/showcase-verification.md#ggclient-运行期标签切换验收)在独立克隆通过 **11/11** 阶段，Edit Mode **215/215**，音频 Play Mode **15/15**，Editor 和 Windows x64 Mono Player 的启动与运行期断言各 **33/33**。

Demo [`797f11c`](https://github.com/gonglei007/GGFramework-Demo/commit/797f11c991f63fe143a973470298fa2375922ba7) 提交前在独立克隆完成本地回归 **11/11**，两端启动与运行期各 **33/33**，覆盖模块回滚、场景失败恢复、503 恢复及换会话清理。[验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/797f11c991f63fe143a973470298fa2375922ba7/documents/showcase-verification.md#ggclient-运行期独立克隆验收)

2026-12-14，`797f11c` 在 `main` 的远端 Unity Regression **11/11 阶段通过**。Editor 和 Windows x64 Mono Player 的启动与运行期断言各 **33/33**，包含原有 25 项启动检查和新增 8 项运行期检查。[GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375) · [实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375/job/151349859489) · [Demo 验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/70129401183b77763ca95d87c97970f0cf294e4e/documents/showcase-verification.md#ggclient-运行期远端-unity-regression)

### 单机与联机接入

```mermaid
flowchart TD
    Entry["Play Showcase 或直接运行 Windows Player"] --> Scene["ClientStartup.unity"]
    Scene --> Check["检查本地资源 · 更新并加载数据"]
    Check -->|"离线"| Preload["大厅预加载<br/>CsAsync 或 Unity 协程"]
    Check -->|"联机"| Adapter["GGUser 可选启动适配<br/>创建并登录 GameServerSession"]
    Adapter --> Preload
    Preload -->|"必要项就绪，可选项可降级"| Init["初始化大厅数据"]
    Preload -->|"必要项失败或取消"| Clean["释放本次资源，忽略迟到结果"]
    Init -->|"当前尝试成功"| Take["宿主领取一次性交接"]
    Take -->|"数据和预加载资源，联机另交接会话"| Lobby["同一体验大厅<br/>接管交接资源"]
    Lobby -->|"仅联机时，前台或断线"| Resume["Demo 调用 ClientRecovery<br/>合并同一会话的恢复任务"]
    Resume --> Verify["GGUser 验证会话<br/>必要时刷新"]
    Verify -->|"继续"| Socket["GGNetwork WebSocket<br/>按需握手、恢复订阅"]
    Verify -->|"刷新被拒"| Login["停止恢复，提示登录"]
    Socket --> Replay["按序号补拉积分<br/>历史不足时获取快照"]
    Lobby -->|"成为活动场景"| Unload["卸载启动场景"]
    Modules["Modules 菜单或显式 Player 参数"] -.->|"独立体验"| Direct["功能大厅 / UGUI Sample"]
    Direct -.->|"UGUI 返回"| Scene
```

单机宿主只安装 Core 和 ClientStartup。联机宿主提供渠道票据、认证传输和会话工厂，适配包为每次尝试调用工厂并登记会话。Demo 使用 GGNetwork 认证传输。只有当前尝试成功后才能领取会话交接，大厅用该会话读取受保护资料并在卸载时释放。认证失败、后续初始化失败或取消都会释放本次会话，迟到的登录结果无法恢复旧会话或推进重试。[适配包接入](https://github.com/gonglei007/GGFramework-GGUser/blob/a6ace652db0fbdc1a70ddab696833a858312f079/Startup/README.md) · [Demo 启动体验](https://github.com/gonglei007/GGFramework-Demo/blob/ca561116681d09bef9e30c1779c9a6175a71148d/documents/client-startup-showcase.md)

Demo `3bd235c` 将同一启动场景设为默认入口。远端 Unity `6000.7.0f1` 回归 **11/11 阶段通过**，Editor 和 Windows x64 Mono Player 启动断言各 **25/25**。两端验证默认入口、离线跳过认证、联机会话交接和退出释放。独立功能大厅冒烟在 Editor **119/119**、Player **118/118**，Player 独立 UGUI **14/14**。[启动接线指南](technical-solution.md#客户端启动接线指南) · [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49128583320) · [Demo 验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/ca561116681d09bef9e30c1779c9a6175a71148d/documents/showcase-verification.md#远端-unity-regression)

此前 Demo `22abec2` 的远端回归通过 **11 个阶段**，两端启动断言各 **20/20**，可选适配包测试 **5/5**。独立单机宿主只安装 Core 和 ClientStartup，也通过了 Editor 和 Windows Player 的启动验证。[可选适配包验收](https://github.com/gonglei007/GGFramework-Demo/blob/d749f8f2318abdd67a739bab7c301369566cb028/documents/showcase-verification.md#gguser-可选启动适配验收)

[联机恢复面板](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/documents/client-startup-showcase.md#联机恢复)由 Demo 组合现有包。首次使用交接的会话和资料校验结果。前台与断线事件共用一个恢复任务，连接健康时只校验并同步，重建连接时等待订阅确认后再补拉。离线分支不自动创建会话、连接或订阅。锁文件与包依赖保持不变。

## 本批源码与验收更新

[本轮接口与包边界](runtime-paths.md#模块之间如何交接资源) · [本轮验收](../roadmap/module-boundaries-verification.md)

[运行时所有权与迟到回调](runtime-paths.md#谁能结束一次操作)覆盖 ClientRuntime、Auth、WebSocket、UGUI 的四条调用路径。[四项 P0 验收记录](../roadmap/p0-lifecycle-verification.md)列出独立标签、Demo 锁与复验结果。

| 模块 | 更新范围 |
| --- | --- |
| Core | 代次令牌判断结果是否仍有效，启动资源的登记和释放由 ClientStartup 管理。 [代次令牌指南](https://github.com/gonglei007/GGFramework-Core/blob/255b2c64a3d678739b6957f2fe43ab3dba87e7af/Documentation~/generation-token.md) |
| GGNetwork | 补充独立 HttpDNS 安装说明。完整工程 `3a52be4` 的 Unity `6000.7.0f1` 远端回归已通过。 [CI](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/48784967494) [独立 HttpDNS 接入](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e67aff6fbb8210e334d6668004c9bd4305db85ce/documents/quickstart.md) |
| GGResource | Demo 固定 [Groups preview.5](https://github.com/gonglei007/GGFramework-GGResource/tree/groups-v0.1.0-preview.5/GGResource/Packages/com.gonglei.ggframework.ggresource.groups)。用 `FindAsset` 借用对象，用 `AcquireAsset` 持有对象，保留旧接口混用回归。 [Groups 生命周期](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/README.md#借用持有与取消) |
| GGUI | 完整工程 Sample 增加 Windows x64 Player 实拍，覆盖页面滑动与淡入淡出、对话框淡入淡出与缩放。独立包实体键鼠仍待验。 [Sample 功能回归](https://github.com/gonglei007/GGFramework-GGUI/blob/782b841a7422fd8fac23e12b1945ca87104d4f84/docs/ui-layer-management.md#回归验证) |
| GGUser | 补充渠道 SDK 与游戏服认证的会话边界。两条会话各自维护状态，宿主负责把渠道票据传给游戏服认证。 [双会话边界](https://github.com/gonglei007/GGFramework-GGUser/blob/778e62c1dda4ee1ab009d56b2bae59183d1503bd/documents/game-server-session.md#渠道-sdk-与游戏服认证边界) |
| GGRendering | 补充 Effects 生命周期和 D3D11 Windows Player 实拍。Demo 保持 Effects `0.1.0-preview.2`，由宿主 JSON 定义效果参数。 [Effects 实拍与回归](https://github.com/gonglei007/GGFramework-GGRendering/blob/a52f17896dc6a0750c6c2d39d86d0100b2ce6b1c/docs/effects-regression.md#全屏效果实拍) |
| GGClient | 新增资源登记、取消回收和一次性交接。Demo 独立克隆通过 Editor 与 Windows Player 各 12 条启动断言。 [独立克隆验收](https://github.com/gonglei007/GGFramework-Demo/blob/f0976a2c0d220f5c6095c0fc60de59d6104e5840/documents/showcase-verification.md#clientstartup-资源交接独立克隆验收) [ClientStartup 接入](https://github.com/gonglei007/GGFramework-GGClient/blob/74628d0aa0b03358f5da8c00f579762f3ce4746e/ClientStartup/README.md) |

## 3. Unity 版本矩阵

| 仓库 | Unity 版本 | 默认分支 | Core 版本与声明 |
|---|---|---|---|
| GGFramework-Core | 回归宿主 6000.7.0f1；包声明 2021.3+ | main | 稳定版 `v0.3.0`。[版本选择](https://github.com/gonglei007/GGFramework-Core#快速开始) |
| GGFramework-GGResource | 6000.7.0f1 | main | `v0.4.0-preview.3` · [manifest](https://github.com/gonglei007/GGFramework-GGResource/blob/main/GGResource/Packages/manifest.json) |
| GGFramework-GGNetwork | 6000.7.0f1 | main | `v0.4.0-preview.3` · [manifest](https://github.com/gonglei007/GGFramework-GGNetwork/blob/main/GGNetwork/Packages/manifest.json) |
| GGFramework-GGUI | 6000.7.0f1 | main | `v0.4.0-preview.3`，UGUI 包不依赖 Core · [manifest](https://github.com/gonglei007/GGFramework-GGUI/blob/main/GGUI/Packages/manifest.json) |
| GGFramework-GGUser | 完整工程 6000.7.0f1，启动适配包声明 6000.7 | main | [宿主](https://github.com/gonglei007/GGFramework-GGUser/blob/main/GGUser/Packages/manifest.json)固定 Core 0.4.0-preview.3 和 Transport 0.1.0-preview.6。启动适配器依赖 Startup 和 Auth 的 preview.2。 |
| GGFramework-GGRendering | Effects 包声明 6000.3，空项目验证 6000.3.13f1 与 6000.7.0f1 | main | Effects 依赖 Core `0.4.0-preview.3` · [`v0.1.0-preview.2` 发布](https://github.com/gonglei007/GGFramework-GGRendering/releases/tag/v0.1.0-preview.2) · [`v0.1.0-preview.1` 发布](https://github.com/gonglei007/GGFramework-GGRendering/releases/tag/v0.1.0-preview.1) |
| GGFramework-GGAudio | 包声明 2021.3+，独立宿主验证 6000.7.0f1 | main | [`v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGAudio/releases/tag/v0.1.0-preview.2) 仅依赖 Unity Audio 模块，保留原包 ID 和程序集 |
| GGFramework-GGData | 三包声明 2021.3+，Windows 回归 6000.7.0f1 | main | [`config-v0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGData/releases/tag/config-v0.1.0-preview.1)、[`persistence-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGData/releases/tag/persistence-v0.1.0-preview.2)，SecureStorage 仅提供实验性源码 |
| GGFramework-GGClient | Runtime 从 6000.3.13f1 起，组合验证使用 6000.7.0f1 | main | [ClientStartup preview.2](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.2) 和 [ClientRuntime](https://github.com/gonglei007/GGFramework-GGClient/tree/runtime-v0.1.3) 依赖 Core `0.4.0-preview.3`，[ClientFlow](https://github.com/gonglei007/GGFramework-GGClient/tree/flow-v0.1.0-preview.3) 和 [ClientRecovery](https://github.com/gonglei007/GGFramework-GGClient/tree/recovery-v0.1.0-preview.3) 依赖 Runtime。Runtime 为 `0.1.3`，Flow 与 Recovery 为 `0.1.0-preview.3` · [ClientStartup preview.1](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.1) |
| GGFramework-Demo | 6000.7.0f1 | main | [查看 Demo 实际解析版本和锁定提交](#demo-独立包与兼容代码) |

消费方以各工程的 manifest 与锁文件为准。Phase 2 当时统一采用 `v0.1.1`，后续各工程独立升级。

### Demo 独立包与兼容代码

九个内存包随工程一起安装。锁文件中的 `file:<包 ID>` 只标明内嵌位置。下表从同一 Demo 提交的 `package.json` 读取版本，安装方式列链接各模块维护的 `Memory~/` 目录。同步时同时核对清单、依赖和[源码归属](source-copies.md)，任一内嵌目录发生变化都会更新快照来源。

Demo 的 [manifest](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/Packages/manifest.json) 声明直接依赖，[锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/Packages/packages-lock.json) 记录实际解析。各包的发布仓维护接口，Demo 维护场景、回环服务、适配脚本和体验步骤。

Git 包的解析版本取自锁定提交中的 `package.json`。版本链接指向该包清单，提交链接指向锁记录的 SHA。按版本标签安装的包会在“安装方式”列同时显示标签，便于区分版本号相同的开发提交和发布版本。注册表包的解析版本取自锁文件。

<!-- demo-dependencies:start -->
锁文件快照 [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/packages-lock.json)

| 包 | UPM 包 ID | 解析版本 | 锁定提交 | 安装方式 |
| --- | --- | --- | --- | --- |
| Core 主包 | `com.gonglei.ggframework.core` | [`0.4.0-preview.3`](https://github.com/gonglei007/GGFramework-Core/blob/7bb636fafc54521676da4e7ac08a7d98e4ad9876/package.json) | [`7bb636f`](https://github.com/gonglei007/GGFramework-Core/commit/7bb636fafc54521676da4e7ac08a7d98e4ad9876) | 直接安装 · `v0.4.0-preview.3` |
| GGAudio | `com.gonglei.ggframework.core.audio` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGAudio/blob/b9d35f696c182fa3a6f1f41c163b35527d47e766/package.json) | [`b9d35f6`](https://github.com/gonglei007/GGFramework-GGAudio/commit/b9d35f696c182fa3a6f1f41c163b35527d47e766) | 直接安装 · `v0.1.0-preview.2` |
| Core Memory | `com.gonglei.ggframework.core.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.core.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-Core/tree/fa737f09437c75e089fa604e226c14bdf3534ad1/Memory~) |
| GGData Persistence | `com.gonglei.ggframework.core.persistence` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGData/blob/612b956ad348851c8afccf3b1899fc3fa4f208ae/Persistence/package.json) | [`612b956`](https://github.com/gonglei007/GGFramework-GGData/commit/612b956ad348851c8afccf3b1899fc3fa4f208ae) | 直接安装 · `persistence-v0.1.0-preview.2` |
| GGAudio Memory | `com.gonglei.ggframework.ggaudio.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.ggaudio.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-GGAudio/tree/763333c85974802b1fe392b887f7169ba0e19021/Memory~) |
| GGClient ClientFlow | `com.gonglei.ggframework.ggclient.flow` | [`0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientFlow/package.json) | [`284b9b1`](https://github.com/gonglei007/GGFramework-GGClient/commit/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0) | 直接安装 · `flow-v0.1.0-preview.3` |
| GGClient Memory | `com.gonglei.ggframework.ggclient.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.ggclient.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-GGClient/tree/29c2718105908d32aba4f76bc44b628d36def17d/Memory~) |
| GGClient ClientRecovery | `com.gonglei.ggframework.ggclient.recovery` | [`0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRecovery/package.json) | [`284b9b1`](https://github.com/gonglei007/GGFramework-GGClient/commit/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0) | 直接安装 · `recovery-v0.1.0-preview.3` |
| GGClient ClientRuntime | `com.gonglei.ggframework.ggclient.runtime` | [`0.1.3`](https://github.com/gonglei007/GGFramework-GGClient/blob/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRuntime/package.json) | [`284b9b1`](https://github.com/gonglei007/GGFramework-GGClient/commit/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0) | 直接安装 · `runtime-v0.1.3` |
| GGClient ClientStartup | `com.gonglei.ggframework.ggclient.startup` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGClient/blob/74628d0aa0b03358f5da8c00f579762f3ce4746e/ClientStartup/package.json) | [`74628d0`](https://github.com/gonglei007/GGFramework-GGClient/commit/74628d0aa0b03358f5da8c00f579762f3ce4746e) | 直接安装 · `v0.1.0-preview.2` |
| GGData Config | `com.gonglei.ggframework.ggdata.config` | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/Config/package.json) | [`594e914`](https://github.com/gonglei007/GGFramework-GGData/commit/594e914e028749bb8a80cf11234a88ebeee1644b) | 直接安装 · `config-v0.1.0-preview.1` |
| GGData Memory | `com.gonglei.ggframework.ggdata.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.ggdata.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-GGData/tree/0a87d7cbbba2acb921d3d82e4897df59b046b032/Memory~) |
| GGHotUpdate | `com.gonglei.ggframework.gghotupdate` | [`0.1.0-preview.17`](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/HotUpdate/package.json) | [`fa1651b`](https://github.com/gonglei007/GGFramework-GGResource/commit/fa1651b449374cd8f36c03da59c9f806d5ba5884) | 直接安装 · `hotupdate-v0.1.0-preview.17` |
| GGHotUpdate.Editor | `com.gonglei.ggframework.gghotupdate.editor` | [`0.1.0-preview.17`](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/HotUpdate.Editor/package.json) | [`fa1651b`](https://github.com/gonglei007/GGFramework-GGResource/commit/fa1651b449374cd8f36c03da59c9f806d5ba5884) | 直接安装 · `hotupdate-editor-v0.1.0-preview.17` |
| GGHotUpdate.ToLua | `com.gonglei.ggframework.gghotupdate.tolua` | [`0.1.0-preview.17`](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/HotUpdate.ToLua/package.json) | [`fa1651b`](https://github.com/gonglei007/GGFramework-GGResource/commit/fa1651b449374cd8f36c03da59c9f806d5ba5884) | 直接安装 · `hotupdate-tolua-v0.1.0-preview.17` |
| GGLua | `com.gonglei.ggframework.gglua` | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/d97ea7c9b07ff9c4986b860cd9be0573340a65f5/Lua/package.json) | [`d97ea7c`](https://github.com/gonglei007/GGFramework-GGResource/commit/d97ea7c9b07ff9c4986b860cd9be0573340a65f5) | 直接安装 · `lua-v0.1.0-preview.1` |
| GGNetwork HttpDNS | `com.gonglei.ggframework.ggnetwork.httpdns` | [`0.1.0-preview.3`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d/HttpDNS/package.json) | [`ed9f389`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/ed9f389e242d3e37dd4d2ecb4e4f65d6dc7d622d) | 直接安装 · `httpdns-v0.1.0-preview.3` |
| GGNetwork Memory | `com.gonglei.ggframework.ggnetwork.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.ggnetwork.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-GGNetwork/tree/e4a2f70a7f7a065fd19ccfc19de23618304996a7/Memory~) |
| GGNetwork Outbox | `com.gonglei.ggframework.ggnetwork.outbox` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/bba683dbe648c658b215f637be02b1ff15f94732/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.outbox/package.json) | [`bba683d`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/bba683dbe648c658b215f637be02b1ff15f94732) | 直接安装 · `outbox-v0.1.0-preview.2` |
| GGNetwork Transport | `com.gonglei.ggframework.ggnetwork.transport` | [`0.1.0-preview.6`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/87067bb990c117f3ac656421df4d5353e82c03c8/Transport/package.json) | [`87067bb`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/87067bb990c117f3ac656421df4d5353e82c03c8) | 直接安装 · `transport-v0.1.0-preview.6` |
| GGNetwork WebSocket | `com.gonglei.ggframework.ggnetwork.websocket` | [`0.1.0-preview.4`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/550c58821557a5f892f97ee2fffd343712902a2f/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) | [`550c588`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/550c58821557a5f892f97ee2fffd343712902a2f) | 直接安装 · `websocket-v0.1.0-preview.4` |
| GGRendering Effects | `com.gonglei.ggframework.ggrendering.effects` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGRendering/blob/1d0365a98800b71782f2237b720e64a0d61dd93b/Effects/package.json) | [`1d0365a`](https://github.com/gonglei007/GGFramework-GGRendering/commit/1d0365a98800b71782f2237b720e64a0d61dd93b) | 直接安装 |
| GGRendering Memory | `com.gonglei.ggframework.ggrendering.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.ggrendering.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-GGRendering/tree/e7ce56639ffcefc2475e2651e9c94f67e28d6168/Memory~) |
| GGResource Groups | `com.gonglei.ggframework.ggresource.groups` | [`0.1.0-preview.5`](https://github.com/gonglei007/GGFramework-GGResource/blob/0265c13c0452558528062a124bb1bd9d6a4c137c/GGResource/Packages/com.gonglei.ggframework.ggresource.groups/package.json) | [`0265c13`](https://github.com/gonglei007/GGFramework-GGResource/commit/0265c13c0452558528062a124bb1bd9d6a4c137c) | 直接安装 · `groups-v0.1.0-preview.5` |
| GGResource Memory | `com.gonglei.ggframework.ggresource.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.ggresource.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-GGResource/tree/b00a9b23b1ec26d20f4329c55bef1096550cd746/Memory~) |
| GGResource Native AssetBundles | `com.gonglei.ggframework.ggresource.nativebundles` | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/666856737c5a4653ebd8dcea181aae4edcd69c79/GGResource/Packages/com.gonglei.ggframework.ggresource.nativebundles/package.json) | [`6668567`](https://github.com/gonglei007/GGFramework-GGResource/commit/666856737c5a4653ebd8dcea181aae4edcd69c79) | 直接安装 |
| GGResource Version Store | `com.gonglei.ggframework.ggresource.versioning` | [`0.1.0-preview.1`](https://github.com/gonglei007/GGFramework-GGResource/blob/fb82f48dd87934ad800cc98716f3bf1b920df46a/GGResource/Packages/com.gonglei.ggframework.ggresource.versioning/package.json) | [`fb82f48`](https://github.com/gonglei007/GGFramework-GGResource/commit/fb82f48dd87934ad800cc98716f3bf1b920df46a) | 直接安装 |
| GGUI Memory | `com.gonglei.ggframework.ggui.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.ggui.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-GGUI/tree/13ba62eed62f0a329d0710359bbde88a684f1c92/Memory~) |
| GGUI UGUI/TMP | `com.gonglei.ggframework.ggui.ugui` | [`0.1.0-preview.6`](https://github.com/gonglei007/GGFramework-GGUI/blob/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI/package.json) | [`12fa7c7`](https://github.com/gonglei007/GGFramework-GGUI/commit/12fa7c74c398ea730664c0c75cd1fbb10953b403) | 直接安装 · `ugui-v0.1.0-preview.6` |
| GGUser Auth | `com.gonglei.ggframework.gguser.auth` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/4df2197c328b332e8284fe81cc05e97a19dd44b5/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) | [`4df2197`](https://github.com/gonglei007/GGFramework-GGUser/commit/4df2197c328b332e8284fe81cc05e97a19dd44b5) | 直接安装 · `auth-v0.1.0-preview.2` |
| GGUser GGNetwork 认证适配 | `com.gonglei.ggframework.gguser.auth.ggnetwork` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.auth.ggnetwork/package.json) | [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) | 直接安装 · `auth-ggnetwork-v0.1.0-preview.2` |
| GGUser Channels | `com.gonglei.ggframework.gguser.channels` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.channels/package.json) | [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) | 直接安装 · `channels-v0.1.0-preview.2` |
| GGUser Memory | `com.gonglei.ggframework.gguser.memory` | [`0.1.0`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/com.gonglei.ggframework.gguser.memory/package.json) | [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/commit/4c83f259207086753b866bb2ab3844cde71e70f8) | Demo 内嵌 · [源码仓](https://github.com/gonglei007/GGFramework-GGUser/tree/df36c96eef27a19f9b65307e5454dc2328b295ac/Memory~) |
| GGUser Session | `com.gonglei.ggframework.gguser.session` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/GGUser/Packages/com.gonglei.ggframework.gguser.session/package.json) | [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) | 直接安装 · `session-v0.1.0-preview.2` |
| GGUser 可选启动适配 | `com.gonglei.ggframework.gguser.startup` | [`0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/a5af63f08d8e0991881077d2596774a21e53c51e/Startup/package.json) | [`a5af63f`](https://github.com/gonglei007/GGFramework-GGUser/commit/a5af63f08d8e0991881077d2596774a21e53c51e) | 直接安装 · `startup-v0.1.0-preview.2` |
<!-- demo-dependencies:end -->

### I6-01 星轨挑战

默认 ClientStartup 交接大厅后，选择 **晴空港 → [星轨挑战](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/star-flight.md)**。关卡规则、目标移动、命中计分与本地进度均由 Demo 组织，沿用现有锁文件。

| 时点 | 参与模块 | 可观察结果 |
| --- | --- | --- |
| 选关和出发 | GGData Config、GGClient Runtime、GGResource Groups | 校验 JSON，按胜利记录解锁。单局作用域持有目标图标副本，取消后迟到结果失效。 |
| 命中 | GGRendering Effects、GGAudio | 每次命中触发边缘闪光与短音。 |
| 结算 | GGUI UGUI、GGData Persistence | Home 页显示结算窗口，目标持有归零。通关按关卡 ID 合并最高分，失败可重试。 |

[2026-12-31 本地验收](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/showcase-verification.md#i6-01-星轨挑战)覆盖三个关卡和同进程重读。

### I6-02 星轨续玩

[星轨挑战](https://github.com/gonglei007/GGFramework-Demo/blob/a3ed6f8d14b58adec6860ce454d7d92d89d5fc18/documents/star-flight.md#断线续玩与换号)沿用原有包版本。断线时 Demo 暂停计时和输入。GGClient Recovery 协调 GGUser 验证会话、GGNetwork 恢复订阅和补拉遗漏积分。局内计分和网络积分相互独立。换号时释放旧局与旧会话，新账号单独加载本地成绩。

GGData Persistence 的离线档由独立进程写入，再由另一个进程读取。运行诊断是可选观察工具，定义 `GG_DEMO_NO_DIAGNOSTICS` 移除面板与故障注入后仍可闯关。[I6-02 双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/a3ed6f8d14b58adec6860ce454d7d92d89d5fc18/documents/showcase-verification.md#i6-02-星轨续玩)覆盖默认与裁剪组合。

### I5-02 开发版故障演练

[晴空港 F3 面板](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/runtime-diagnostics.md#开发版故障演练)把操作与只读快照分开。任务超时由 Demo 的批次调度器执行，缺失资源使用独立 GGResource Groups 实例。联机操作只针对本地服务，沿用 GGNetwork 的连接、GGUser 的单次刷新和 GGClient 的恢复策略。面板没有额外的积分订阅，关闭只取消本地演练和观察，不中止大厅恢复。

Windows 正式版保留下面的快照功能。[双构建检查](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/runtime-diagnostics.md#正式构建隔离)核对开发版和正式版程序集，[双端回归](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/showcase-verification.md#i5-02-故障注入)检查实际释放、重试和订阅计数。无新增包依赖。

### I5-01 运行诊断

[Demo 面板](https://github.com/gonglei007/GGFramework-Demo/blob/cfa1e5d69b392711d9bb7f333d195b098cdacbde/documents/runtime-diagnostics.md)从宿主已经持有的状态中读取数据。GGClient 提供启动步骤、运行期和切场状态。GGResource 的持有数配合大厅的作用域记录区分账号、页面、场景和候选。GGNetwork 回环请求与 GGClient 恢复策略分别记录手动和自动重试。GGUI 提供当前页、页面在栈状态及窗口归属。

快照只保存文本和数值状态，不向业务模块注册监听，也不获取句柄。[Editor 与 Windows Player 验收](https://github.com/gonglei007/GGFramework-Demo/blob/cfa1e5d69b392711d9bb7f333d195b098cdacbde/documents/showcase-verification.md#i5-01-运行诊断)。本轮沿用现有包和锁文件，GGDebug 仍是候选模块。

### I4-03 资源与商店同版

Demo 内置回环发布把 I2 商店 JSON 和奖励表放进 table 组。GGHotUpdate 校验文件后，Demo 用 GGData Config 校验商品与引用，并核对三个分组与商店版本。GGClient 只把活动发布集的配置交给大厅。候选中断后先离线恢复原版，成功提交后才读新版。外部 Bundle 与受保护渠道沿用原接口。[重启验收](https://github.com/gonglei007/GGFramework-Demo/blob/e4a82f72246e7787a24a2bf5e6051b647531b2f3/documents/showcase-verification.md#i4-03-资源与商店同版)

### I4-01 下载前计划

[Demo 1953d9b](https://github.com/gonglei007/GGFramework-Demo/blob/1953d9bc0dc58f18b8ec80686123ce23576f7bba/documents/hot-release.md#i4-01-下载前计划)使用 [GGResource ef1bf2f](https://github.com/gonglei007/GGFramework-GGResource/blob/ef1bf2fa6486f43bc60b7e5b224d6336a456438f/documents/hot-update.md#i4-01-下载前审核)，四个 `0.1.0-preview.13` 标签均已包含下载前审核。主工程直接安装 GGHotUpdate、Editor 和 ToLua，独立矩阵按同一提交取 HybridCLR。切回旧标签时也要回退 Demo 对 `ReviewPlan` 的调用。

GGResource 比对已验证的活动清单，按目标路径计算安装副本，按摘要去重下载。Demo 根据缺口决定是否允许清理。包在写锁下复核主记录、镜像和内存指针，只处理已审核的退役目录。确认或清理后重新读取实际余量，再通过 GGNetwork 传输。见[迭代验收](../roadmap/feature-iterations.md#i4-跨启动更新)。

### GGHotUpdate 运行时验收

#### preview.17 架构与依赖核验

[框架清单](framework-inventory.md)包含 GGHotUpdate 核心、Editor、ToLua 和 HybridCLR，四个包的 `0.1.0-preview.17` 标签均指向 [GGResource fa1651b](https://github.com/gonglei007/GGFramework-GGResource/commit/fa1651b449374cd8f36c03da59c9f806d5ba5884)。[Demo 4c83f25 的锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/packages-lock.json)只安装核心、Editor 和 ToLua。HybridCLR 由[独立运行时矩阵](https://github.com/gonglei007/GGFramework-Demo/tree/4c83f259207086753b866bb2ab3844cde71e70f8/tools/runtime-matrix)接入，因此上表只有三行热更新包。

| 核验项 | 结果 |
| --- | --- |
| [公开 API](https://github.com/gonglei007/GGFramework-Docs/actions/runs/53255197626) | [核心快照](api/GGFramework.GGHotUpdate.txt)新增 8 个成员。管理器新增授权修订、独立清理、首屏判坏和定向回退，活动版本新增启动 ID，事件新增渠道、平台和启动 ID。见[调用图](architecture-diagram.md#preview17-首屏确认与回退)。 |
| [架构图与版本矩阵](https://github.com/gonglei007/GGFramework-Docs/actions/runs/53255197680) | [Docs 827d2d1](https://github.com/gonglei007/GGFramework-Docs/commit/827d2d14d000cbf4f798c8fe165bee1967093cc6) 同步框架来源和 Demo 锁后，[README 回归](https://github.com/gonglei007/GGFramework-Docs/actions/runs/53255197631)与 Pages 部署通过。线上交互图及依赖 JSON 与该提交逐字节一致。 |

#### preview.16 远端验收

2027-01-02（北京时间），Unity 6000.7.0f1。[GGResource 核心标签回归](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/53115925926)通过 56 项 EditMode 和 3 项 PlayMode 测试。四个预发布标签均指向 [43d72c0](https://github.com/gonglei007/GGFramework-GGResource/commit/43d72c0835c65dbeb3cd292568a4806be871fd8c)。[Demo 主分支完整回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53151116560)在 [93817a5](https://github.com/gonglei007/GGFramework-Demo/commit/93817a51becf144ca5a1dd71d4a04a859d9e8c00) 上通过，启用了可选运行时矩阵。依赖快照仍标记最近修改包锁的提交 [692d3e7](https://github.com/gonglei007/GGFramework-Demo/blob/692d3e7afadf5a2625cd3ffbdc0ed576610b5412/unity_project/Packages/packages-lock.json)。

- 主工程通过 UPM Git 标签安装核心、Editor 和 ToLua。独立矩阵验证纯资源与 HybridCLR。四个包共 64 个文件与发布附件一致，校验了附件 SHA-256。三个 HybridCLR 上游源码仓库使用从官方仓库按锁定提交预取的本次运行专用缓存。
- 主工程 11 阶段、协程副本 6 阶段通过。EditMode 351 项、PlayMode 15 项。两种配置的编辑器和 Windows Player 分别通过 305、304 条冒烟断言，各含 134 条热更断言。每端启动断言分别为主工程 196 条、协程副本 190 条。
- Windows IL2CPP 纯资源 3 个、HybridCLR 14 个进程场景通过，覆盖暂停放量、续签中断和断网重启。Player 性能检查和 13 个专项探针通过。
- 三个 ARM64 IL2CPP APK 通过构建、签名和静态检查。主包核对 98 个样例、`libtolua.so` 和 `libggreward.so`。Android 真机与真实 CDN 未在本轮验证，详见[演练手册](../guides/hot-update/16-production.md)。

#### preview.15 远端验收

2027-01-01，Unity 6000.7.0f1。[GGResource 9e915b0](https://github.com/gonglei007/GGFramework-GGResource/commit/9e915b03188222815f44b55f19ad27d5815d9a71) 的四个预发布标签均指向同一提交。[核心标签回归](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/53071800814)通过 56 项 EditMode 和 3 项 PlayMode 测试。[Demo c620763](https://github.com/gonglei007/GGFramework-Demo/commit/c6207633b9edca5fea12516c69b44d1c285a78f3) 已推送到主分支。主分支当时有旧任务排队，[完整回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53072342928)通过临时 CI 分支验证同一提交，启用了运行时矩阵。

- Demo 的核心、Editor、ToLua 以及独立矩阵中的 HybridCLR 实际通过 UPM Git 标签安装。核对锁文件、发布附件 SHA-256 和 Unity 缓存中的文件内容，文本比较统一换行。共检查四包 64 个不同文件。
- 主工程 11 个阶段通过，EditMode 351 项、PlayMode 15 项。无 CsAsync 的协程副本 6 个阶段通过。两种配置均通过 Editor 302 条、Windows Player 301 条冒烟断言，各含 131 条热更断言，覆盖初检后失去回退基线、上一版本占用和解锁恢复。主工程每端 196 条启动断言，协程副本每端 190 条。
- Windows IL2CPP 纯资源 3 个进程场景、HybridCLR 11 个进程场景通过。Player 性能检查与 13 个专项探针通过。
- 三个 Android ARM64 IL2CPP APK 通过构建、签名和静态检查。主包核对 98 项样例以及 libtolua.so、libggreward.so。未运行 Android 真机，真实 CDN 仍需按[发布与回退手册](../guides/hot-update/15-production.md)演练。

| 模式 | APK 字节 | 本轮 APK SHA-256 |
| --- | ---: | --- |
| ToLua | 52427086 | `b42dbbbac91210aa2900ff81c01ede46e798be0c2cf4213cb711ad28b29c6f93` |
| 纯资源 | 22218538 | `7a8e5ff2c75ff772ac23fc8e3ef5dd0cffa523422dc4df40471fedd9cb6ee840` |
| HybridCLR | 23500378 | `f6297e3d59c7d6efb3b3fef8bec20c83044b9ef9e37bbf88440b4e377aafcd90` |

#### preview.14 远端验收

2026-12-31，Unity 6000.7.0f1。[Demo 主分支 cc2ed82](https://github.com/gonglei007/GGFramework-Demo/commit/cc2ed82ce6ad3071cd0fced1f6353e1cbe4aa0b5) 通过 [完整回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52973251507)的全部 24 个 Unity 步骤。[17 份报告](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52973251507/artifacts/18341027663)均对应这次提交。主工程直接引用 GGHotUpdate、Editor、ToLua，独立矩阵按核心标签选装 HybridCLR。四个 Git 标签均解析为 [GGResource ea7fbfd](https://github.com/gonglei007/GGFramework-GGResource/commit/ea7fbfd37178b99f74a4add6052db037654cebc6)，运行器中导入的四包文件与发行附件逐一核对一致。

[GGResource 标签回归](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52972659236/attempts/2)重跑通过，EditMode 56/56、PlayMode 3/3。[第一次尝试](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52972659236/attempts/1)在 EditMode 以退出码 2 结束，未超时，现有记录不足以确定失败用例。重跑保留同一提交和测试条件。

- 主工程 11 个阶段通过，EditMode 351/351、PlayMode 15/15。移除 CsAsync 后协程副本 6 个阶段通过。两个后端的 Editor 和 Player 冒烟分别通过 299、298 条，各含 128 条热更断言，覆盖确认窗口失联、稳定版占用与解除占用后的回退。启动断言分别为主工程每端 196 条、协程副本每端 190 条。
- Windows IL2CPP 纯资源 3 次、HybridCLR 11 次独立进程验证通过。主工程、协程副本和 Android 工程冷导入分别为 1171、258、310 秒，均首次完成。
- 三个 Android ARM64 IL2CPP APK 通过签名和静态检查。主包核对 98 项样例和两个原生插件。未运行 Android 真机，生产 CDN 仍需按[放量演练](../guides/hot-update/14-production.md)独立验收。

| 模式 | APK 字节 | 本轮 APK SHA-256 |
| --- | ---: | --- |
| ToLua | 52414694 | `f89bccff11e84e7dc2c093fa37443d056adff931753eea996d3fc1b6a627c7de` |
| 纯资源 | 22211974 | `1c953dd034c9fe5c749769117f8f0f7ad61b6e1e4a3fac888a07f65f9e0df541` |
| HybridCLR | 23491022 | `d43f79708051c881f60ea84fe741d7f31c23fb0e753d0cedb4aed9adc308b1fc` |

#### preview.13 远端验收

2026-12-31，Unity 6000.7.0f1。[GGResource 标签回归](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52895201331)通过 EditMode 56 项、PlayMode 3 项。[Demo 完整回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52917869347)的 24 个 Unity 作业步骤全部成功，见[17 份报告](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52917869347/artifacts/18319977486)及[运行时矩阵日志](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52917869347/job/163830992701)。

[发布提交 1953d9b](https://github.com/gonglei007/GGFramework-Demo/commit/1953d9bc0dc58f18b8ec80686123ce23576f7bba) 的四个 UPM 标签都解析到 [GGResource ef1bf2f](https://github.com/gonglei007/GGFramework-GGResource/commit/ef1bf2fa6486f43bc60b7e5b224d6336a456438f)。主工程使用核心、Editor 和 ToLua，独立工程另装 HybridCLR。首次主分支运行被后续提交替换。[原提交的两次尝试](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52899838514)分别在进入播放模式和冷导入时超时。通过的 [验证分支 c4c23d6](https://github.com/gonglei007/GGFramework-Demo/compare/1953d9b..c4c23d6)仅调整 CI 等待上限及说明。两次提交的 `unity_project` Git 树均为 `b84b4ecf11c9496f2568cbf9d826d0ce9caaede8`。此次 Windows 冷导入耗时 1783 秒，超过主分支当时的 25 分钟上限。播放模式看门狗、断言和依赖锁保持不变。

- 主工程 11 个阶段、移除 CsAsync 后 6 个阶段全部通过。主工程 EditMode 350 项、PlayMode 15 项。两种组合下 Editor 冒烟各 281 条，Player 各 280 条，每轮含 118 条热更断言，覆盖稳定版授权到期后续签和配置、Bundle、Lua 整体回滚。
- Windows IL2CPP 纯资源 3 次、HybridCLR 11 次独立启动通过，包含不可逆加载失败计数、隔离和新进程恢复。
- Android 仅验收 ARM64 IL2CPP APK 构建、签名和静态内容。主包核对 96 项样例及 ToLua 原生库。未执行真机测试。

| 模式 | 本轮 APK SHA-256 |
| --- | --- |
| ToLua | `5811d88c8ea958822922bd77fc936480b8102e56137e98bb74f3ca4950030c2c` |
| 纯资源 | `6598adcac822e98df0595e32ab78a1360d4f645af277ead5bd21c239dffe0a7c` |
| HybridCLR | `18a9bfdfd2162dfddda7feb848e3319638916dc86428b2e55fd33f9034f0fb13` |

#### preview.12 历史验收

2026-12-30，Unity 6000.7.0f1。[四个 preview.12 标签](../roadmap/package-status.md#ggresource)均指向 GGResource `26d6029`。当时的依赖表来自 Demo `cd13166` 的锁文件，[实际回归的 f6bb8c9](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52763531967) 使用相同锁文件。主工程安装 GGHotUpdate、Editor 和 ToLua。HybridCLR 只在独立工程安装，因此不出现在主工程锁表中。

| 验收范围 | 结果 |
| --- | --- |
| [GGResource 包级记录](https://github.com/gonglei007/GGFramework-GGResource/blob/229e9e8c1e78c8e7611f257242ac8b7daecb3af3/documents/hot-update.md#preview12-远端验收) | [9af2ff8](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52761985709) 和 [26d6029](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52762169901) 各通过 Edit Mode 56/56、Play Mode 3/3，另有发布工具 44 项和共享 CI 7 项。 |
| [Demo 双路径](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/documents/showcase-verification.md#f6bb8c9-远端验收) | 带 CsAsync 11/11 阶段，Editor 和 Windows Player 启动与运行期各 148/148。协程回退 6/6 阶段，两端各 142/142。两组冒烟均通过 Editor 272 项、Windows Player 271 项，每份含 109 条热更新断言。 |
| [Windows 运行时矩阵](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/tools/runtime-matrix/README.md#f6bb8c9-远端运行时矩阵) | ToLua 奖励 7 → 14 → 7。纯资源三进程金币 10 → 20 → 10。HybridCLR 六进程覆盖延迟激活、重启回滚和入口异常后离线恢复。 |
| [云海航线](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/documents/showcase-verification.md#f6bb8c9-云海航线启动) | CI 验证启动交接、失败清理及迟到会话隔离。同构建 D3D11 Player 另补验离线入港、航线顺序、模块往返和单次奖励。 |
| [Android ARM64](https://github.com/gonglei007/GGFramework-Demo/blob/996bb5b3ed2cfad4f30bd7c94b0dd1aa6e1a45a7/documents/showcase-verification.md#f6bb8c9-android-apk-检查) | 三种 APK 均通过构建、签名和包内容检查。主包 96 项资源通过，设备状态 `NotRun`。真机冷启动、热更新、切后台、切网和强杀恢复待验。 |

### CsAsync 可选编排

[CsAsync](https://github.com/gonglei007/CsAsync/blob/master/README.zh-CN.md#ggframework-demo) 是独立的 C# 库，Unity 包可单独安装。Demo 在宿主层直接引用它，Core、GGClient 和 GGUI 都不需要安装它。上方自动同步的表格仅收录 `com.gonglei.ggframework.*`，下面单列这个外部包在 [Demo 70c0c9a 锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/70c0c9a92bdc5985938bddecbef84650eb84819b/unity_project/Packages/packages-lock.json)中的版本。

| UPM 包 ID | 解析版本 | 发布标签 | 锁定提交 |
| --- | --- | --- | --- |
| `com.gonglei.csasync` | [0.1.0-preview.1](https://github.com/gonglei007/CsAsync/blob/ea1a65365a822fab68c40e3d864da93a4cb1dd8a/Packages/com.gonglei.csasync/package.json) | [unity-v0.1.0-preview.1](https://github.com/gonglei007/CsAsync/releases/tag/unity-v0.1.0-preview.1) | [ea1a653](https://github.com/gonglei007/CsAsync/commit/ea1a65365a822fab68c40e3d864da93a4cb1dd8a) |

**体验入口**　在 Demo 启动页选择 **Start offline + CsAsync · serial tasks**。GGClient 负责启动、取消与大厅交接。Demo 在初始化阶段用 `Waterfall` 依次借用预加载的 `Config`、校验初始金币、生成摘要。进入 **CsAsync 编排** 后点击 **暂留首批回调**，等到 **2/4** 再从主页切到背包。[体验与卸载步骤](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#csasync-异步编排) · [切页时如何取消](runtime-paths.md#谁调用谁拥有在哪里结束)

**远端验收**　[70c0c9a 的 GitHub Actions 第 2 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52277331504/attempts/2)使用 Unity 6000.7.0f1，桌面 **11/11 阶段通过**。Editor 和 Windows Player 启动与运行期各 **97/97**。两端第 8～13 项分别验证串行交接、并发上限、切页隔离、结果顺序、主线程单次更新和离开标签取消，[各 6/6](https://github.com/gonglei007/GGFramework-Demo/blob/b2db7749e5cfdebf2f2dcd21a703b910ff81ff77/documents/showcase-verification.md#70c0c9a-远端验收)。同一作业另行检查了 Android ARM64 IL2CPP 开发包的 96 项测试资源、原生库导出和签名，构建检查通过，真机未运行。

#### 异步任务监控

[Demo e34e735 的锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/e34e735d4865d585f87482974d6fd1e5d5986435/unity_project/Packages/packages-lock.json)固定 `com.gonglei.csasync` 到 `unity-v0.1.0-preview.1`。移除包后，[LimitedBatch](https://github.com/gonglei007/GGFramework-Demo/blob/e34e735d4865d585f87482974d6fd1e5d5986435/unity_project/Assets/FrameworkShowcase/LimitedBatch.cs) 为大厅预加载、商店和切场自动改用 Unity 协程。专用串行启动按钮和 **CsAsync 编排** 页面会隐藏，**异步任务监控** 仍可用。

[BatchBudget](https://github.com/gonglei007/GGFramework-Demo/blob/e34e735d4865d585f87482974d6fd1e5d5986435/unity_project/Assets/FrameworkShowcase/BatchBudget.cs) 在 Demo 宿主层统一管理 **4 个资源读取名额**。批次先按各自的 1、2、4 档上限派发任务，再申请全局名额。大厅预加载和切场为关键优先级，CsAsync 示例页面为普通，商店图标为后台。空位先给高优先级，同级按申请顺序分配，已开始的读取继续执行。HTTP 下载和热更新沿用各自的调度策略。

选择 **GGFramework → Demo → Play Showcase**，离线或联机进入大厅，打开 **[异步任务监控](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#异步任务监控)**。面板显示执行数、排队数、耗时、峰值和最近 24 批的历史。

| 操作 | 观察结果 |
|---|---|
| 点 **演练并发竞争**，等待图标、页面和切场三批出现 | 后台图标先占满 4 个名额。点 **放行一项**，关键切场先于普通页面获得空位。 |
| 在普通页面一行点 **取消本批**，再点 **全部放行** | 页面未启动，图标和切场分别完成 6 项和 2 项。离开监控页会取消演练。 |
| 点 **演练 3 秒超时**，保持暂留 | 历史记录显示超时。常规批次默认 60 秒，从提交开始计时，包含排队和暂留。 |

取消或超时会撤销排队项，迟到结果不能改写新批次。已发出的 Unity 读取完成后才归还名额。[名额与资源句柄的释放时点](runtime-paths.md#谁调用谁拥有在哪里结束)由调度器和业务作用域分别管理。

[e34e735 第 2 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52512691365/attempts/2)带包通过 11/11 个桌面阶段，无包通过 6/6。Editor 和 Windows Player 的启动与运行期带包各 136/136，协程各 130/130。四份报告的任务管理断言均为 15/15，每份通过 32 轮共 480 次模拟读取。[远端验收与压力测试](../roadmap/release-acceptance-checklist.md#demo-异步任务管理)

#### 大厅资源预加载

[Demo 20627fe 的锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/20627fe603f0b3ea4e7aaec9f2c41bd807a00e57/unity_project/Packages/packages-lock.json)沿用 `com.gonglei.csasync` 的 `unity-v0.1.0-preview.1`。普通离线启动在更新后预加载，联机启动先完成 GGUser 认证。独立模块入口跳过预加载。两者都由 Demo 调用可选的 CsAsync 适配器。移除包后，Unity 协程接管调度，GGClient 和 GGResource Groups 的交接与释放规则保持不变。

选择 **GGFramework → Demo → Play Showcase**，从 **Start offline · activate v2** 或 **Start online · sign in** 进入。启动前可选 **Fail home once** 观察必要项失败和重试，或选 **Skip shop once** 观察可选项缺失时仍能进入大厅，随后打开商店按需加载 V1。[操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#大厅资源预加载) · [资源归属](runtime-paths.md#谁调用谁拥有在哪里结束)

[20627fe 的 GitHub Actions 第 3 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52442267715/attempts/3)在 Unity 6000.7.0f1 上验证了两套依赖组合。每份启动报告中的 [12 项预加载断言](https://github.com/gonglei007/GGFramework-Demo/blob/fe0f5c6d4b35b73b38204223d6f10bdd31d2814f/documents/showcase-verification.md#20627fe-预加载断言)都恰好通过一次。

| Demo 调度方式 | 桌面阶段 | Editor 启动与运行期 | Windows Player 启动与运行期 |
|---|---|---|---|
| CsAsync 限流并行 | 11/11 | 109/109 | 109/109 |
| Unity 协程回退 | 6/6 | 103/103 | 103/103 |

完整依赖多出的 6 项只检查专用串行启动按钮和编排面板。两套组合都保留普通启动、预加载和商店图标批次。[完整报告与复跑记录](https://github.com/gonglei007/GGFramework-Demo/blob/fe0f5c6d4b35b73b38204223d6f10bdd31d2814f/documents/showcase-verification.md#20627fe-远端验收)

#### 场景切换与回滚

[Demo 4af05c3 的锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/4af05c33f7fc07c2c1237366a93ed3c8f72487b9/unity_project/Packages/packages-lock.json)仍固定 `com.gonglei.csasync` 到 `unity-v0.1.0-preview.1`。[共享调度层](https://github.com/gonglei007/GGFramework-Demo/blob/4af05c33f7fc07c2c1237366a93ed3c8f72487b9/unity_project/Assets/FrameworkShowcase/LimitedBatch.cs)为大厅、商店和切场安排并发读取。安装 CsAsync 后，Demo 通过 `RunLimitedAsync` 调用它，移除后自动走 Unity 协程。两条路径都支持并发 1、2、4，名额保留到结果交付。GGClient 和 GGResource Groups 都无需依赖 CsAsync。

从 **GGFramework → Demo → Play Showcase** 离线或联机进入大厅，打开 **客户端运行期**，先点 **进入训练场**。[完整体验步骤](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#场景资源预加载) · [资源归属与释放](runtime-paths.md#谁调用谁拥有在哪里结束)

| 操作 | ClientFlow 如何处理候选场景 |
|---|---|
| 点 **模拟切场失败** | 必要图标缺失，回滚并释放候选，训练场继续持有共享模板。 |
| 选并发 **2**，勾选 **暂留 2/5**，进入补给站，再点 **取消切换** | 2 项已交付，2 项占用名额，1 项排队。取消后停止排队并释放候选，迟到结果不能写入重试批次。 |
| 选并发 **4**，勾选 **缺少装饰**，重进补给站 | 可选星标缺失，补给站接管其余 4 项。提交后释放训练场独占的纹理副本，共享模板仍由补给站持有。 |

[4af05c3 第 3 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52465221726/attempts/3)带包通过 11/11 个桌面阶段，无包通过 6/6。Editor 和 Windows Player 的启动与运行期检查带包各 121/121，协程各 115/115，四份报告的[切场断言](https://github.com/gonglei007/GGFramework-Demo/blob/2d6d6a3b4024832648b5b905becff62a3ef80b3a/documents/showcase-verification.md#4af05c3-切场断言)均为 12/12。后续 [7225af4 的暂留时序修复](https://github.com/gonglei007/GGFramework-Demo/blob/7225af46ca15a2ebe6928c16a57e990c4aae046e/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.RoomLoad.cs#L85-L96)单独在本地验证，详见[复测轮次和结果](../roadmap/release-acceptance-checklist.md#demo-场景切换与回滚)。

#### 配置商店图标批次

从大厅打开 **配置 / 商店 → 8 件集市**，无需选择 CsAsync 专用启动模式。[Demo 41fa7ff 的锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/unity_project/Packages/packages-lock.json)沿用上表的 `unity-v0.1.0-preview.1`。Demo 在宿主层组合 GGData Config、GGResource Groups 和可选的 [CsAsync](https://github.com/gonglei007/CsAsync/blob/master/README.zh-CN.md#商店图标批次)。GGData 和 GGResource 均可独立于 CsAsync 使用。

| 安装状态 | 图标调度 | 验证范围 |
| --- | --- | --- |
| 安装 `com.gonglei.csasync` | `ParallelOptions.MaxConcurrency` 限流，`UnityFlow.InvokeAsync` 在主线程发起读取 | 远端 Unity Regression 和本地独立克隆 |
| 移除该包并等 UPM 刷新 | 商店自动切换到 Unity 协程，保留 1、2、4 三档上限、进度展示和取消释放 | [20627fe 远端双端回归](#大厅资源预加载) · [无包独立克隆的 Editor 与 Windows Player](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/documents/showcase-verification.md#商店图标批次验收) |

[GitHub Actions 第 2 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52310390281/attempts/2)在 Unity 6000.7.0f1 上通过桌面 **11/11** 阶段。Editor 冒烟 **269** 项，Windows Player **268** 项。两端商店各 **19/19**，其中第 30～37 项为新增的 8 项批次检查。Android ARM64 IL2CPP 开发包构建和签名检查通过，未运行真机。[逐项验收与首次超时记录](../roadmap/demo-shop-verification.md) · [操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/config-shop.md#图标批次)

### I1 资源生命周期验收

[Demo 4416f0b](https://github.com/gonglei007/GGFramework-Demo/blob/4416f0baf4b4e90646ffb2f69621fdee83a5c409/documents/showcase-verification.md#i1-06-资源生命周期验收) 在 Unity 6000.7.0f1 通过全部 7 项条件。[实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50647533782/job/156281596144)与独立克隆的测试名和断言一致。下表保留当时的资源管理验收快照（依赖锁 `48d57f3`）。当前 Demo 版本见上方自动生成的矩阵。

| 运行时职责 | Demo 实际解析 | 验收结果 |
| --- | --- | --- |
| GGResource Groups | [0.1.0-preview.2](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/groups-v0.1.0-preview.2) · `0050ea6` | 包内 16/16，另有 1 项旧宿主测试。[独立安装与原地升级回退](https://github.com/gonglei007/GGFramework-GGResource/releases/download/groups-v0.1.0-preview.2/groups-validation.json) |
| GGClient Runtime、Flow | 均为 0.1.0-preview.1 · `655730c` | [场景交接](https://github.com/gonglei007/GGFramework-Demo/blob/4416f0baf4b4e90646ffb2f69621fdee83a5c409/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.ClientRuntime.cs)失败或取消只清候选，成功后旧资源只销毁一次。换会话保留全局徽标。 |
| GGUI UGUI | 0.1.0-preview.4 · `e9fd344` | [同名页面重开](https://github.com/gonglei007/GGFramework-Demo/blob/4416f0baf4b4e90646ffb2f69621fdee83a5c409/unity_project/Assets/FrameworkShowcase/ShowcaseSmoke.cs)拒绝前一次加载结果，持有数回到进入前。 |

Demo 的包覆盖基础设施、配置商店、音频与存档、资源分组与热更回退、回环 HTTP、文件下载、HttpDNS 与 Pomelo 长连接、UGUI 导航、Token 刷新与模拟支付，以及[命中特效](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/effects-showcase.md)。

旧业务场景、部分旧热更 Prefab、Loxodon Simulation 与 ToLua 绑定继续使用兼容实现。旧 `HttpNetworkSystem`、`DownloadSystem` 和 `PackageSystem` 的资源下载已使用 Transport。旧 C# 与 ToLua 请求入口使用 Demo 自有请求句柄。完整 GGNetwork 工程中的 `HTTPDNSSystem` 与 Demo 中的独立包使用同一份解析器源码。具体体验与代码边界见 [Demo 体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md)。

### 宿主与兼容接口

GGNetwork 完整工程和 Demo 的旧网络文本解码共用 `GZipText`，Demo 继续维护全局 `ZipUtil` / `GameDebugger` 和 ZIP 归档适配。[工具归属](vendoring-drift.md#2-拷贝范围)

- HTTP Transport 处理原始请求与文件下载。宿主决定业务错误提示以及是否重试。完整 GGNetwork 工程中的旧 HTTP 入口只有收到显式确认才重发。Demo 游戏服认证及其回环接口直接声明 Newtonsoft.Json。旧 C# 数据接口、Lua 包装和旧 Pomelo 重载仍使用 SimpleJson。
- GGUI 负责导航与窗口生命周期。完整工程可通过 `UISystem.ConfigurePrefabSource` 接入宿主资源来源。宿主可以随 Prefab 交付释放句柄，窗口销毁时归还。原工程默认通过兼容适配器使用 Loxodon 资源副本。GGResource Groups 通过 `FindAsset` 提供借用查询，通过 `AcquireAsset` 提供持有句柄。
- Core 的预算缓存和请求队列提供权重、去重和并发机制。GGResource 负责资源组作用域、加载后端及 Unity 对象所有权。预算缓存的范围保护与资源组按消费者持有各有独立语义。
- GGAudio 由 Demo 直接安装。原 Core `Optional~/Audio` 已迁出。包 ID 中的 `core.audio` 和命名空间保留以兼容已有工程，包本身不依赖 Core 主包。[迁移指南](https://github.com/gonglei007/GGFramework-GGAudio#安装与迁移)
- GGData 提供 [Persistence](https://github.com/gonglei007/GGFramework-GGData#安装与迁移)。Demo 不安装实验性 SecureStorage，后者要求 Persistence 0.1.0-preview.2 和 Android JNI。保留原包 ID，均无需 Core 主包。
- [GGData Config](https://github.com/gonglei007/GGFramework-GGData/blob/594e914e028749bb8a80cf11234a88ebeee1644b/Config/README.md) 只依赖 Unity Newtonsoft JSON 3.2.2。Demo 的[商店](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/config-shop.md)使用 Core 代次令牌和 Groups 的保留句柄清理图标。单装 Config 无需资源适配器。
- GGUser 完整工程将原生初始化、登录和登出的完成结果交给实例化渠道会话，由兼容层映射到既有事件。原生支付的旧订单参数继续通过兼容入口。渠道身份与游戏服认证分别由渠道会话和 `GameServerSession` 管理。

上述源码接口随对应包版本发布。上表记录 Demo 的固定包版本；本地源码调整不会改变这些解析结果。

## 4. 测试与 CI 现状

| 仓库 | 回归范围 | 契约 |
|---|---|---|
| Core | 独立 UPM 宿主的 Edit Mode | [契约](https://github.com/gonglei007/GGFramework-Core/blob/main/ci/unity-regression.json) |
| GGNetwork | 默认后端及可选依赖的 Edit Mode | [契约](https://github.com/gonglei007/GGFramework-GGNetwork/blob/main/ci/unity-regression.json) |
| GGUser | 模拟渠道及用户流程的 Edit Mode、Play Mode | [契约](https://github.com/gonglei007/GGFramework-GGUser/blob/main/ci/unity-regression.json) |
| GGUI | 模块 Edit Mode | [契约](https://github.com/gonglei007/GGFramework-GGUI/blob/main/ci/unity-regression.json) |
| GGResource | Edit Mode 和资源释放 Play Mode | [契约](https://github.com/gonglei007/GGFramework-GGResource/blob/main/ci/unity-regression.json) |
| GGRendering | Effects 包 Edit Mode 和 Windows D3D11 Player 图形断言 | [契约](https://github.com/gonglei007/GGFramework-GGRendering/blob/main/ci/unity-regression.json) |
| GGAudio | 独立空宿主 Play Mode 15/15，Demo 验证音效复用和音乐暂停续播 | [契约](https://github.com/gonglei007/GGFramework-GGAudio/blob/main/ci/unity-regression.json) · [GitHub Actions](https://github.com/gonglei007/GGFramework-GGAudio/actions/runs/50596344044) · [Demo 验收](https://github.com/gonglei007/GGFramework-Demo/blob/d7df814badcafa1297f0e7b5679bde265845ff37/documents/showcase-verification.md#ggaudio-独立包回归) |
| GGData 存储基线 | 双包 Edit Mode 22/22、Windows Player 4/4，含保留备份和临时文件的中断恢复 | [契约](https://github.com/gonglei007/GGFramework-GGData/blob/612b956ad348851c8afccf3b1899fc3fa4f208ae/ci/unity-regression.json) · [GitHub Actions](https://github.com/gonglei007/GGFramework-GGData/actions/runs/50602025785) · [Demo 验收](https://github.com/gonglei007/GGFramework-Demo/blob/aaf2e45b09cf3832322e4a8f4f13c50d6a9b0fd3/documents/showcase-verification.md#ggdata-persistence-独立包回归) |
| I3-03 重连等待与补拉交接 | [7da04fa 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51244664774)、[c3eb8f4 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51249858397)与 [ab1a179 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51258942925)均通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 82/82，含重连等待各 10/10、补拉交接各 8/8。Android ARM64 IL2CPP 开发包构建和签名检查通过，真机切后台与切网待验。 | [7da04fa 断言](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#7da04fa-远端验收) · [7da04fa APK](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#7da04fa-android-apk-检查) · [c3eb8f4 断言与 APK](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-远端验收) · [ab1a179 断言与 APK](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-远端验收) · [真机待验条件](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/android-regression.md#i3-03-真机切后台与切网) |
| I3-03 重连等待 | Demo 沿用 GGClient、GGUser 和 GGNetwork 的既有依赖。独立克隆与 [53d2de2 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51204849183)均通过 11/11 阶段，Editor 与 Windows Player 启动与运行期各 74/74。新增的 10 项断言覆盖退出、登出和切换账号后的旧回调隔离。Android ARM64 IL2CPP 开发包构建与签名检查通过，真机切后台、切网待验。 | [面板操作](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/client-startup-showcase.md#重连等待时退出或换号) · [独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/showcase-verification.md#i3-03-重连等待与旧回调隔离) · [远端验收](https://github.com/gonglei007/GGFramework-Demo/blob/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa/documents/showcase-verification.md#53d2de2-远端验收) · [真机记录](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/android-regression.md#i3-03-真机切后台与切网) |
| 跨模块回归 | 每端核对 8 条补拉交接、10 条[故障恢复](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md#两次断线与并发刷新)与 14 条[发布检查](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md#热更新中的旧版本可用性)，共用启动和冒烟阶段。未验证手机切网、订单验单或跨组原子提交。 | [Demo 1f1ceba](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md) · [主线作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51209012676/job/158171391432) |
| I3-02 联机故障注入 | 独立克隆与 [2e358e6 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51102824866)均通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 64/64，含故障注入各 10/10。两次断线共用重试预算，订阅峰值为 1。[Android ARM64 IL2CPP 开发版 APK](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#android-apk-构建检查) 构建与签名检查通过，未运行真机测试。 | [操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/documents/client-startup-showcase.md#联机故障注入) · [重放规则](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/unity_project/Assets/FrameworkShowcase/Auth/ShowcaseRecoveryRequests.cs) · [双端逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#i3-02-联机故障注入) |
| I3-01 联机恢复 | 独立克隆与 [4729637 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51083158782)均通过 11/11 阶段。Editor 和 Windows Player 启动与运行期各 54/54，其中联机恢复各 12/12 | [实际接线](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/unity_project/Assets/FrameworkShowcase/WebSocket/FrameworkShowcase.OnlineRecovery.cs) · [本地回归](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/documents/showcase-verification.md#i3-01-联机恢复) · [双端逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/31760b04bfd52ba7d05302396c042c6f93fb1766/documents/showcase-verification.md#i3-01-联机恢复) |
| I1-06 资源生命周期 | [I1-04 远端](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50616415738)、[I1-05 远端](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50644853583)、[4416f0b 远端](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50647533782) 各通过 11/11 阶段。Editor 与 Windows Player 的启动与运行期均从 33 项增至 41 项，补测后为 42 项。 | [逐项验收](https://github.com/gonglei007/GGFramework-Demo/blob/4416f0baf4b4e90646ffb2f69621fdee83a5c409/documents/showcase-verification.md#i1-06-资源生命周期验收) |
| I1-05 资源作用域 | 页面释放、候选回滚、取消与同名重试、账号隔离、共享徽标保留及异常退出 | [双端独立克隆验收](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/documents/showcase-verification.md#i1-05-四类资源作用域) |
| Groups preview.2 | [四处资源迁移](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/resource-groups-showcase.md)，两端各 9 项新增断言，兼容旧监听和按名计数 | [I1-04 独立克隆验收](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/showcase-verification.md#i1-04-groups-preview2) |
| GGData Config | 单装 18/18，三包 Edit Mode 40/40、Windows Player 5/5。Demo 两端验证正常更新、三种拒绝和旧图标回调隔离 | [Config 回归](https://github.com/gonglei007/GGFramework-GGData/actions/runs/50606229717) · [Demo 验收](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/showcase-verification.md#ggdata-config-配置商店) |
| GGClient 运行期标签 | Demo `b3b91c9` 通过 11/11 阶段，Editor 与 Windows Player 启动和运行期各 33/33 | [回归契约](https://github.com/gonglei007/GGFramework-Demo/blob/b3b91c9ea3863b1fd7286ac7bb6f7012560945e4/ci/unity-regression.json) · [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709) |
| GGClient 运行期 | Demo `797f11c` 的 Editor 与 Windows Player 启动和运行期各 33/33，覆盖回滚、切场、503 重试和账号清理 | [回归契约](https://github.com/gonglei007/GGFramework-Demo/blob/797f11c991f63fe143a973470298fa2375922ba7/ci/unity-regression.json) · [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375) |
| GGClient 启动初版 | Unity 6000.7.0f1 空宿主的 5 项包级 Edit Mode，覆盖顺序、失败、重试、取消与释放。Demo 的 `editor-startup` 和 `player-startup` 各 7 项断言 | [包级测试](https://github.com/gonglei007/GGFramework-GGClient/blob/5f4b79be08f7f03ee8257a73ca8c97f7c2a173fa/ClientStartup/Tests/Editor/StartupFlowTests.cs) · [Demo 契约](https://github.com/gonglei007/GGFramework-Demo/blob/ce49fa0e273b03e7fd9c75960d5beba02859bc2c/ci/unity-regression.json) · [已通过的运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/48974536330) |
| Demo | 固定包测试、Bundle、Editor 与 Windows Player 冒烟和生命周期 | [契约](https://github.com/gonglei007/GGFramework-Demo/blob/main/ci/unity-regression.json) · [验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-verification.md) |

GitHub 托管 runner 先检查契约。实际 Unity 作业由[一次性 Windows runner](https://github.com/gonglei007/GGFramework-Demo/blob/main/tools/ci/README.md#ci-触发与-runner-启动)执行，默认在 SSD 上创建独立工作目录并复用 UPM 缓存。各模块固定的执行器版本及报告核对方法见 [CI 策略](technical-solution.md#83-ci-策略phase-4)。

> Core 包内 `Tests/` 属 UPM 包测试，消费工程须在 `manifest.json` 的 `testables` 中声明本包才会编译/运行。
