# GGFramework 架构图

> 本文用可视化图呈现 GGFramework 的**分层架构**、**Phase 2 接线进度（已完成）**与 **Core 单一源引用约束**。
> 现状 / 目标的**逐仓库依赖图**与版本矩阵见 [模块依赖图与版本矩阵](dependency-graph.md)；文字方案见 [整体技术方案](technical-solution.md)。

---

## 1. 分层架构总览（目标态）

依赖方向主要为 **集成层 → 功能模块层 → 基础设施层**。跨模块接线由宿主或专用适配包承担。图中的第三方依赖来自完整工程；独立包的依赖以版本矩阵和各包清单为准。

```mermaid
graph TD
    subgraph L4["集成 / 消费层"]
        Demo["Demo<br/>集成演示工程"]
        Game["具体游戏项目"]
    end

    subgraph L3["功能模块层（可插拔）"]
        GGResource["GGResource<br/>资源 / AssetBundle"]
        GGNetwork["GGNetwork<br/>HTTP / WS / Download / HttpDNS"]
        GGUI["GGUI<br/>UI 框架"]
        GGUser["GGUser<br/>用户系统"]
        Effects["GGRendering<br/>Effects 场景特效"]
        Audio["GGAudio<br/>音效与音乐"]
        Storage["GGData · Persistence<br/>冲突与备份"]
        DataConfig["GGData · Config<br/>JSON 配置与校验"]
        Secure["GGData · SecureStorage<br/>实验性"]
        Client["GGClient<br/>启动与运行期<br/>流程切换和恢复"]
    end

    subgraph L2["基础设施层（单一源）"]
        Core["GGFramework-Core<br/>Singleton / CoroutineUtil / TaskSystem"]
    end

    subgraph L1["第三方依赖（隔离在模块内）"]
        SimpleJson["SimpleJson"]
        NGUI["NGUI"]
        Loxodon["Loxodon"]
        BestHttp["BestHTTP · 可选"]
    end

    Demo --> GGResource
    Demo --> GGNetwork
    Demo --> GGUI
    Demo --> GGUser
    Demo -->|"命中特效"| Effects
    Demo -->|"音频 / 存档页"| Audio
    Demo -->|"存档冲突"| Storage
    Demo -->|"配置商店"| DataConfig
    DataConfig --> JsonNet["Unity Newtonsoft JSON"]
    Secure -->|"ITextStore"| Storage
    Secure --> JNI["Android JNI"]
    Audio --> UnityAudio["Unity Audio 模块"]
    Demo -->|"默认首场景"| Client
    Game --> GGResource
    Game --> GGNetwork
    Game --> GGUI
    Game --> GGUser
    Game --> Effects
    Game --> Audio
    Game --> Storage
    Game --> DataConfig
    Game -.按需安装.-> Secure
    Game --> Client

    GGResource --> Core
    GGNetwork --> Core
    GGUI --> Core
    GGUser --> Core
    Effects -->|"对象池"| Core
    Client -->|"代次令牌"| Core

    GGNetwork --> SimpleJson
    GGNetwork -.-> BestHttp
    GGUI --> NGUI
    GGUI --> Loxodon
    GGResource --> Loxodon
    GGUser --> SimpleJson
```

