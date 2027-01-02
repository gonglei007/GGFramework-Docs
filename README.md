# GGFramework

<a id="ggframework-架构文档伞形仓库"></a>

**Unity 模块化游戏客户端框架**

按需接入独立 UPM 包，或在集成 Demo 中观察资源释放、网络重试和切场恢复。

[客户端内存与显存预算](architecture/memory.md) · 九个内存包的安装、监控口径、自动回收与 GPU 压测。

[![GGFramework 公开预览](https://img.shields.io/badge/GGFramework-%E5%85%AC%E5%BC%80%E9%A2%84%E8%A7%88-2563eb)](roadmap/package-status.md) [![Core v0.3.0](https://img.shields.io/badge/Core-v0.3.0-15803d)](https://github.com/gonglei007/GGFramework-Core/tree/v0.3.0)

本仓库提供架构与接入文档。运行示例请克隆 [Demo 工程](https://github.com/gonglei007/GGFramework-Demo#readme)。

<a id="项目导航"></a>

**[运行 Demo](#快速开始)** · [选择模块](#模块仓库索引) · [架构](#模块关系) · [实践](#工程实践)

<p align="center">
  <a href="#快速开始"><img src="images/ggframework-cover.webp" width="560" alt="GGFramework · Unity 模块化游戏框架"></a>
</p>

## 运行效果

[![Windows Player 开发者体验大厅](https://raw.githubusercontent.com/gonglei007/GGFramework-Demo/1a2fbae604248d26aad50dd7479a6a94e6733a97/documents/images/demo-6000.7/lobby.png)](https://github.com/gonglei007/GGFramework-Demo#快速开始)

[Unity 6000.7.0f1 · Windows Player 实拍](https://github.com/gonglei007/GGFramework-Demo#功能截图) · [按模块查看操作](https://github.com/gonglei007/GGFramework-Demo#体验模块)

- **资源管理**　重复加载和释放同一资源，观察引用计数与缓存变化。
- **HTTP 网络**　模拟服务返回 503，比较取消、重试和重新发送正常请求的结果。
- **[客户端流程](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#运行切场与恢复)**　挂起再恢复，观察切场失败后如何回退。

## 快速开始

**体验当前 Demo**　准备 Git 和 [Unity 6000.7.0f1](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/ProjectSettings/ProjectVersion.txt)，建议先用 Windows Editor。首次导入需要访问 GitHub 和 Unity 包服务。

<!-- demo-core:start -->
Demo 锁定 [Core v0.4.0-preview.3](https://github.com/gonglei007/GGFramework-Core/blob/7bb636fafc54521676da4e7ac08a7d98e4ad9876/package.json)，由 UPM 自动安装。
<!-- demo-core:end -->

**独立接入**可评估 [Core 稳定版 v0.3.0](https://github.com/gonglei007/GGFramework-Core/tree/v0.3.0)。复现知识库文章请用[六篇实践的固定版本](#工程实践)。

### 启动体验大厅

只克隆 Demo，无需逐个检出模块仓库。

```bash
git clone https://github.com/gonglei007/GGFramework-Demo.git
```

1. 在 Unity Hub 中打开 `GGFramework-Demo/unity_project`，等待 UPM 安装锁定的依赖。
2. 选择 **GGFramework → Demo → Play Showcase**。缺少示例清单时，菜单会自动构建示例 Bundle。
3. 点击 **Start offline · activate v2**，从本机回环服务获取更新，跳过游戏服认证进入大厅。

**[异步任务监控](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#异步任务监控)**　在大厅点 **异步任务监控 → 演练并发竞争**，等三个批次都出现后点 **放行一项**。观察三个批次共享 4 个名额时，切场如何优先获得空位，再试取消排队批次和 **演练 3 秒超时**。CsAsync 可选，移除后面板继续使用 Unity 协程。[预算与优先级](architecture/dependency-graph.md#异步任务监控) · [e34e735 GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52512691365/attempts/2) · [15 项断言与 32 轮压力测试](roadmap/release-acceptance-checklist.md#demo-异步任务管理)

**大厅资源预加载**　普通离线和联机启动都会预加载 5 项资源。启动前选并发 **2**，勾选 **Hold after 2**，进度停在 **2/5** 时点 **Resume preload** 或 **Cancel → Retry from start**。在大厅的「开始体验」查看 GGClient 交接的资源摘要。移除 CsAsync 后，预加载自动切换到 Unity 协程。[体验步骤](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#大厅资源预加载) · [依赖与交接](architecture/dependency-graph.md#大厅资源预加载) · [20627fe GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52442267715/attempts/3)（带包 11/11、无包 6/6，两端预加载各 12/12）

**[场景切换与回滚](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#场景资源预加载)**　在大厅打开 **客户端运行期**，进入训练场，点 **模拟切场失败** 确认原场景仍可用。选并发 **2**，勾选 **暂留 2/5**，再进入补给站。可以取消切换，或点 **继续交付** 让新场景接管资源。CsAsync 可选，移除后自动使用协程。[交接与回滚](architecture/dependency-graph.md#场景切换与回滚) · [4af05c3 GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52465221726/attempts/3) · [7225af4 独立复测](roadmap/release-acceptance-checklist.md#demo-场景切换与回滚)

**可选的异步编排体验**　选择 **Start offline + CsAsync · serial tasks**，在大厅的 **CsAsync 编排** 面板点击 **暂留首批回调**，等到 **2/4** 再切到背包。观察旧页面取消等待、新页面在主线程更新一次。Demo 直接安装 [CsAsync unity-v0.1.0-preview.1](architecture/dependency-graph.md#csasync-可选编排)，普通离线和联机启动都可以不装它。[体验步骤](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#csasync-异步编排) · [70c0c9a 远端验收](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52277331504/attempts/2)（11/11 阶段，Editor 与 Windows Player 各 97/97，含 CsAsync 各 6/6）

**配置商店**　从普通离线或联机入口进入大厅，打开 **配置 / 商店 → 8 件集市**，选择 **并发 2 → 暂留首批**。观察 2 项加载、6 项排队，再点击 **取消批次**。移除可选包后，商店自动使用协程。[CsAsync 接入与回退](architecture/dependency-graph.md#配置商店图标批次) · [41fa7ff GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52310390281/attempts/2) · [商店双端各 19/19，含新增 8 项](roadmap/demo-shop-verification.md#商城逐项核验)

### 第一次验证

在侧栏打开 **资源管理**，点「加载 / 获取引用」，等加载完成后再点一次。接着点两次「释放一个引用」。查看「操作记录」，引用计数应依次为 **1 → 2 → 1 → 0**，最后移除缓存。「资源预算 / 队列」是另一个示例。

[Demo 操作指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md#操作与预期结果) · [验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-verification.md)

<details>
<summary>首次运行常见问题</summary>

- **找不到 Git**　确认终端能运行 `git --version`，安装 Git 或修改 PATH 后重启 Unity Hub。
- **UPM 下载失败**　检查 GitHub 和 Unity 包服务是否可达，确认打开的是 `unity_project` 目录。
- **示例资源无法加载**　等待首次 Bundle 生成完成。切换构建平台后按目标平台重新生成示例 Bundle。
- **平台差异**　优先参考 Windows Editor 与 Windows 桌面 Player 的记录。其他桌面平台需匹配的 ToLua 原生插件，回环 HTTP 示例依赖 TCP，不适用于 WebGL。

[启动说明与环境限制](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md#启动)

</details>

## 模块仓库索引

已有 Unity 工程可以先选一项能力。安装前对照[版本矩阵](architecture/dependency-graph.md#3-unity-版本矩阵)核实 Unity、Core 与模块依赖，再按模块文档接入。

**共享基础**

- [Core](https://github.com/gonglei007/GGFramework-Core#快速开始)　状态机、事件、对象池和主线程派发。

**按功能接入**

- [GGResource](https://github.com/gonglei007/GGFramework-GGResource#快速开始)　资源分组、AssetBundle 加载和版本管理。
- [GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork#快速开始)　HTTP、WebSocket、HttpDNS、下载与 Outbox 上报队列。
- [GGUI](https://github.com/gonglei007/GGFramework-GGUI#快速开始)　UGUI/TMP 页面栈、窗口归属和生命周期。
- [GGUser](https://github.com/gonglei007/GGFramework-GGUser#快速开始)　渠道 SDK、登录与游戏服会话。
- [GGRendering](https://github.com/gonglei007/GGFramework-GGRendering#readme)　场景特效播放、实例复用和退出清理。
- [GGAudio](https://github.com/gonglei007/GGFramework-GGAudio#快速开始)　音效声部复用、音乐暂停续播和 PCM16 WAV 编解码。
- [GGData](https://github.com/gonglei007/GGFramework-GGData#快速开始)　强类型配置表、存档、备份与可选安全存储。

**编排客户端流程**

- [GGClient](https://github.com/gonglei007/GGFramework-GGClient#核心能力与模块职责)　启动、资源交接、会话管理、切场与恢复。

<details>
<summary>完整工程、子包和专项接入</summary>

- GGResource 另有 Loxodon 完整工程，GGUI 的 NGUI 示例随完整工程维护。独立包与完整工程的依赖和支持范围分别核对。
- GGNetwork　[独立包与完整工程](https://github.com/gonglei007/GGFramework-GGNetwork/blob/main/documents/quickstart.md) · [HttpDNS 依赖](architecture/dependency-graph.md#httpdns-的包依赖与兼容入口)
- GGUser　[可选启动适配包](https://github.com/gonglei007/GGFramework-GGUser/blob/a6ace652db0fbdc1a70ddab696833a858312f079/Startup/README.md) · [游戏服会话](https://github.com/gonglei007/GGFramework-GGUser/blob/main/documents/game-server-session.md)
- GGRendering　[Effects 预览版](https://github.com/gonglei007/GGFramework-GGRendering/releases/tag/v0.1.0-preview.2) · [上一个预览版](https://github.com/gonglei007/GGFramework-GGRendering/releases/tag/v0.1.0-preview.1) · [Demo 命中特效](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/effects-showcase.md)
- GGAudio　[独立预览版](https://github.com/gonglei007/GGFramework-GGAudio/releases/tag/v0.1.0-preview.2) · [从 Core 迁移](https://github.com/gonglei007/GGFramework-GGAudio#安装与迁移) · [声音体验](https://github.com/gonglei007/GGFramework-Demo/blob/d7df814badcafa1297f0e7b5679bde265845ff37/documents/optional-core-showcase.md#audio)
- GGData　[Config 预览版](https://github.com/gonglei007/GGFramework-GGData/releases/tag/config-v0.1.0-preview.1) · [商店体验](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/config-shop.md) · [Persistence 预览版](https://github.com/gonglei007/GGFramework-GGData/releases/tag/persistence-v0.1.0-preview.2) · [安装与回退](https://github.com/gonglei007/GGFramework-GGData#安装与迁移) · [存档体验](https://github.com/gonglei007/GGFramework-Demo/blob/aaf2e45b09cf3832322e4a8f4f13c50d6a9b0fd3/documents/optional-core-showcase.md#persistence)
- GGClient　[生命周期图](#ggclient-客户端全生命周期) · [按需选包](architecture/dependency-graph.md#ggclient-模块依赖与职责) · [启动预览版](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.2) · [运行期接入](architecture/technical-solution.md#运行期资源作用域) · [Demo 启动体验](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md) · [六种安装组合与回退](roadmap/package-status.md#ggclient-独立安装验收)

</details>

## 工程实践

GameDevMind 的[六篇实践导读](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFramework.md)从工程问题出发，解释设计取舍与验证边界。

- [Core 基础能力](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFrameworkCore基础能力实践.md) · [资源管理](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFramework资源管理实践.md)
- [客户端网络](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFramework客户端网络实践.md) · [UI 管理](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFrameworkUI管理实践.md)
- [用户与 SDK](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFramework用户与SDK接入实践.md) · [Lua 与热更新](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFrameworkLua与热更新实践.md)

复现这组文章请按[固定版本运行步骤](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFramework.md#运行一次完整体验)检出 Demo [`e2a7586`](https://github.com/gonglei007/GGFramework-Demo/tree/e2a7586a1325fc8dd762b55d1105de81b9825154)，使用 Unity 6000.3.13f1 和 Core v0.3.0。接入当前模块请查各仓库的安装说明。

**完整业务流程**　登录后切换帐号，连玩三局还会收到旧回调吗？[运行五条路径](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#从登录到连续重玩) · [核对实测与真机边界](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/GGFramework完整业务流程与真机验证.md)

**验证一次修复**　关掉页面后，旧请求还能写回来吗？[复现五组失败对照](architecture/runtime-paths.md#先让错误复现) · [查看七组实测证据](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/失败案例与反向验证.md)

**弱网与重连**　角色位置回弹和积分少了一笔，分别要查什么？[比较九组 UDP 数据](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/多人游戏弱网、预测与状态恢复.md) · [复查补拉与快照](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#弱网与恢复对照)

**结算恢复**　领取超时后，奖励发了吗？[核对服务端流水](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/服务端多进程与故障恢复实测.md) · [检查客户端重发](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/cross-module-regression.md#结算结果未知时)

**Windows Player 实测 · Unity 6000.7.0f1**　绘制调用减少，帧间隔也会降吗？[看四组对照](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程专题/Unity客户端性能与渲染实测.md) · [在 Demo 中复现](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/player-performance.md)

[发布状态](#项目完成度) · [文档导航](#文档导航) · [迭代路线](#迭代计划与路线图)

## 模块关系

[整体架构图](#了解架构) · [客户端生命周期](#ggclient-客户端全生命周期) · [模块如何协作](#模块如何协作) · [Demo 接入示例](#demo-接入示例) · [版本矩阵](#版本矩阵) · [兼容性与历史演进](#现状速览)

### 了解架构

从游戏宿主到 Core，竖图展示九个仓库的分工和关键包依赖。展开下方依赖图可查看 36 个包或导出方案、6 个 Unity 宿主及各包的关键接口。

<p align="center">
  <a href="images/ggframework-architecture-mobile.png"><img src="images/ggframework-architecture-mobile.png" width="440" alt="GGFramework 竖版总体架构图，展示应用层、八个功能模块和 Core 基础设施层"></a>
</p>

[高清竖图](images/ggframework-architecture-mobile.png) · [SVG 源文件](images/ggframework-architecture-mobile.svg) · [打开交互式架构图查看依赖](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html)

<details>
<summary>展开完整包依赖与版本</summary>

下图依据各仓库的包清单和 Unity 工程声明生成。**实线**表示框架包声明的依赖，**虚线**表示框架自带 Unity 工程声明的框架包。节点显示框架源码或导出包版本。依赖声明与目标节点版本不同时，实线上标出调用方声明的版本。Channels 通过独立的 Session 包复用生命周期，Outbox 队列与 GGData 持久化分别由宿主接入。

<!-- framework-architecture:start -->
```mermaid
---
config:
  flowchart:
    diagramPadding: 8
---
flowchart TB
    subgraph Repo0["GGFramework-Core"]
        F0["core<br/>0.4.0-preview.3<br/>GenerationScope"]:::packageNode
        F1["core.memory<br/>0.1.0<br/>MemoryAccount"]:::packageNode
    end
    subgraph Repo1["GGFramework-GGResource"]
        F2["ggresource.groups<br/>0.1.0-preview.5<br/>AcquireAsset · Inspect"]:::packageNode
        F3["ggresource.loading<br/>0.1.3<br/>GroupedAssetLoader"]:::packageNode
        F4["ggresource.nativebundles<br/>0.1.0-preview.1<br/>NativeBundleLoader"]:::packageNode
        F5["ggresource.versioning<br/>0.1.0-preview.1<br/>BundleVersionStore"]:::packageNode
        F6["gghotupdate.editor<br/>0.1.0-preview.17<br/>ReleasePublisher"]:::packageNode
        F7["gghotupdate.hybridclr<br/>0.1.0-preview.17<br/>HybridCode"]:::packageNode
        F8["gghotupdate.tolua<br/>0.1.0-preview.17<br/>ToLuaCode"]:::packageNode
        F9["gghotupdate<br/>0.1.0-preview.17<br/>HotUpdateManager"]:::packageNode
        F10["gglua<br/>0.1.0-preview.1<br/>LuaPatches"]:::packageNode
        F11["ggresource.memory<br/>0.1.0<br/>GGResourceMemory"]:::packageNode
        F38["GGResource 完整工程"]:::hostNode
    end
    subgraph Repo2["GGFramework-GGNetwork"]
        F12["ggnetwork.outbox<br/>0.1.0-preview.2<br/>DurableOutbox · TryEnqueue"]:::packageNode
        F13["ggnetwork.websocket<br/>0.1.0-preview.4<br/>WebSocketPomeloClient · RequestAsync"]:::packageNode
        F14["ggnetwork.transport<br/>0.1.0-preview.6<br/>RawHttpClient"]:::packageNode
        F15["ggnetwork.httpdns<br/>0.1.0-preview.3<br/>HttpDnsResolver"]:::packageNode
        F16["ggnetwork.memory<br/>0.1.0<br/>GGNetworkMemory"]:::packageNode
        F39["GGNetwork 完整工程"]:::hostNode
    end
    subgraph Repo3["GGFramework-GGUI"]
        F17["ggui.ugui<br/>0.1.0-preview.6<br/>UIHost · Initialize"]:::packageNode
        F18["ggui.memory<br/>0.1.0<br/>GGUIMemory"]:::packageNode
        F40["GGUI 完整工程"]:::hostNode
    end
    subgraph Repo4["GGFramework-GGUser"]
        F19["gguser.auth.ggnetwork<br/>0.1.0-preview.2<br/>GGNetworkGameServerTransport"]:::packageNode
        F20["gguser.auth<br/>0.1.0-preview.2<br/>GameServerSession"]:::packageNode
        F21["gguser.channels<br/>0.1.0-preview.2<br/>ChannelSdkSession"]:::packageNode
        F22["gguser.session<br/>0.1.0-preview.2<br/>SessionLifecycle"]:::packageNode
        F23["gguser.startup<br/>0.1.0-preview.2<br/>GameServerStartup"]:::packageNode
        F24["gguser.memory<br/>0.1.0<br/>GGUserMemory"]:::packageNode
        F41["GGUser 完整工程"]:::hostNode
    end
    subgraph Repo5["GGFramework-GGRendering"]
        F25["ggrendering.effects<br/>0.1.0-preview.2<br/>EffectPlayer"]:::packageNode
        F26["ggrendering.memory<br/>0.1.0<br/>GGRenderingMemory"]:::packageNode
        F42["GGRendering 回归宿主"]:::hostNode
    end
    subgraph Repo6["GGFramework-GGClient"]
        F27["ggclient.flow<br/>0.1.0-preview.3<br/>ClientFlow · FlowStage.Context"]:::packageNode
        F28["ggclient.recovery<br/>0.1.0-preview.3<br/>ClientRecovery"]:::packageNode
        F29["ggclient.runtime<br/>0.1.3<br/>GameClient"]:::packageNode
        F30["ggclient.startup<br/>0.1.0-preview.2<br/>StartupFlow"]:::packageNode
        F31["ggclient.memory<br/>0.1.0<br/>ClientMemoryMonitor"]:::packageNode
    end
    subgraph Repo7["GGFramework-GGAudio"]
        F32["core.audio<br/>0.1.0-preview.2<br/>AudioChannels"]:::packageNode
        F33["ggaudio.memory<br/>0.1.0<br/>GGAudioMemory"]:::packageNode
    end
    subgraph Repo8["GGFramework-GGData"]
        F34["ggdata.config<br/>0.1.0-preview.1<br/>ConfigTable"]:::packageNode
        F35["core.persistence<br/>0.1.0-preview.2<br/>CompareExchangeTextFile"]:::packageNode
        F36["core.securestorage<br/>0.1.0-preview.1<br/>SecureDirectory"]:::packageNode
        F37["ggdata.memory<br/>0.1.0<br/>GGDataMemory"]:::packageNode
        F43["GGData 回归宿主"]:::hostNode
    end
    F1 --> F0
    F3 --> F0
    F3 --> F2
    F6 --> F9
    F7 --> F9
    F8 --> F9
    F8 --> F10
    F9 --> F5
    F9 --> F14
    F11 --> F0
    F11 --> F2
    F11 --> F1
    F15 --> F14
    F16 --> F14
    F16 --> F1
    F18 --> F17
    F18 --> F1
    F19 --> F20
    F19 --> F14
    F21 --> F22
    F22 --> F0
    F23 --> F30
    F23 --> F20
    F24 --> F21
    F24 --> F1
    F25 --> F0
    F26 --> F25
    F26 --> F1
    F27 --> F29
    F28 --> F29
    F29 --> F0
    F30 --> F0
    F31 --> F29
    F31 --> F1
    F33 --> F32
    F33 --> F1
    F36 --> F35
    F37 --> F34
    F37 --> F1
    F38 -.-> F0
    F39 -.-> F0
    F40 -.-> F0
    F41 -.-> F0
    F41 -.-> F14
    F42 -.-> F0
    F42 -.-> F25
    F43 -.-> F35
    F43 -.-> F36
    F43 -.-> F34
    classDef packageNode fill:#e5f5f0,stroke:#28746c,color:#172f38
    classDef hostNode fill:#194a76,stroke:#102f4c,color:#fff
    style Repo0 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo1 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo2 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo3 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo4 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo5 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo6 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo7 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo8 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    linkStyle default stroke:#647c93,stroke-width:1.35px
```
<!-- framework-architecture:end -->

</details>

[包名与迁移路径](architecture/package-names.md) · [公开 API 基线](architecture/api/README.md) · [源码维护归属](architecture/source-copies.md) · [四项 P2 验收](roadmap/p2-verification.md)

Demo 使用 ClientRuntime `0.1.3` 和 Flow、Recovery `0.1.0-preview.3`。GameClient 释放模块、根与会话，ClientFlow 释放场景。收回资源时按实例释放，断线后停止旧推送。[所有权验收](roadmap/ownership-verification.md) · [P1 请求、资源、界面、兼容性与持久化验收](roadmap/p1-verification.md) · 渠道 SDK 与游戏服认证分开接入。[模块边界与回归记录](roadmap/module-boundaries-verification.md) · [上一轮四项修复](roadmap/p0-lifecycle-verification.md)

[在线框架依赖图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html#framework-graph-title) · [包与程序集清单](architecture/framework-inventory.md) · [运行时路径与证据](architecture/runtime-paths.md)

[preview.17 接入与事故演练](guides/hot-update/17-production.md)说明如何处置首屏失败、重复回退和清理中断。

[preview.16 发布验收手册](guides/hot-update/16-production.md)覆盖停发后断网重启、独立续签、启动记账和整体回退。

[preview.15 发布与回退手册](guides/hot-update/15-production.md)列出队列恢复、切版复核、CDN 切换前后检查和岗位验收条件。

[preview.14 回退预检与放量演练](guides/hot-update/14-production.md)涵盖回退预检、候选修复、确认超时和 CDN 深度检查。

[preview.17 可选运行时](architecture/architecture-diagram.md#preview17-可选代码运行时)介绍 ToLua、HybridCLR 和纯资源三种模式。发布隔离、稳定版续签和故障恢复见[处置手册](guides/hot-update/13-production.md)。

**[统一热更新与整体回滚](architecture/architecture-diagram.md#热更新与-lua-补丁)**　[preview.10 预发布版](architecture/architecture-diagram.md#preview10-启动救援与续签)增加可信基线救援、稳定版续签、选择记录修复与 Lua 执行预算。[preview.9 预发布版](architecture/architecture-diagram.md#preview9-稳定版与故障恢复)演示新用户分流、临时读取失败和 Lua 业务预检。[preview.8 预发布版](architecture/architecture-diagram.md#preview8-撤回与启动确认)增加发布检查点、健康确认与撤回双路径。　[preview.7 启动恢复](architecture/architecture-diagram.md#preview7-启动恢复)展示按版本隔离、撤回重放与健康回退目标。[preview.6 生产保护流程](architecture/architecture-diagram.md#preview6-受保护发布撤回与启动确认)说明签名验证、紧急撤回和连续启动失败隔离。GGHotUpdate preview.5 的[统一热更新架构图](architecture/architecture-diagram.md#统一热更新架构图)展示分组发布、候选目录清理和跨组提交。[热更新原理图](architecture/architecture-diagram.md#热更新原理图)以 v1 → v2 升级为例，解释[临时回退](architecture/architecture-diagram.md#preview5-候选安装与回滚持久化)后，为什么业务运行 v1，重启却可能回到 v2。

<p align="center">
  <a href="https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html"><img src="images/hot-update-mobile.png" width="440" alt="GGHotUpdate preview.5 启动恢复，比较临时回退和持久化后的运行时与磁盘选择。点击进入交互演示"></a>
</p>

**[打开热更新交互图](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html)** · [高清竖图](images/hot-update-mobile.png) · [SVG 源文件](images/hot-update-mobile.svg)

先看[候选目录清理](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#cleanup)怎样保护仍在使用的目录，再试[临时回退](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#fallback)。当业务已运行 v1、磁盘仍选 v2 时，对比[直接重启](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#restart)和[确认回滚后重启](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#persist)的结果。

从[统一下载](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#download)开始，逐步查看[跨组激活](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#upgrade)和[整体回滚](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#rollback)时金币、Bundle 和 Lua 返回值的变化。也可以模拟摘要错误、Lua 语法错误和主记录写入失败。

### GGClient 客户端全生命周期

从 Demo 的 **云海航线** 选择离线或联机探索，启程后进入 **晴空港 → 星轨挑战**。两条路径共用大厅。联机时，大厅接管启动阶段已登录的会话，断线恢复后可以继续本局。

<p align="center">
  <a href="images/ggclient/client-lifecycle.png"><img src="images/ggclient/client-lifecycle.png" width="440" alt="GGClient 客户端全生命周期，从启动、进入大厅和闯关到断线恢复、换号与退出"></a>
</p>

[高清 PNG](images/ggclient/client-lifecycle.png) · [SVG 源图](images/ggclient/client-lifecycle.svg) · [架构解读](architecture/architecture-diagram.md#ggclient-客户端全生命周期)

[模块依赖与职责](architecture/dependency-graph.md#ggclient-模块依赖与职责) · [启动时序](architecture/technical-solution.md#启动时序与大厅交接) · [运行期资源作用域](architecture/technical-solution.md#运行期资源作用域)

### 模块如何协作

- **启动与会话**　离线启动只需 Core 和 GGClient 的 ClientStartup。联机时可挂载 GGUser 启动适配包，登录成功后把会话交给大厅。GGUser 的网络适配器通过 GGNetwork Transport 发送请求。[客户端启动接线指南](architecture/technical-solution.md#客户端启动接线指南)
- **资源与特效**　Demo 使用 [Groups preview.3](https://github.com/gonglei007/GGFramework-GGResource/tree/groups-v0.1.0-preview.3/GGResource/Packages/com.gonglei.ggframework.ggresource.groups)。本地界面用 `FindAsset` 即时借用，跨帧的配置、双组副本、商店图标和特效 Prefab 用 `AcquireAsset` 持有。GGRendering Effects 复用 Prefab 租约，退出场景时清理。[Effects 依赖关系](architecture/dependency-graph.md#effects-的包依赖与命中特效)
- **音频**　Demo 直接安装 GGAudio，使用两个声部播放三次音效，并验证音乐暂停和续播。音频包只依赖 Unity Audio。原包 ID `com.gonglei.ggframework.core.audio` 继续使用。[迁移决策](adr/0004-ggaudio-独立仓库.md) · [独立克隆验收](https://github.com/gonglei007/GGFramework-Demo/blob/d7df814badcafa1297f0e7b5679bde265845ff37/documents/showcase-verification.md#ggaudio-独立包回归)
- **配置**　Demo 将本地 JSON 交给 GGData Config 建立 ID 索引，校验失败时继续显示上一版。图标由 Demo 通过 Core 代次和 GGResource Groups 管理。[配置商店](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/config-shop.md) · [双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/showcase-verification.md#ggdata-config-配置商店)
- **存档**　Demo 使用 GGData Persistence 拒绝旧快照写入，保留当前存档和上一版备份。SecureStorage 依赖 Persistence 与 Android JNI，仅在 GGData 验证宿主接入。两包均独立于 Core。[迁移决策](adr/0005-ggdata-双包与发布边界.md) · [独立克隆验收](https://github.com/gonglei007/GGFramework-Demo/blob/aaf2e45b09cf3832322e4a8f4f13c50d6a9b0fd3/documents/showcase-verification.md#ggdata-persistence-独立包回归)

### Demo 接入示例

<details>
<summary>查看 Demo 实际安装的包</summary>

下图按安装来源分组。**深蓝色**是 Demo 宿主，**浅青色**是框架包。**实线**指向包依赖并标出声明版本，**虚线**指向 Demo 直接使用的包。Demo 组内的九个[内存包](architecture/memory.md)随工程内嵌，节点显示所在的 Demo 提交。[版本矩阵](architecture/dependency-graph.md#demo-独立包与兼容代码)同时链接维护仓的固定源码。

<!-- demo-dependencies:start -->
锁文件快照 [`4c83f25`](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/packages-lock.json)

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
    end
    subgraph Repo1["GGFramework-GGAudio"]
        P1["GGAudio<br/>0.1.0-preview.2 · b9d35f6<br/>AudioChannels"]:::frameworkPackage
    end
    subgraph Repo2["GGFramework-Demo"]
        P2["Core Memory<br/>0.1.0 · 4c83f25<br/>MemoryAccount"]:::frameworkPackage
        P4["GGAudio Memory<br/>0.1.0 · 4c83f25<br/>GGAudioMemory"]:::frameworkPackage
        P6["GGClient Memory<br/>0.1.0 · 4c83f25<br/>ClientMemoryMonitor"]:::frameworkPackage
        P11["GGData Memory<br/>0.1.0 · 4c83f25<br/>GGDataMemory"]:::frameworkPackage
        P17["GGNetwork Memory<br/>0.1.0 · 4c83f25<br/>GGNetworkMemory"]:::frameworkPackage
        P22["GGRendering Memory<br/>0.1.0 · 4c83f25<br/>GGRenderingMemory"]:::frameworkPackage
        P24["GGResource Memory<br/>0.1.0 · 4c83f25<br/>GGResourceMemory"]:::frameworkPackage
        P27["GGUI Memory<br/>0.1.0 · 4c83f25<br/>GGUIMemory"]:::frameworkPackage
        P32["GGUser Memory<br/>0.1.0 · 4c83f25<br/>GGUserMemory"]:::frameworkPackage
    end
    subgraph Repo3["GGFramework-GGData"]
        P3["Persistence<br/>0.1.0-preview.2 · 612b956<br/>CompareExchangeTextFile"]:::frameworkPackage
        P10["Config<br/>0.1.0-preview.1 · 594e914<br/>ConfigTable"]:::frameworkPackage
    end
    subgraph Repo4["GGFramework-GGClient"]
        P5["ClientFlow<br/>0.1.0-preview.3 · 284b9b1<br/>ClientFlow<br/>FlowStage.Context"]:::frameworkPackage
        P7["ClientRecovery<br/>0.1.0-preview.3 · 284b9b1<br/>ClientRecovery<br/>RetryPolicy"]:::frameworkPackage
        P8["ClientRuntime<br/>0.1.3 · 284b9b1<br/>GameClient<br/>IClientContext<br/>ClientScope"]:::frameworkPackage
        P9["ClientStartup<br/>0.1.0-preview.2 · 74628d0<br/>StartupFlow"]:::frameworkPackage
    end
    subgraph Repo5["GGFramework-GGResource"]
        P12["GGHotUpdate<br/>0.1.0-preview.17 · fa1651b<br/>HotUpdateManager<br/>UpdateClient"]:::frameworkPackage
        P13["GGHotUpdate.Editor<br/>0.1.0-preview.17 · fa1651b<br/>ReleasePublisher"]:::frameworkPackage
        P14["GGHotUpdate.ToLua<br/>0.1.0-preview.17 · fa1651b<br/>ToLuaCode"]:::frameworkPackage
        P15["GGLua<br/>0.1.0-preview.1 · d97ea7c<br/>LuaPatches<br/>LuaPatchSession"]:::frameworkPackage
        P23["Groups<br/>0.1.0-preview.5 · 0265c13<br/>AcquireAsset<br/>Inspect<br/>ListenAsset"]:::frameworkPackage
        P25["Native AssetBundles<br/>0.1.0-preview.1 · 6668567<br/>NativeBundleLoader"]:::frameworkPackage
        P26["Version Store<br/>0.1.0-preview.1 · fb82f48<br/>BundleVersionStore"]:::frameworkPackage
    end
    subgraph Repo6["GGFramework-GGNetwork"]
        P16["HttpDNS<br/>0.1.0-preview.3 · ed9f389<br/>HttpDnsResolver"]:::frameworkPackage
        P18["Outbox<br/>0.1.0-preview.2 · bba683d<br/>TryEnqueue<br/>Resolve"]:::frameworkPackage
        P19["Transport<br/>0.1.0-preview.6 · 87067bb<br/>RawHttpClient<br/>FileDownloadClient<br/>RangeTransport"]:::frameworkPackage
        P20["WebSocket<br/>0.1.0-preview.4 · 550c588<br/>RequestAsync<br/>SubscribeJson"]:::frameworkPackage
    end
    subgraph Repo7["GGFramework-GGRendering"]
        P21["Effects<br/>0.1.0-preview.2 · 1d0365a<br/>EffectPrefabLease"]:::frameworkPackage
    end
    subgraph Repo8["GGFramework-GGUI"]
        P28["UGUI/TMP<br/>0.1.0-preview.6 · 12fa7c7<br/>UIHost.Initialize<br/>UISystem"]:::frameworkPackage
    end
    subgraph Repo9["GGFramework-GGUser"]
        P29["Auth<br/>0.1.0-preview.2 · 4df2197<br/>GameServerSession<br/>IGameServerTransport"]:::frameworkPackage
        P30["GGNetwork 认证适配<br/>0.1.0-preview.2 · a5af63f<br/>GGNetworkGameServerTransport"]:::frameworkPackage
        P31["Channels<br/>0.1.0-preview.2 · a5af63f<br/>ChannelSdkSession"]:::frameworkPackage
        P33["Session<br/>0.1.0-preview.2 · a5af63f<br/>SessionLifecycle<br/>SessionOperation"]:::frameworkPackage
        P34["可选启动适配<br/>0.1.0-preview.2 · a5af63f<br/>GameServerStartup"]:::frameworkPackage
    end

    Demo -.-> P0
    Demo -.-> P1
    Demo -.-> P2
    P2 -->|"0.4.0-preview.3"| P0
    Demo -.-> P3
    Demo -.-> P4
    P4 -->|"0.1.0-preview.2"| P1
    P4 -->|"0.1.0"| P2
    Demo -.-> P5
    P5 -->|"0.1.3"| P8
    Demo -.-> P6
    P6 -->|"0.1.0"| P2
    P6 -->|"0.1.3"| P8
    Demo -.-> P7
    P7 -->|"0.1.3"| P8
    Demo -.-> P8
    P8 -->|"0.4.0-preview.3"| P0
    Demo -.-> P9
    P9 -->|"0.4.0-preview.3"| P0
    Demo -.-> P10
    Demo -.-> P11
    P11 -->|"0.1.0"| P2
    P11 -->|"0.1.0-preview.1"| P10
    Demo -.-> P12
    P12 -->|"0.1.0-preview.6"| P19
    P12 -->|"0.1.0-preview.1"| P26
    Demo -.-> P13
    P13 -->|"0.1.0-preview.17"| P12
    Demo -.-> P14
    P14 -->|"0.1.0-preview.17"| P12
    P14 -->|"0.1.0-preview.1"| P15
    Demo -.-> P15
    Demo -.-> P16
    P16 -->|"0.1.0-preview.6"| P19
    Demo -.-> P17
    P17 -->|"0.1.0"| P2
    P17 -->|"0.1.0-preview.6"| P19
    Demo -.-> P18
    Demo -.-> P19
    Demo -.-> P20
    Demo -.-> P21
    P21 -->|"0.4.0-preview.3"| P0
    Demo -.-> P22
    P22 -->|"0.1.0"| P2
    P22 -->|"0.1.0-preview.2"| P21
    Demo -.-> P23
    Demo -.-> P24
    P24 -->|"0.4.0-preview.3"| P0
    P24 -->|"0.1.0"| P2
    P24 -->|"0.1.0-preview.5"| P23
    Demo -.-> P25
    Demo -.-> P26
    Demo -.-> P27
    P27 -->|"0.1.0"| P2
    P27 -->|"0.1.0-preview.6"| P28
    Demo -.-> P28
    Demo -.-> P29
    Demo -.-> P30
    P30 -->|"0.1.0-preview.6"| P19
    P30 -->|"0.1.0-preview.2"| P29
    Demo -.-> P31
    P31 -->|"0.1.0-preview.2"| P33
    Demo -.-> P32
    P32 -->|"0.1.0"| P2
    P32 -->|"0.1.0-preview.2"| P31
    Demo -.-> P33
    P33 -->|"0.4.0-preview.3"| P0
    Demo -.-> P34
    P34 -->|"0.1.0-preview.2"| P9
    P34 -->|"0.1.0-preview.2"| P29

    classDef demoHost fill:#194a76,stroke:#102f4c,stroke-width:2px,color:#fff
    classDef frameworkPackage fill:#e5f5f0,stroke:#28746c,color:#172f38
    style Repo0 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo1 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo2 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo3 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo4 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo5 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo6 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo7 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo8 fill:#f3f6fb,stroke:#7b8da3,color:#273954
    style Repo9 fill:#f3f6fb,stroke:#7b8da3,color:#273954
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

- [热更新岗位手册](guides/hot-update/README.md)按九个岗位讲解内容制作、版本集构建、验收、发布和故障处理，附截图与[交接模板](guides/hot-update/10-forms.md)。 [PDF 合订本](guides/hot-update/handbook-preview.10.pdf) · [离线包与岗位分册](guides/hot-update/handbook-preview.10.zip)
- [Demo 开发者体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md)涵盖资源分组与预算、HTTP、WebSocket、HttpDNS、UI 导航、代次令牌、SDK、游戏服认证、Lua、音频和存档。
- [GGClient 接入指南](architecture/technical-solution.md#客户端启动接线指南)说明离线与联机如何共用启动场景、何时交接资源，以及换号时释放哪些资源。
- [客户端启动体验](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md)展示启动资源交接、初始化失败清理、更新回退和旧回调隔离。
- 各模块的 API、安装步骤与独立示例见[模块仓库索引](#模块仓库索引)。

### 架构设计

| 想了解什么 | 推荐文档 |
| --- | --- |
| 模块分层、职责和接入方式 | [整体架构概览](architecture/overview.md) · [分层架构图](architecture/architecture-diagram.md) |
| 包依赖、版本选择和运行时调用链 | [交互式项目与模块关系图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html) · [模块依赖图与版本矩阵](architecture/dependency-graph.md) |
| 工程规范、迁移步骤和测试策略 | [整体技术方案](architecture/technical-solution.md) · [源码拷贝集成与副本漂移](architecture/vendoring-drift.md) |
| 启动 Unity 回归、选择 SSD 目录和核对报告 | [一次性 Windows runner](https://github.com/gonglei007/GGFramework-Demo/blob/main/tools/ci/README.md#ci-触发与-runner-启动) · [各仓 CI 执行器版本](architecture/technical-solution.md#83-ci-策略phase-4) |

### 架构决策记录（ADR）

跨模块决策统一记录在 [ADR 索引与模板](adr/README.md)中。

- [ADR-0001 Core 抽为独立仓库](adr/0001-core-独立仓库.md)
- [ADR-0002 从源码副本迁移到 UPM](adr/0002-vendoring-转-upm-迁移路线.md)
- [ADR-0003 Phase 3 调整为副本对齐](adr/0003-phase3-改为副本对齐.md)
- [ADR-0004 GGAudio 独立发布与兼容迁移](adr/0004-ggaudio-独立仓库.md)
- [ADR-0005 GGData 双包与发布边界](adr/0005-ggdata-双包与发布边界.md)

## 迭代计划与路线图

从[当前任务与里程碑](roadmap/project-milestone-backlog.md)查看进度和下一项工作。各轮的责任仓库、任务清单与验收标准由[功能迭代计划](roadmap/feature-iterations.md)统一维护。

**许可与再分发**　[11 仓版权与第三方审查](roadmap/license-audit.md)列出可申请 MIT 的文件、需要单独声明的依赖和待确认事项。首批 Core、Transport、UGUI/TMP 仅选定方案，尚未签署。进度见[许可专项](roadmap/feature-iterations.md#许可与再分发专项)。

<details>
<summary>查看六轮迭代目标</summary>

| 迭代 | 开发目标 | 预期体验 |
| --- | --- | --- |
| [I1](roadmap/feature-iterations.md#i1-资源生命周期) | 资源生命周期自动管理 | [四处句柄迁移](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/showcase-verification.md#i1-04-groups-preview2)和[四类作用域](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/documents/client-startup-showcase.md#四类资源作用域)已接入。[7 项通过条件全部满足](https://github.com/gonglei007/GGFramework-Demo/blob/4416f0baf4b4e90646ffb2f69621fdee83a5c409/documents/showcase-verification.md#i1-06-资源生命周期验收)，包括同名页重开和最后一份持有归还后的销毁计数。 |
| [I2](roadmap/feature-iterations.md#i2-配置驱动) | 游戏配置驱动 | [配置商店](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/config-shop.md)已交付，支持整表切换、失败保留和图标隔离。 |
| [I3](roadmap/feature-iterations.md#i3-联机恢复) | 联机恢复 | [I3-03 重连中结束会话](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md#i3-03-重连中结束会话)覆盖重试等待和补拉交接。[53d2de2 重连等待](https://github.com/gonglei007/GGFramework-Demo/blob/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa/documents/showcase-verification.md#53d2de2-远端验收)两端各 74/74。加入 8 项补拉检查后，[1f1ceba 桌面回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51209012676/job/158171391432)、[7da04fa 远端复核](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#7da04fa-远端验收)、[c3eb8f4 远端复核](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-远端验收)和 [ab1a179 远端复核](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-远端验收)的 Editor 与 Windows Player 均为 82/82。真机切后台与切网待验。 |
| [I4](roadmap/feature-iterations.md#i4-跨启动更新) | 跨启动资源更新 | 中断后重开可续传，激活失败后[资源与商店同版恢复](https://github.com/gonglei007/GGFramework-Demo/blob/e4a82f72246e7787a24a2bf5e6051b647531b2f3/documents/showcase-verification.md#i4-03-资源与商店同版)。 |
| [I5](roadmap/feature-iterations.md#i5-运行时诊断) | 运行时调试 | 按 F3 打开[运行诊断](https://github.com/gonglei007/GGFramework-Demo/blob/cfa1e5d69b392711d9bb7f333d195b098cdacbde/documents/runtime-diagnostics.md)，查看客户端阶段、资源持有者、请求重试和页面栈。在[开发版演练](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/runtime-diagnostics.md#开发版故障演练)超时、缺失、断线、凭据过期和 503。正式版只读。 |
| [I6](roadmap/feature-iterations.md#i6-完整游戏样例) | 完整 2D 游戏样例 | 在晴空港玩[星轨挑战](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/star-flight.md)，限时点击移动航标，通关后解锁下一关。I6-01 [双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/showcase-verification.md#i6-01-星轨挑战)通过，[I6-02 双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/a3ed6f8d14b58adec6860ce454d7d92d89d5fc18/documents/showcase-verification.md#i6-02-星轨续玩)覆盖跨进程读档、断线续玩、换号和移除诊断模块后的独立运行。 |

</details>

- **正式版发布**　[发布路线图](roadmap/stable-release-roadmap.md)与[验收清单](roadmap/release-acceptance-checklist.md)记录首批三个包的放行条件和后续包的验收进度。[GGClient ClientStartup 验收](roadmap/release-acceptance-checklist.md#后续包-ggclient-clientstartup)
- **历史提案**　[贴纸游戏 Unity 移植驱动的能力扩展计划](roadmap/sticker-game-unity-porting.md)记录《贴纸小日子》移植时的需求。存档见 [GGData 使用说明](https://github.com/gonglei007/GGFramework-GGData#快速开始)，代次令牌见 [Core README](https://github.com/gonglei007/GGFramework-Core#快速开始)，音频见 [GGAudio 使用说明](https://github.com/gonglei007/GGFramework-GGAudio#快速开始)。

## 项目完成度

**[独立包发布状态](roadmap/package-status.md)**　按模块查看公开标签、源码清单版本和 Demo 实际使用的提交。框架整体处于公开预览阶段，各包独立发布。

- **稳定版**　[Core v0.3.0](https://github.com/gonglei007/GGFramework-Core/tree/v0.3.0) 可按该版本的 API 和支持范围评估接入。
- **候选验收**　Core、GGNetwork Transport、GGUI UGUI/TMP 的 1.0.0 候选已通过[组合回归](roadmap/first-wave-1.0.0-distribution-verification.md)，尚未发布 `1.0.0` 标签。GGUI 还需纳入后续弹窗修复并复验。
- **预览版**　GGResource、GGUser、GGClient、GGAudio、GGData Config 与 Persistence、GGRendering Effects，以及 GGNetwork 的 HttpDNS、WebSocket 和 Outbox 等包可在 Demo 中体验。接入前请核对[实际锁定版本](architecture/dependency-graph.md#demo-独立包与兼容代码)和目标平台。
- **实验性**　GGData SecureStorage 尚未独立发布，未纳入 Demo 锁文件。
- **兼容工程**　Loxodon、NGUI 等既有接入方式随完整工程维护，需单独验证第三方依赖。

<a id="功能里程碑"></a><a id="正式发布里程碑"></a>

[功能与发布里程碑](roadmap/project-status.md) · [验收清单](roadmap/release-acceptance-checklist.md) · [剩余任务](roadmap/project-milestone-backlog.md)
