# GGFramework

<a id="ggframework-架构文档伞形仓库"></a>

[![GGFramework · Unity 模块化游戏框架](images/ggframework-cover.webp)](#快速开始)

**面向 Unity 的模块化游戏客户端开发框架**

按项目需要组合客户端流程、资源管理、网络通信、UI、用户系统与渲染特效。可以先运行集成 Demo，再为自己的游戏选择独立 UPM 包。

[![Unity 6000.7.0f1](https://img.shields.io/badge/Unity-6000.7.0f1-222222?logo=unity)](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/ProjectSettings/ProjectVersion.txt) [![Core stable v0.3.0](https://img.shields.io/badge/Core_stable-v0.3.0-2563eb)](https://github.com/gonglei007/GGFramework-Core/tree/v0.3.0) [![Branch main](https://img.shields.io/badge/Branch-main-64748b)](https://github.com/gonglei007/GGFramework-Docs/tree/main)

## 项目导航

**本页**　[快速开始](#快速开始) · [模块仓库索引](#模块仓库索引) · [模块关系](#模块关系) · [文档导航](#文档导航) · [迭代计划与路线图](#迭代计划与路线图) · [项目完成度](#项目完成度)

**仓库**　[Demo 体验](https://github.com/gonglei007/GGFramework-Demo) · **架构文档** · [Core](https://github.com/gonglei007/GGFramework-Core) · [GGResource](https://github.com/gonglei007/GGFramework-GGResource) · [GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork) · [GGUI](https://github.com/gonglei007/GGFramework-GGUI) · [GGUser](https://github.com/gonglei007/GGFramework-GGUser) · [GGRendering](https://github.com/gonglei007/GGFramework-GGRendering) · [GGClient](https://github.com/gonglei007/GGFramework-GGClient)

## 快速开始

准备好 Git 和 **Unity 6000.7.0f1**。只需克隆 [Demo](https://github.com/gonglei007/GGFramework-Demo#快速开始)，无需检出其他模块仓库。

```bash
git clone https://github.com/gonglei007/GGFramework-Demo.git
```

1. 在 Unity Hub 中打开 `GGFramework-Demo/unity_project`，等待 Unity Package Manager（UPM）安装锁定的依赖。
2. 选择 **GGFramework → Demo → Play Showcase**。首次运行会生成示例 AssetBundle。
3. 选择离线或联机进入大厅，从侧栏打开功能页，按右侧指引操作，在“操作记录”中查看回调结果。

[Demo 操作指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md) · [验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-verification.md)

**接入已有项目**　从[模块仓库索引](#模块仓库索引)选择独立包或完整工程，先对照[版本矩阵](architecture/dependency-graph.md#3-unity-版本矩阵)核对 Core 版本和模块依赖，再按各仓库的说明安装。

## 模块仓库索引

| 仓库 | 职责与集成方式 | 开发者入口 |
| --- | --- | --- |
| Core | 共享基础设施，独立 UPM 包 | [选择版本与快速开始](https://github.com/gonglei007/GGFramework-Core#快速开始) |
| GGResource | 资源分组、AssetBundle 加载和版本库独立 UPM 包，另有 Loxodon 完整工程 | [选择资源接入方式](https://github.com/gonglei007/GGFramework-GGResource#快速开始) |
| GGNetwork | HTTP、WebSocket、HttpDNS、下载，提供独立 UPM 包和完整工程入口 | [接入方式](https://github.com/gonglei007/GGFramework-GGNetwork/blob/main/documents/quickstart.md) · [HttpDNS 依赖关系](architecture/dependency-graph.md#httpdns-的包依赖与兼容入口) |
| GGUI | UGUI 分层、页面栈与窗口独立 UPM 包，另有 NGUI 完整工程 | [选择 UI 接入方式](https://github.com/gonglei007/GGFramework-GGUI#快速开始) |
| GGUser | 提供渠道 SDK、游戏服会话和 GGNetwork 认证适配。联机宿主可挂载独立启动适配包，把已登录会话交给大厅 | [可选启动适配包](https://github.com/gonglei007/GGFramework-GGUser/blob/a6ace652db0fbdc1a70ddab696833a858312f079/Startup/README.md) · [游戏服会话](https://github.com/gonglei007/GGFramework-GGUser/blob/main/documents/game-server-session.md) |
| GGRendering | 场景特效的独立 UPM 预览包，管理异步获取后的播放、实例复用和场景清理 | [Effects v0.1.0-preview.2](https://github.com/gonglei007/GGFramework-GGRendering/releases/tag/v0.1.0-preview.2) · [上一版 v0.1.0-preview.1](https://github.com/gonglei007/GGFramework-GGRendering/releases/tag/v0.1.0-preview.1) · [Demo 命中特效](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/effects-showcase.md) |
| GGClient | ClientStartup 编排启动并交接资源。ClientRuntime 管理模块与会话，可选 ClientFlow 和 ClientRecovery 处理切场与恢复 | [启动依赖图](architecture/dependency-graph.md#clientstartup-的依赖与启动流程) · [启动预览版](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.2) · [运行期接入](https://github.com/gonglei007/GGFramework-GGClient/blob/runtime-v0.1.0-preview.1/Validation/README.md) · [Demo 启动体验](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md) |
| Demo | 独立 UPM 包集成、旧场景兼容与体验入口 | [体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md) |
| Docs | 跨模块架构与 ADR | [技术方案](architecture/technical-solution.md) |

## 模块关系

[整体架构图](#了解架构) · [模块如何协作](#模块如何协作) · [Demo 接入示例](#demo-接入示例) · [版本矩阵](#版本矩阵) · [兼容性与历史演进](#现状速览)

### 了解架构

框架图以各仓库的包清单和 Unity 工程声明为依据，标出可独立接入的包与完整工程。**实线**表示框架包声明的依赖，**虚线**表示框架自带 Unity 工程声明的框架包。节点版本来自图中对应的源码包。外部依赖、程序集引用与运行时路径可从图下继续查看。

<!-- framework-architecture:start -->
```mermaid
---
config:
  flowchart:
    diagramPadding: 8
---
flowchart TB
    subgraph Repo0["GGFramework-Core"]
        F0["core.audio<br/>0.1.0-preview.2<br/>AudioChannels"]:::packageNode
        F1["core.persistence<br/>0.1.0-preview.1<br/>CompareExchangeTextFile"]:::packageNode
        F2["core<br/>0.4.0-preview.3<br/>GenerationScope"]:::packageNode
    end
    subgraph Repo1["GGFramework-GGResource"]
        F3["ggresource.groups<br/>0.1.0-preview.1<br/>AcquireAsset"]:::packageNode
        F4["ggresource.nativebundles<br/>0.1.0-preview.1<br/>NativeBundleLoader"]:::packageNode
        F5["ggresource.versioning<br/>0.1.0-preview.1<br/>BundleVersionStore"]:::packageNode
        F19["GGResource 完整工程"]:::hostNode
    end
    subgraph Repo2["GGFramework-GGNetwork"]
        F6["ggnetwork.websocket<br/>0.1.0-preview.1<br/>WebSocketPomeloClient"]:::packageNode
        F7["ggnetwork.transport<br/>0.1.0-preview.5<br/>RawHttpClient"]:::packageNode
        F8["ggnetwork.httpdns<br/>0.1.0-preview.2<br/>HttpDnsResolver"]:::packageNode
        F20["GGNetwork 完整工程"]:::hostNode
    end
    subgraph Repo3["GGFramework-GGUI"]
        F9["ggui.ugui<br/>0.1.0-preview.4<br/>UIHost"]:::packageNode
        F21["GGUI 完整工程"]:::hostNode
    end
    subgraph Repo4["GGFramework-GGUser"]
        F10["gguser.auth.ggnetwork<br/>0.1.0-preview.1<br/>GGNetworkGameServerTransport"]:::packageNode
        F11["gguser.auth<br/>0.1.0-preview.1<br/>GameServerSession"]:::packageNode
        F12["gguser.channels<br/>0.1.0-preview.1<br/>ChannelSdkSession"]:::packageNode
        F13["gguser.startup<br/>0.1.0-preview.1<br/>GameServerStartup"]:::packageNode
        F22["GGUser 完整工程"]:::hostNode
    end
    subgraph Repo5["GGFramework-GGRendering"]
        F14["ggrendering.effects<br/>0.1.0-preview.2<br/>EffectPlayer"]:::packageNode
        F23["GGRendering 回归宿主"]:::hostNode
    end
    subgraph Repo6["GGFramework-GGClient"]
        F15["ggclient.flow<br/>0.1.0-preview.1<br/>ClientFlow"]:::packageNode
        F16["ggclient.recovery<br/>0.1.0-preview.1<br/>ClientRecovery"]:::packageNode
        F17["ggclient.runtime<br/>0.1.0-preview.1<br/>GameClient"]:::packageNode
        F18["ggclient.startup<br/>0.1.0-preview.2<br/>StartupFlow"]:::packageNode
    end
    F8 --> F7
    F10 --> F11
    F10 --> F7
    F12 --> F2
    F13 --> F18
    F13 --> F11
    F14 --> F2
    F15 --> F17
    F16 --> F17
    F17 --> F2
    F18 --> F2
    F19 -.-> F2
    F20 -.-> F2
    F21 -.-> F2
    F22 -.-> F2
    F22 -.-> F7
    F23 -.-> F2
    F23 -.-> F14
    classDef packageNode fill:#e5f5f0,stroke:#28746c,color:#172f38
    classDef hostNode fill:#194a76,stroke:#102f4c,color:#fff
    style Repo0 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo1 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo2 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo3 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo4 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo5 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo6 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    linkStyle default stroke:#647c93,stroke-width:1.35px
```
<!-- framework-architecture:end -->

[在线框架依赖图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html#framework-graph-title) · [包与程序集清单](architecture/framework-inventory.md) · [运行时路径与证据](architecture/runtime-paths.md)

### 模块如何协作

- **启动与会话**　离线启动只需 Core 和 GGClient 的 ClientStartup。联机时可挂载 GGUser 启动适配包，登录成功后把会话交给大厅。GGUser 的网络适配器通过 GGNetwork Transport 发送请求。[客户端启动接线指南](architecture/technical-solution.md#客户端启动接线指南)
- **资源与特效**　Demo 通过 GGResource Groups 异步获取命中特效的 Prefab 租约，交给 GGRendering Effects 播放和复用，退出场景时清理。[Effects 依赖关系](architecture/dependency-graph.md#effects-的包依赖与命中特效)

### Demo 接入示例

<details>
<summary>查看 Demo 实际安装的包</summary>

下图按来源仓库分组。**深蓝色**是 Demo 宿主，**浅青色**是框架包。**实线**指向包依赖并标出声明版本，**虚线**指向 Demo 直接安装的包。节点显示实际解析版本、Git 锁定提交和关键接口。Unity 内置包和第三方依赖可在锁文件中查看。

<!-- demo-dependencies:start -->
锁文件快照 [`b3b91c9`](https://github.com/gonglei007/GGFramework-Demo/blob/b3b91c9ea3863b1fd7286ac7bb6f7012560945e4/unity_project/Packages/packages-lock.json)

```mermaid
---
config:
  flowchart:
    nodeSpacing: 18
    rankSpacing: 24
    diagramPadding: 8
    padding: 8
---
flowchart TB
    Demo["GGFramework-Demo<br/>Unity 宿主"]:::demoHost
    subgraph Repo0["GGFramework-Core"]
        P0["主包<br/>0.4.0-preview.3 · 7bb636f<br/>GenerationScope<br/>Pool"]:::frameworkPackage
        P1["Audio<br/>0.1.0-preview.2 · 10dcb4e<br/>AudioChannels"]:::frameworkPackage
        P2["Persistence<br/>0.1.0-preview.1 · 10dcb4e<br/>CompareExchangeTextFile"]:::frameworkPackage
    end
    subgraph Repo1["GGFramework-GGClient"]
        P3["ClientFlow<br/>0.1.0-preview.1 · 655730c<br/>ClientFlow"]:::frameworkPackage
        P4["ClientRecovery<br/>0.1.0-preview.1 · 655730c<br/>ClientRecovery<br/>RetryPolicy"]:::frameworkPackage
        P5["ClientRuntime<br/>0.1.0-preview.1 · 655730c<br/>GameClient<br/>ClientScope"]:::frameworkPackage
        P6["ClientStartup<br/>0.1.0-preview.2 · 7c3f47e<br/>StartupFlow"]:::frameworkPackage
    end
    subgraph Repo2["GGFramework-GGNetwork"]
        P7["HttpDNS<br/>0.1.0-preview.2 · 35d90b2<br/>HttpDnsResolver"]:::frameworkPackage
        P8["Transport<br/>0.1.0-preview.5 · c988306<br/>RawHttpClient<br/>FileDownloadClient"]:::frameworkPackage
        P9["WebSocket<br/>0.1.0-preview.1 · faaf563<br/>WebSocketPomeloClient"]:::frameworkPackage
    end
    subgraph Repo3["GGFramework-GGRendering"]
        P10["Effects<br/>0.1.0-preview.2 · 1d0365a<br/>EffectPrefabLease"]:::frameworkPackage
    end
    subgraph Repo4["GGFramework-GGResource"]
        P11["Groups<br/>0.1.0-preview.1 · 747d8a0<br/>ResourceGroups.Listen"]:::frameworkPackage
        P12["Native AssetBundles<br/>0.1.0-preview.1 · 6668567<br/>NativeBundleLoader"]:::frameworkPackage
        P13["Version Store<br/>0.1.0-preview.1 · fb82f48<br/>BundleVersionStore"]:::frameworkPackage
    end
    subgraph Repo5["GGFramework-GGUI"]
        P14["UGUI/TMP<br/>0.1.0-preview.4 · e9fd344<br/>UIHost<br/>UISystem"]:::frameworkPackage
    end
    subgraph Repo6["GGFramework-GGUser"]
        P15["Auth<br/>0.1.0-preview.1 · 26f93c5<br/>GameServerSession<br/>IGameServerTransport"]:::frameworkPackage
        P16["GGNetwork 认证适配<br/>0.1.0-preview.1 · 26f93c5<br/>GGNetworkGameServerTransport"]:::frameworkPackage
        P17["Channels<br/>0.1.0-preview.1 · f30d0c8<br/>ChannelSdkSession"]:::frameworkPackage
        P18["可选启动适配<br/>0.1.0-preview.1 · a6ace65<br/>GameServerStartup"]:::frameworkPackage
    end

    Demo -.-> P0
    Demo -.-> P1
    Demo -.-> P2
    Demo -.-> P3
    P3 -->|"0.1.0-preview.1"| P5
    Demo -.-> P4
    P4 -->|"0.1.0-preview.1"| P5
    Demo -.-> P5
    P5 -->|"0.4.0-preview.3"| P0
    Demo -.-> P6
    P6 -->|"0.4.0-preview.3"| P0
    Demo -.-> P7
    P7 -->|"0.1.0-preview.5"| P8
    Demo -.-> P8
    Demo -.-> P9
    Demo -.-> P10
    P10 -->|"0.4.0-preview.3"| P0
    Demo -.-> P11
    Demo -.-> P12
    Demo -.-> P13
    Demo -.-> P14
    Demo -.-> P15
    Demo -.-> P16
    P16 -->|"0.1.0-preview.3"| P8
    P16 -->|"0.1.0-preview.1"| P15
    Demo -.-> P17
    P17 -->|"0.2.0"| P0
    Demo -.-> P18
    P18 -->|"0.1.0-preview.2"| P6
    P18 -->|"0.1.0-preview.1"| P15

    classDef demoHost fill:#194a76,stroke:#102f4c,stroke-width:2px,color:#fff
    classDef frameworkPackage fill:#e5f5f0,stroke:#28746c,color:#172f38
    style Repo0 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo1 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo2 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo3 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo4 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo5 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo6 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    linkStyle default stroke:#647c93,stroke-width:1.35px
```
<!-- demo-dependencies:end -->

[打开完整交互式架构图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html) · [分层架构总览](architecture/architecture-diagram.md) · [整体技术方案](architecture/technical-solution.md)

Demo 默认从 ClientStartup 选择离线或联机。联机大厅接管 GGUser 会话，功能大厅和 UGUI 保留独立入口。[客户端启动接线指南](architecture/technical-solution.md#客户端启动接线指南) · [默认入口验收（25/25）](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49128583320) · [标签切换验收（33/33）](https://github.com/gonglei007/GGFramework-Demo/blob/7313db09d2b115728aa680d85155b3d200ab0004/documents/showcase-verification.md#ggclient-运行期标签切换远端-unity-regression) · [`797f11c` 验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/70129401183b77763ca95d87c97970f0cf294e4e/documents/showcase-verification.md#ggclient-运行期远端-unity-regression) · [`797f11c` 回归（33/33）](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375)

</details>

### 版本矩阵

[版本矩阵](architecture/dependency-graph.md#3-unity-版本矩阵)集中记录默认分支、Unity 版本和各工程实际 Core 锁定。[Demo 实际包版本和锁定提交](architecture/dependency-graph.md#demo-独立包与兼容代码)随依赖锁同步更新。

<a id="现状速览"></a>

<details>
<summary>兼容性与历史演进</summary>

- Demo 大厅通过 UPM 使用 Core 与各模块的独立包。旧 `ggsource` 场景、ToLua 绑定和旧热更 Prefab 仍保留兼容代码。旧 HTTP 和文件下载已共用 Transport，GGUI 完整工程仍保留资源实现副本。[依赖图与兼容边界](architecture/dependency-graph.md#demo-独立包与兼容代码)
- GGNetwork 与 GGUI 已移除 `Dependency/Utils`。Core 提供 GZip 文本，Demo 保留旧 Prefab 和 ToLua 兼容入口。[工具归属与兼容边界](architecture/vendoring-drift.md#2-拷贝范围)
- Demo 通过固定标签或提交接入独立包，并在锁文件中记录实际解析版本。旧场景兼容源码及带第三方耦合的适配器按 [ADR-0003](adr/0003-phase3-改为副本对齐.md) 维护。
- 迁移前的文件漂移和统一锁定 `v0.1.1` 的背景见[历史依赖图](architecture/dependency-graph.md#1-接线前现状源码拷贝--vendoring历史快照)与[阶段记录](architecture/technical-solution.md#6-迁移路线phase-04)。

</details>

## 文档导航

### 开发指南

- [Demo 开发者体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md)涵盖资源分组与预算、HTTP、WebSocket、HttpDNS、UI 导航、代次令牌、SDK、游戏服认证、Lua、音频和存档。
- [客户端启动体验](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md)展示启动资源交接、初始化失败清理、更新回退和旧回调隔离。
- 各模块的 API、安装步骤与独立示例见[模块仓库索引](#模块仓库索引)。

### 架构设计

| 想了解什么 | 推荐文档 |
| --- | --- |
| 模块分层、职责和接入方式 | [整体架构概览](architecture/overview.md) · [分层架构图](architecture/architecture-diagram.md) |
| 包依赖、版本选择和运行时调用链 | [交互式项目与模块关系图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html) · [模块依赖图与版本矩阵](architecture/dependency-graph.md) |
| 工程规范、迁移步骤和测试策略 | [整体技术方案](architecture/technical-solution.md) · [源码拷贝集成与副本漂移](architecture/vendoring-drift.md) |

### 架构决策记录（ADR）

跨模块决策统一记录在 [ADR 索引与模板](adr/README.md)中。

- [ADR-0001 Core 抽为独立仓库](adr/0001-core-独立仓库.md)
- [ADR-0002 从源码副本迁移到 UPM](adr/0002-vendoring-转-upm-迁移路线.md)
- [ADR-0003 Phase 3 调整为副本对齐](adr/0003-phase3-改为副本对齐.md)

## 迭代计划与路线图

从[当前任务与里程碑](roadmap/project-milestone-backlog.md)查看进度和下一项工作。各轮的责任仓库、任务清单与验收标准由[功能迭代计划](roadmap/feature-iterations.md)统一维护。

| 迭代 | 开发目标 | 预期体验 |
| --- | --- | --- |
| [I1](roadmap/feature-iterations.md#i1-资源生命周期) | 资源生命周期自动管理 | 关闭页面、切场或切换账号时释放各自的资源，共享资源继续可用。 |
| [I2](roadmap/feature-iterations.md#i2-配置驱动) | 游戏配置驱动 | 修改配置即可更新商店，配置出错时保留上一版。 |
| [I3](roadmap/feature-iterations.md#i3-联机恢复) | 联机恢复 | 回到前台时恢复会话与长连接，避免重复订阅。 |
| [I4](roadmap/feature-iterations.md#i4-跨启动更新) | 跨启动资源更新 | 中断后重开可续传，校验失败可回退。 |
| [I5](roadmap/feature-iterations.md#i5-运行时诊断) | 运行时调试 | 在开发构建中查看资源持有、网络重试与页面栈，模拟故障。 |
| [I6](roadmap/feature-iterations.md#i6-完整游戏样例) | 完整 2D 游戏样例 | 从启动进入关卡，完成结算并在重开后读取进度。 |

- **正式版发布**　[发布路线图](roadmap/stable-release-roadmap.md)与[验收清单](roadmap/release-acceptance-checklist.md)记录首批三个包的放行条件和后续包的验收进度。[GGClient ClientStartup 验收](roadmap/release-acceptance-checklist.md#后续包-ggclient-clientstartup)
- **历史提案**　[贴纸游戏 Unity 移植驱动的能力扩展计划](roadmap/sticker-game-unity-porting.md)记录《贴纸小日子》移植时的需求。后续交付的代次令牌、Audio 和 Persistence 见 [Core README](https://github.com/gonglei007/GGFramework-Core#快速开始)。

## 项目完成度

核对日期 **2026-12-11**，GGClient 的启动与运行期证据于 **2026-12-14** 更新。功能完成度衡量功能交付与验证，正式发布准备度衡量本轮发布单元的放行进度。分数按已完成里程碑计算。

| 项目 | 功能完成度 | 正式发布准备度 | 当前阶段 | 已交付与验证 | 剩余工作 |
| --- | --- | --- | --- | --- | --- |
| **Core** | **100%** `██████████` | **60%** `██████░░░░` | 现有稳定版 `v0.3.0`。`1.0.0` 待放行 | 共享运行时、代次令牌、预算缓存、请求准入和 GZip 已交付。首批候选完成双 Unity 版本独立宿主、升级回退及 Windows Player 验证。 [Core 候选验收](roadmap/core-rc2-verification.md) | 确认首发 API、支持范围和分发授权，回读最终构件。Audio、Persistence 独立验收。 |
| **GGResource** | **80%** `████████░░` | **20%** `██░░░░░░░░` | 三个独立包已进入预览 | Groups、Native AssetBundles、Version Store 均有 `0.1.0-preview.1`。Demo 已验证分组隔离、依赖加载、资源释放，以及热更校验失败后的版本回退。 [分组体验](https://github.com/gonglei007/GGFramework-Demo/blob/367e7544cbf82e1d897a0951f32b72a821f81ab6/documents/resource-groups-showcase.md) · [组合回归](roadmap/first-wave-1.0.0-distribution-verification.md) | 分别补三个包的独立候选安装、升级回退和支持矩阵，记录 `main` 新增资源获取句柄的验收。 |
| **GGNetwork** | **80%** `████████░░` | **60%** `██████░░░░` | Transport `1.0.0` 待放行。HttpDNS、WebSocket 已进入预览 | Transport 已验证 HTTPS、取消、流式下载与文件保全，并进入首批组合回归。HttpDNS 和 WebSocket 可在 Demo 使用回环服务体验。 [Transport 验收](roadmap/transport-rc1-verification.md) · [网络模块说明](https://github.com/gonglei007/GGFramework-GGNetwork/blob/193ac951935fa242d5607bdf839bb070591cda60/README.md) | 关闭 Transport 授权及正式分发验收项。HttpDNS、WebSocket 分别补独立候选证据。BestHTTP 和 EagleEye 仍需对应插件及真实服务验证。 |
| **GGUI** | **80%** `████████░░` | **60%** `██████░░░░` | UGUI/TMP `1.0.0` 待放行。完整工程单独验收 | 独立包通过 Prefab 升级回退、多宿主隔离和图形 Player 回归。完整工程 Flight Control 示例另有 Windows Player 画面。 [UGUI/TMP 验收](roadmap/ugui-rc1-verification.md) · [完整工程示例](https://github.com/gonglei007/GGFramework-GGUI/blob/4e6812b01cdd83713e6245999117d326ebe8f1a5/README.md) | 实体键鼠待验。确认授权及正式支持范围。完整工程的 NGUI、资源接入和新增 UI 示例按各自范围验收。 |
| **GGUser** | **60%** `██████░░░░` | **20%** `██░░░░░░░░` | 会话与渠道包已进入预览 | 游戏服认证、GGNetwork 适配和渠道 SDK 生命周期已接入 Demo，覆盖回环认证、刷新、登出及模拟支付。 [会话与测试说明](https://github.com/gonglei007/GGFramework-GGUser/blob/1c9bab33014f5710e9afed24b3803157a7b6814c/documents/game-server-session.md) | 补真实渠道真机和支付沙箱验收，推进聚合平台适配器及生产网关。 |
| **GGClient** | **80%** `████████░░` | **20%** `██░░░░░░░░` | ClientStartup 公开 `0.1.0-preview.2`，Runtime、Flow、Recovery 已分别发布 `0.1.0-preview.1` 标签 | Demo 独立克隆已验证成功交接、大厅卸载释放、初始化失败清理、更新回退及迟到结果隔离。Demo [`b3b91c9` 标签切换回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709) 通过 11/11 阶段，Editor 与 Windows Player 的启动与运行期各 33/33。 [预览验收与正式版缺口](roadmap/release-acceptance-checklist.md#后续包-ggclient-clientstartup) | 验证真实产品宿主接线，补同一正式候选的升级回退和放行证据。 |
| **Demo** | **100%** `██████████` | **60%** `██████░░░░` | 集成体验可用。首批组合已实测 | 单独克隆即可运行，覆盖新 UPM 集成和旧场景兼容。UGUI 焦点测试修正已合入 `main`。隔离检出使用三份 `1.0.0` 待分发包通过完整九阶段。 [体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/367e7544cbf82e1d897a0951f32b72a821f81ab6/documents/showcase-guide.md) · [组合报告](roadmap/first-wave-1.0.0-distribution-verification.md) | 待正式分发物可用后更新依赖锁，并用实际分发组合复跑。 |
| **Docs** | **100%** `██████████` | **60%** `██████░░░░` | 文档入口已落地，持续维护 | 已纳入架构图、依赖版本矩阵、ADR、发布路线图及验收证据。 [依赖图与版本矩阵](architecture/dependency-graph.md) · [验收清单](roadmap/release-acceptance-checklist.md) | 随正式标签同步版本矩阵、依赖图及放行证据。 |

首批 Core、Transport 和 UGUI/TMP 的三份 `1.0.0` 待分发归档已通过组合回归。正式发布仍待维护人确认公开分发授权、随包许可证和支持范围。 [首批分发验收](roadmap/first-wave-1.0.0-distribution-verification.md) · [正式版路线图](roadmap/stable-release-roadmap.md) · [按优先级查看剩余任务和验收条件](roadmap/project-milestone-backlog.md)

<details>
<summary>里程碑与计算依据</summary>

两项各按 5 个等权里程碑计算。**完成度 = 已完成里程碑数 ÷ 5 × 100%**。有本页链接可追溯的交付或验收记录才计入。每格表示 10 个百分点。

### 功能里程碑

功能按下表列明的范围计分。正式授权、签署和发布入口在发布准备度中计分。

| 项目 | 已完成 | 待完成 |
| --- | --- | --- |
| Core（5/5） | 共享事件、状态机和对象池、协程、任务和主线程派发、代次令牌、预算缓存和请求准入、GZip 文本兼容 | 所列范围已交付 |
| GGResource（4/5） | 资源分组与共享释放、原生 Bundle 加载和依赖预载、版本激活、校验失败后的回退 | 新增资源获取句柄的接入验收 |
| GGNetwork（4/5） | 原始 HTTP 与 HTTPS 响应快照、流式下载、取消和文件保全、HttpDNS 回环解析与回退、WebSocket 回环通信与恢复 | BestHTTP 与真实 EagleEye 服务接入验收 |
| GGUI（4/5） | UGUI/TMP 控件、Canvas 分层与页面栈、窗口租约与多宿主隔离、模态焦点自动回归和旧 UGUI Prefab 兼容 | 完整工程的 NGUI 与资源接入联合验收 |
| GGUser（3/5） | 游戏服认证和令牌刷新、GGNetwork 认证适配、模拟渠道登录、支付与登出 | 原生渠道真机与支付沙箱、聚合平台生产网关及渠道适配 |
| GGClient（4/5） | 有序执行与进度、失败报告与从头重试、取消及迟到结果隔离、Demo 回退及 Editor／Player 启动集成 | 真实产品宿主的启动阶段、清理及场景交接验收 |
| Demo（5/5） | 独立克隆并启动体验大厅、安装并消费独立 UPM 包、旧场景、Prefab 与 ToLua 兼容、热更回退及异常路径示例、Windows Player 和退出生命周期回归 | 所列范围已交付 |
| Docs（5/5） | 架构说明及交互图、依赖版本矩阵、ADR 索引与决策记录、发布路线图和验收清单、逐包与组合证据入口 | 所列范围已交付 |

### 正式发布里程碑

发布准备度按下表的发布单元计分。已有稳定标签仅计入对应版本。预览包接入 Demo 可作为功能证据，独立候选验收须另有记录。

1. **R1 范围和基线**。记录发布单元、版本基线和接入入口。
2. **R2 候选验证**。记录对应发布单元的安装、迁移及回退验证。Demo 使用组合升级回退证据，Docs 使用入口与历史记录的可追溯性证据。
3. **R3 构件与自动回归**。核验待分发构件、SHA-256、实际依赖锁及规定的自动回归。Docs 以归档组合报告、哈希和锁文件作为本项证据。
4. **R4 人工放行**。完成授权、API 和支持范围签署，关闭适用的人工验收。Demo 同步获批基线，Docs 对齐正式口径。
5. **R5 正式发布回读**。从公开入口回读正式构件并记录放行。Demo 和 Docs 同步公开入口及依赖快照。

| 项目 | 本轮发布单元 | 已计入 | 剩余要点 |
| --- | --- | --- | --- |
| Core | Core 主包 1.0.0 | R1、R2、R3（3/5） | 分发授权、首发签署与正式标签回读。 |
| GGResource | Groups、Native AssetBundles、Version Store | R1（1/5） | 三个包分别补独立候选安装、升级回退和 1.0.0 构件证据。 |
| GGNetwork | 首批 Transport 1.0.0 | R1、R2、R3（3/5） | Transport 待授权、签署与正式分发回读。HttpDNS 和 WebSocket 各只满足 R1（1/5，20%）。 |
| GGUI | 首批 UGUI/TMP 1.0.0 | R1、R2、R3（3/5） | 实体键鼠、分发授权和支持范围签署待确认，随后回读正式构件。 |
| GGUser | 认证、GGNetwork 适配和渠道生命周期包 | R1（1/5） | 补独立候选与真机证据，形成并验证正式构件。 |
| GGClient | ClientStartup 独立包 | R1（1/5） | 已有预览基线。补正式候选在独立宿主的安装、迁移回退、Player、构件和签署证据。 |
| Demo | 首批三包集成基线 | R1、R2、R3（3/5） | 锁定获批的正式分发物后复跑、签署并同步公开入口。 |
| Docs | 首批 1.0.0 文档快照 | R1、R2、R3（3/5） | 同步获批的 API 和支持口径，再用正式标签、锁文件与放行记录更新公开入口。 |

更新时同时调整里程碑、计数和进度条。保留对应的版本与验收链接，便于回溯。

</details>