> Demo 的默认首场景用 ClientStartup 编排离线和联机启动。联机按需注册 GGUser 认证阶段，成功后由同一大厅接管会话。独立功能大厅和 UGUI 仍可单独打开。[启动分支与入口图](dependency-graph.md#单机与联机接入) · [启动接线指南](technical-solution.md#客户端启动接线指南)

> 现行版本与包级连线见[依赖图和版本矩阵](dependency-graph.md)。下方 §2 保留当时统一接入 Core `v0.1.1` 的五个消费方及验证结果。

---

### 热更新与 Lua 补丁

#### preview.2 跨分组更新

[发布工具](https://github.com/gonglei007/GGFramework-GGResource/blob/9c9706162f67120bb43974de5874d8323a509e0d/HotUpdate.Editor/Editor/ReleasePublisher.cs) 把各组版本和摘要写入一份总清单。客户端只读取 `release-sets/current.json`。各组版本号可以不同，发布时由同一份清单指定组合。

```mermaid
flowchart TD
    A[ReleasePublisher.PublishSet] --> B[版本集清单]
    B --> C[HotUpdateManager.UpdateAsync]
    C --> D[table 配置]
    C --> E[bundle 资源]
    C --> F[asset 脚本]
    D --> G[准备并验证完整候选运行时]
    E --> G
    F --> G
    G -->|成功| H[替换统一选择文件并切换 Active]
    G -->|失败或取消| I[保留原版本和运行时]
    J[RollbackAsync 复验上一套并重建运行时] -->|成功| H
    J -->|失败| I
```

[HotUpdateManager](https://github.com/gonglei007/GGFramework-GGResource/blob/9c9706162f67120bb43974de5874d8323a509e0d/HotUpdate/Runtime/HotUpdateManager.cs) 在提交前等待业务检查完成。[Demo 的验证场景](https://github.com/gonglei007/GGFramework-Demo/blob/1833ed53205f31bc7129546a1686f512d93c0c36/unity_project/Assets/FrameworkShowcase/HotUpdate/ReleaseExercise.Sets.cs) 从同一套目录读取 CSV、加载真实 Bundle、检查 Lua 函数。即使脚本摘要正确，语法错误仍会阻止三组一起切换。离线恢复时若当前文件被等长替换，管理器通过摘要校验识别损坏并尝试恢复上一套。

#### preview.1 单组更新与 Lua 补丁

[打开交互图](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html) · [正常换版](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#upgrade) · [文件校验失败](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#digest) · [Lua 语法错误](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#syntax)

[![GGFramework 热更新架构，从编辑器分组构建、内容发布、客户端下载校验、磁盘快照选择，到 Lua 虚拟机切换和业务调用](../images/hot-update-architecture.png)](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html)

**磁盘版本和运行中的 Lua 虚拟机分别切换。** [UpdateClient](https://github.com/gonglei007/GGFramework-GGResource/blob/main/HotUpdate/Runtime/UpdateClient.cs) 校验暂存文件后按组选择快照。[LuaPatchSession](https://github.com/gonglei007/GGFramework-GGResource/blob/main/Lua/Runtime/LuaPatches.cs) 在候选虚拟机成功加载补丁并通过函数检查后才替换旧实例。

Demo 的 [ReleaseExercise](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/Assets/FrameworkShowcase/HotUpdate/ReleaseExercise.cs) 用两种故障验证这条边界。v3 的摘要错误会阻止文件安装。语法错误用例单独加载本地候选脚本，原虚拟机仍能执行 v2，`Grant(7)` 返回 14。若项目要求语法错误也阻止磁盘切换，可在 `UpdateOptions.ValidateContent` 中预检暂存脚本。虚拟机加载失败不会自动回滚已选中的文件快照。

[安装与发布指南](https://github.com/gonglei007/GGFramework-GGResource/blob/main/documents/hot-update.md) · [Demo 热更验证](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/hot-release.md) · [Android 真机验证流程](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/android-regression.md)

---

## 2. Phase 2 接线进度（已完成）

粗实线 = 已接线（UPM git URL 引用 Core `#v0.1.1` 并删除本地副本）。**5 个消费方全部接线完成**，基础类副本漂移已消除。

```mermaid
graph TD
    Core["GGFramework-Core<br/>tag v0.1.1"]

    GGResource["GGResource<br/>已接线 · 编译 exit 0"]
    GGNetwork["GGNetwork<br/>已接线 · EditMode 160/160"]
    GGUI["GGUI<br/>已接线 · EditMode 11/11"]
    GGUser["GGUser<br/>已接线 · EditMode 68/68"]
    Demo["Demo<br/>已接线 · 编译 exit 0"]

    GGResource ==>|UPM git URL| Core
    GGNetwork ==>|UPM git URL| Core
    GGUI ==>|UPM git URL| Core
    GGUser ==>|UPM git URL| Core
    Demo ==>|UPM git URL| Core
```

> Phase 2 的验证环境为 Unity 6000.3.13f1。当前工程和回归宿主的版本见[依赖图与版本矩阵](dependency-graph.md#3-unity-版本矩阵)。详见 [整体技术方案](technical-solution.md) §6.1。

---

## 3. Core 单一源引用约束（CS0012 防线）

`Singleton<>` 派生类型的程序集**必须直接引用** `GGFramework.Core.Runtime`——asmdef 引用**不具传递性**，主程序集引用了 Core，测试程序集仍需各自引用，否则编译报 **CS0012**。GGUser 试点中两个测试 asmdef 漏加引用即触发此错。

```mermaid
graph LR
    subgraph CorePkg["GGFramework-Core（UPM 包，仓库根即包根）"]
        CoreRuntime["GGFramework.Core.Runtime<br/>Singleton / CoroutineUtil / TaskSystem"]
        CoreTests["GGFramework.Core.Tests"]
        CoreTests --> CoreRuntime
    end

    subgraph Consumer["消费方工程（以 GGUser 为例）"]
        MainAsm["GGFramework.GGUser（主程序集）"]
        EditTests["Tests.EditMode"]
        PlayTests["Tests.PlayMode"]
    end

    MainAsm -->|直接引用| CoreRuntime
    EditTests -->|必须直接引用<br/>否则 CS0012| CoreRuntime
    PlayTests -->|必须直接引用<br/>否则 CS0012| CoreRuntime
```

**另一条约束（类型二义性）**：`Singleton`/`CoroutineUtil` 在全局命名空间，"引用 Core"与"删除本地同名副本"必须**同批原子完成**，否则两份同名类型并存导致二义性编译错误。

---

## 4. 图例约定

| 记号 | 含义 |
|---|---|
| 实线箭头 `-->` | 工程级依赖 / 引用（目标态或已实现） |
| 粗实线箭头 `==>` | 已接线的 UPM git URL 引用 |
| 虚线箭头 `-.->` | 待接线 / 现状源码拷贝（无声明、会漂移） |
| `subgraph` 分层 | 集成层 / 功能模块层 / 基础设施层 / 第三方依赖 |

> 现状与目标的**逐仓库拷贝关系图**（哪份源码被拷进哪个仓库）见 [dependency-graph.md](dependency-graph.md) §1–§2，此处不重复。

---

## 5. 图表格式与维护约定

每张图只维护一份源文件。交互式架构图以 GitHub Pages 页面为准，[热更新架构图](hot-update-architecture.html) 的 Markdown 预览从页面的「架构总览」视图导出，更新页面时同步截图。其余图表按下表选择载体。

| 载体 | 适用场景 | 位置约定 | 现状 |
|---|---|---|---|
| **mermaid**（内嵌 markdown 代码块） | 结构化、易随代码变动的图：类图 / 时序图 / 状态机 / 流程图 / 依赖图 | 直接写在 `README.md` 或 `architecture/*.md` 内，GitHub 原生渲染，零外部工具链 | Docs 分层架构/依赖图；GGUI UI 接口层类图 + 分层流程；GGResource 加载流程；GGNetwork HTTP/WebSocket/下载时序图 |
| **draw.io**（`.drawio` 源 + `.svg`/`.png` 导出） | 需自由布局/配色/图标、作为「架构海报」长期挂 README 的总览图 | 源文件放 `documents/diagrams/`（GGUser）或 `documents/TDD/`（GGNetwork），导出图放同目录或 `documents/exports/`，README 以图片引用 | GGUser 架构/登录-支付时序/状态机/渠道路由（8 图）；GGNetwork 架构 + TDD 流程（2 图） |

**选择原则**：

1. 新增**类图 / 时序图 / 状态机 / 依赖图**等结构化图，**优先 mermaid 内嵌**——改图即改文本、评审 diff 可读、无需 draw.io 工具链，且 GitHub/GGFramework-Docs 均原生渲染。
2. 需要**精细排版与视觉表达**的**总览海报**（如 GGUser 分层架构）用 **draw.io**，并同时提交 `.drawio` 源与导出图，README 只引用导出图（遵循 GGNetwork 既有约定）。
3. **每个模块 README 至少内嵌一张“最关键图”**供读者快速浏览：有接口抽象层的画类图（GGUI），有多方交互链路的画时序图（GGNetwork / GGUser），纯流程的画流程图（GGResource）。Core / Demo 为零依赖工具库与集成演示，复杂度不足以“必要”配图，维持纯文字 README。
4. 图必须**先核实真实源码结构再落笔**（类名/接口/继承/调用链），不得凭 README 旧描述或记忆作图，避免图与代码漂移。
