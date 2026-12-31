# GGFramework 整体技术方案

> 本文是 GGFramework 的**统领性技术方案（master technical solution）**：说明框架要解决什么问题、按什么原则设计、目标架构长什么样、各模块的技术定位、如何集成、如何从现状迁移到目标，以及配套的工程规范、测试/CI 策略与风险。
>
> 细节分散在下列文档，本文只做**整合与索引**，不重复展开：
> - 现状拓扑与结构问题：[整体架构概览](overview.md)
> - 依赖关系与版本矩阵：[模块依赖图与版本矩阵](dependency-graph.md)
> - 分层架构可视化：[GGFramework 架构图](architecture-diagram.md)
> - 拷贝集成与漂移实证：[源码拷贝集成与副本漂移](vendoring-drift.md)
> - 关键决策：[ADR-0001 Core 独立仓库](../adr/0001-core-独立仓库.md)、[ADR-0002 迁移路线](../adr/0002-vendoring-转-upm-迁移路线.md)、[ADR-0003 Phase 3 副本对齐](../adr/0003-phase3-改为副本对齐.md)

---

## 1. 目标与范围

### 1.1 框架定位

GGFramework 是面向 Unity 游戏客户端的一组**可插拔框架模块**：资源加载、网络、UI、用户系统各自独立成库，另有一个集成演示工程。设计意图是让具体游戏项目**按需引入其中若干模块**，而非全量绑定。

### 1.2 本方案要解决的核心问题

| # | 问题 | 后果 | 治理归属 |
|---|---|---|---|
| P1 | 模块间靠**源码拷贝（vendoring）**复用，无工程级依赖声明 | 68 组同名文件中 41 组已漂移；源头修复不传播（曾出现下游副本已修、源头反错的反向漂移） | §5 集成机制、§6 路线 |
| P2 | **命名空间不统一** | GGResource 在 `Loxodon.Framework.Bundles`、GGNetwork 混入 `GGFramework.GGTask`、Demo 全在全局命名空间 | §6 Phase 4 |
| P3 | **asmdef 分层不一致** | GGResource/GGUI 自有核心落在 `Assembly-CSharp`，无程序集边界，无法被稳定引用 | §6 Phase 4 |
| P4 | ~~**Unity 版本三分裂**~~（已解决） | 5 个工程已统一到 6000.3.13f1，单一环境可编译/测试全部仓库 | §7 规范 |
| P5 | **测试覆盖仍需分模块完善** | 已有共享 CI 和逐仓契约；真实 Unity 回归取决于相应的一次性 Windows runner | §8 测试与 CI |

### 1.3 范围边界

- **在范围内**：跨仓库的整体架构、集成机制、迁移路线、工程规范、测试/CI 策略。
- **不在范围内**：各模块**自身**的 API/接入细节——保留在各仓库 README（如 GGNetwork 的 `documents/quickstart.md`、`manual.md`）。本方案只给技术定位与对外契约。

---

## 2. 设计原则

1. **单一源（Single Source of Truth）**：共享基础类只有一个权威版本，消费方引用而非拷贝。架构文档同理，统一沉淀在 `GGFramework-Docs`。
2. **可插拔 / 低耦合**：模块之间尽量只依赖基础设施层（Core），功能模块之间不直接强绑定；第三方耦合隔离在各自模块内（含第三方耦合的共享类**不纳入 Core**，改以副本对齐治理，见 §6 Phase 3）。
3. **增量、可回退**：迁移分阶段推进，每阶段要么纯加法、要么原子替换，任一阶段都能独立回退（见 §6）。
4. **Unity 原生机制优先**：用 UPM git URL 而非 git submodule 共享代码；用 asmdef 而非目录约定划分程序集边界。
5. **版本锁定**：跨仓库引用锁定 tag（如 `#v0.1.1`），避免 `#branch` 带来的不可复现构建。

---

## 3. 目标架构（分层）

> 可视化见 [GGFramework 架构图](architecture-diagram.md)。此处给分层职责与依赖方向。

```
┌───────────────────────────────────────────────┐
│  集成 / 消费层    Demo、各具体游戏项目            │  ← 组合所需模块
├───────────────────────────────────────────────┤
│  功能模块层       GGResource · GGNetwork ·        │  ← 各自独立、可插拔
│                   GGUI · GGUser · GGAudio         │
│                   GGRendering · GGClient · GGData │
├───────────────────────────────────────────────┤
│  基础设施层       GGFramework-Core                │  ← 共享基础类单一源
│                   Singleton / CoroutineUtil /     │
│                   TaskSystem                       │
├───────────────────────────────────────────────┤
│  第三方依赖       NGUI · Loxodon · SimpleJson      │  ← 完整工程依赖示例
│                   BestHTTP（可选）                 │
└───────────────────────────────────────────────┘
```

**依赖方向**：上层组合下层能力。需要共享基础设施的包通过 UPM 引用 Core，跨模块调用经宿主或独立适配包接入。完整工程与独立包可有不同的第三方依赖，具体以[依赖图和版本矩阵](dependency-graph.md)为准。Phase 3 的历史副本治理见 [ADR-0003](../adr/0003-phase3-改为副本对齐.md)。

---

## 4. 模块技术方案

各模块的职责和开发者入口见[仓库索引](../README.md#模块仓库索引)，程序集、宿主和第三方依赖以对应模块的接入文档为准。[版本矩阵与测试契约](dependency-graph.md#3-unity-版本矩阵)集中维护当前版本及验证入口。

### 客户端启动接线指南

先按[模块依赖与职责](dependency-graph.md#ggclient-模块依赖与职责)选包，再沿[客户端全生命周期](architecture-diagram.md#ggclient-客户端全生命周期)核对启动、交接和退出。已有启动流程的项目可以直接看[运行期资源作用域](#运行期资源作用域)。

Demo 的 **Play Showcase** 和 Windows Player 默认打开 `ClientStartup.unity`。宿主读取 `StartupSettings.json`，按所选模式注册阶段。两条路径都会检查本地资源、执行更新并加载数据，最后预加载大厅资源并初始化大厅。[Demo 启动配置与操作](https://github.com/gonglei007/GGFramework-Demo/blob/ca561116681d09bef9e30c1779c9a6175a71148d/documents/client-startup-showcase.md)

| 路径 | 宿主接线 | 大厅收到的资源 |
| --- | --- | --- |
| 离线 | 单机启动只需 Core 和 ClientStartup。Demo 保留回环更新示例，跳过游戏服认证。 | 启动数据和预加载资源 |
| 联机 | 在数据加载后、预加载大厅资源前注册 `GameServerStartup.CreateStage`。宿主提供渠道票据、会话工厂和认证传输。Demo 使用 GGNetwork 认证适配。 | 相同的启动资源，另加已登录的 `GameServerSession` |

#### 启动时序与大厅交接

<p align="center">
  <a href="../images/ggclient/startup-sequence.png"><img src="../images/ggclient/startup-sequence.png" width="560" alt="宿主、StartupFlow 与业务阶段的调用顺序，成功交接与失败、取消后的重试路径"></a>
</p>

[高清 PNG](../images/ggclient/startup-sequence.png) · [SVG 源图](../images/ggclient/startup-sequence.svg) · [启动依赖与分支图](dependency-graph.md#clientstartup-的依赖与启动流程)

1. **登记资源**　在 Unity 主线程调用 `RunAsync()`。每个阶段用 `context.TryOwn(resource)` 登记临时资源，需要交给大厅的项目传入 `transferOnSuccess: true`。
2. **处理失败和取消**　阶段失败或调用 `Cancel()` 时清理本次资源。异步操作使用 `context.CancellationToken`，写回前检查 `context.IsCurrent`。重试时重新调用 `RunAsync()`，从第一个阶段开始。
3. **领取交接**　检查 `result.State` 和请求归属，再调用 `flow.TryTakeHandoff(result, out var handoff)`。只有当前尝试成功且有保留资源时才能领取一次。没有保留项时返回 `false`，启动仍可成功。
4. **移交释放责任**　加载大厅失败时由宿主释放已领取的交接。成功后，大厅把交接登记到 `client.SessionContext.Own(handoff)`，联机时用已有会话读取受保护资料。[资源交接 API](https://github.com/gonglei007/GGFramework-GGClient/blob/4b84d6ddfefe2c239acc52d306bac79eed278de3/ClientStartup/README.md#启动资源与大厅交接)

#### 运行期资源作用域

大厅在 ClientRuntime 中依次注册资源、界面与网络模块。根、模块与会话由 `GameClient` 管理。业务通过 `IClientContext` 借用上下文，可独立释放自己用 `CreateChild` 创建的子作用域。

<p align="center">
  <a href="../images/ggclient/runtime-scopes.png"><img src="../images/ggclient/runtime-scopes.png" width="560" alt="根下的模块与账号会话，以及会话下相互独立的场景、页面和单局作用域"></a>
</p>

[高清 PNG](../images/ggclient/runtime-scopes.png) · [SVG 源图](../images/ggclient/runtime-scopes.svg) · [运行期接入](https://github.com/gonglei007/GGFramework-GGClient#运行期资源作用域)

- **切页、切场与结算**　页面、场景和单局可以分别结束。切页释放旧页句柄。ClientFlow 在候选场景准备成功前保留旧场景。[星轨挑战](dependency-graph.md#i6-01-星轨挑战)在结算或退出时释放本局资源。
- **恢复与换号**　ClientRecovery 在当前会话内合并恢复请求。资料读取遇到 503 可有限重试，认证失效时由 GGUser 和宿主处理重新登录。换号先尝试登出，再调用 `ReplaceSession()` 结束旧会话，保留全局模块。
- **退出**　调用 `Stop()` 结束会话并逆序清理客户端模块。单项释放异常不会阻止后续清理。[Demo 操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/client-startup-showcase.md#运行切场与恢复)

#### 在 Demo 中验证

在[四类资源作用域](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/documents/client-startup-showcase.md#四类资源作用域)中，宿主通过 `IClientContext.Own` 登记 Groups 句柄。资源模块与客户端一起退出，换账号时 `GameClient.SessionContext` 切换到新会话。GGUI 可见页使用会话子作用域，场景通过 `FlowStage.Context` 借用候选作用域。准备成功后候选成为当前场景，失败或取消时原场景保持可用。当前页、当前会话和全局模块共用一枚徽标。进入训练场后徽标持有数为 4，准备下一场景时为 5，失败后恢复到 4，退出账号并留在大厅后为 3。[操作和测试记录](https://github.com/gonglei007/GGFramework-Demo/blob/f5d3a9b5ee4392d4401a6b55e33e6184e1395d17/documents/showcase-verification.md#i1-05-四类资源作用域)

[联机大厅](https://github.com/gonglei007/GGFramework-Demo/blob/47296372546d7825a0252a8b9f8ba48a555a7d85/documents/client-startup-showcase.md#联机恢复)把前台恢复和 WebSocket 断线交给同一个 ClientRecovery。会话通过验证后，健康连接保留已有订阅，新连接重新订阅。客户端用最后确认的序号补拉遗漏变更。刷新被拒后停止恢复，等待用户登录。普通资料读取使用独立的重试任务，避免与整条联机恢复混用结果。离线启动跳过上述步骤。

单独调试时，Editor 从 **GGFramework → Demo → Modules** 打开 **Play Feature Lobby** 或 **Play UGUI Sample**。Windows Player 对应 `--showcase-lobby` 和 `--ugui`。功能大厅保留各模块体验页，UGUI 的 **Back to startup** 返回默认启动场景。

#### 历史回归记录

Demo [`b3b91c9`](https://github.com/gonglei007/GGFramework-Demo/commit/b3b91c9ea3863b1fd7286ac7bb6f7012560945e4) 将 Runtime、Flow 和 Recovery 切换到各自的 `0.1.0-preview.1` 标签后，远端 Unity Regression **11/11 阶段通过**，Editor 和 Windows x64 Mono Player 的启动与运行期断言各 **33/33**。两端均验证了离线启动、联机大厅接管会话、旧回调隔离、切场回退、503 重试和换账号清理。[GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709) · [实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709/job/151409379436) · [Demo 验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/7313db09d2b115728aa680d85155b3d200ab0004/documents/showcase-verification.md#ggclient-运行期标签切换远端-unity-regression)

Demo `797f11c` 在 Unity `6000.7.0f1` 的远端回归 **11/11 阶段通过**，Editor 与 Windows x64 Mono Player 的启动和运行期断言各 **33/33**。两端均验证了初始化失败回滚、重启后隔离旧回调、挂起恢复、切场失败保留原场景、资料请求收到 HTTP 503 后复用交接会话重试一次成功，以及换账号时释放旧会话和场景并保留全局服务。[GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375) · [实际 Unity 作业](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375/job/151349859489) · [Demo 验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/70129401183b77763ca95d87c97970f0cf294e4e/documents/showcase-verification.md#ggclient-运行期远端-unity-regression)

Demo `3bd235c` 的远端回归 **11/11 阶段通过**，Editor 和 Windows Player 启动断言各 **25/25**，独立大厅冒烟分别为 **119/119** 和 **118/118**，Player 独立 UGUI **14/14**。[GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49128583320) · [验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/ca561116681d09bef9e30c1779c9a6175a71148d/documents/showcase-verification.md#远端-unity-regression)

> 说明：GGUI 全仓 539 个 `.cs` 中，绝大多数属 `Assets/LocalPackages` 下的第三方包，项目自身可维护源码仅约 45 个（`Assets/Scripts` + `Demo/Scripts/Demo.cs`）。审查/改动应只针对自有源码，排除 LocalPackages、`.meta`、`Library/Temp/obj`。

### 4.1 Core 内部结构（单一源）

Core 是 UPM 包，**仓库根即包根**（无需 `?path=`），包名 `com.gonglei.ggframework.core`：

- `Runtime/GGFramework.Core.Runtime.asmdef`：`Singleton.cs`（含非泛型 `SingletonLifetime.IsQuitting`，修复泛型静态字段幽灵对象问题）、`CoroutineUtil.cs`、`TaskSystem.cs`。
- `Tests/GGFramework.Core.Tests.asmdef`：结构 / Singleton 退出期 / GTask 线程三类 EditMode 用例。
- `.meta` 承载稳定 GUID，**必须入库**（UPM 包的一部分，切勿 .gitignore）。

---

## 5. 集成机制：现状 → 目标

### 5.1 现状——源码拷贝（vendoring）

模块间**没有任何工程级依赖声明**（无跨模块 UPM 引用、无跨模块 asmdef 引用），"复用"靠把源码文件直接拷进另一个仓库。拷贝范围与漂移清单见 [vendoring-drift.md](vendoring-drift.md)。

### 5.2 目标——UPM git URL 单一源

以 Core 为起点，把共享基础类收敛为单一源包，消费方经 UPM git URL 引用并**删除本地副本**：

```json
"com.gonglei.ggframework.core": "https://github.com/gonglei007/GGFramework-Core.git#v0.1.1"
```

### 5.3 两条硬性约束（务必遵守）

1. **类型二义性**：`Singleton`/`CoroutineUtil` 在**全局命名空间**。"引用 Core"与"删除本地同名副本"必须**同批原子完成**，否则工程同时存在两份同名类型 → 编译期二义性错误。
2. **asmdef 引用不具传递性**：任何用到 `Singleton<>` 派生类型的程序集（**包括测试程序集**）都必须**直接**引用 `GGFramework.Core.Runtime`，否则报 **CS0012**（`The type 'Singleton<>' is defined in an assembly that is not referenced`）。GGUser 试点中正是两个测试 asmdef 漏加引用导致 EditMode 首跑失败，补引用后 68/68 全绿。

---

## 6. 迁移路线（Phase 0–4）

> 决策依据与取舍见 [ADR-0002](../adr/0002-vendoring-转-upm-迁移路线.md)（Phase 0–2、4）与 [ADR-0003](../adr/0003-phase3-改为副本对齐.md)（Phase 3 改为副本对齐）。下表记录各阶段的实施结果。后续 GZip 与日志迁移见[当前工具归属](vendoring-drift.md#2-拷贝范围)。

| 阶段 | 内容 | 状态 |
|---|---|---|
| **Phase 0** | 缺陷修复（GGResource `GetAssets<T>` 恒真、`loadingList` 空引用、`DestroyObject` KeyNotFound；GGUser `SaveUID/LoadUID` 句柄泄漏；GGNetwork `Encode` 超 16MB 静默截断）+ 工程卫生（`.gitignore` 统一 + `git rm --cached`） | 已完成 |
| **Phase 1** | 抽出 `GGFramework-Core`（零第三方依赖的 `Singleton`/`CoroutineUtil`/`TaskSystem` + EditMode 测试）；纯加法、不参与任何现有工程编译 | 已完成（tag `v0.1.0` commit `0d4f009`；后热修 `Singleton` 补 `Application.isPlaying` 守卫升 `v0.1.1` commit `a5395876`） |
| **Phase 2** | 接线消费方：`manifest` 引用 Core + asmdef 加引用 + 删本地副本 + 回归测试，逐仓库原子进行 | **已完成**：5 消费方全部接线到 Core `v0.1.1`（GGResource `ec7dfc9`、GGUI `1c0b631`、GGNetwork `c439bf2`、GGUser `c77b466`、Demo `107ffe3`），各仓 batchmode 编译/EditMode 测试全绿并已推送 |
| **Phase 3** | 含第三方耦合的共享类（`GameDebugger`/`ZipUtil`/`UIAdaptor`/`LogAdaptor`）：因 UPM 包无法引用工程内第三方，**不纳入 Core、改为副本对齐**——`UIAdaptor` P0 回填、`GameDebugger` 对齐 canonical（Demo 保留有意禁用），`ZipUtil`/`LogAdaptor` 已一致 | **已完成**（副本对齐，详见 [ADR-0003](../adr/0003-phase3-改为副本对齐.md)；GGNetwork `407cfb0`、GGUI `e3af9ea`、Demo `df3c415`） |
| **Phase 4** | 收敛命名空间到 `GGFramework.*`；完善模块程序集边界和测试覆盖 | 持续演进，已有共享 CI，见 §8 |

### 6.1 Phase 2 逐仓库接线的标准动作

对每个消费方，在**同一批改动内**完成：

1. `manifest.json` 增加 Core 依赖（锁定 tag）。
2. **删除**本地 `Scripts/Dependency/Utils` 下的 `Singleton.cs`/`CoroutineUtil.cs`/`TaskSystem.cs` 副本（含 `.meta`）。
3. 主 asmdef **及所有测试 asmdef** 增加对 `GGFramework.Core.Runtime` 的引用（见 §5.3 约束 2）。
4. 在**匹配 Unity 版本**的环境编译 + 跑该仓库测试验证无回归。

> **验证前提（已满足）**：5 个工程已统一到 Unity 6000.3.13f1，本机即可对全部仓库真实编译/测试。Phase 2 各仓接线均在 batchmode 编译（exit 0、无 error CS）或 EditMode 测试全绿后才推送，不存在"本机无法验证的破坏性改动"。

---

## 7. 工程规范

### 7.1 仓库拓扑

- 工作区根 `d:\Works\GGFramework` **不是 Git 仓库**、无 `.gitmodules`；每个模块是**彼此独立的 Git 仓库**，须分别执行 Git 命令（推荐 `git -C <仓库绝对路径> <命令>`）。
- 远程统一为 `git@github.com:gonglei007/GGFramework-<名称>.git`。
- 各框架模块、Demo 和 Docs 的默认分支均为 `main`。执行批量任务时以各仓的实际检出为准。

### 7.2 版本矩阵（详见 [dependency-graph.md](dependency-graph.md) §3）

| 仓库 | Unity 版本 | 默认分支 |
|---|---|---|
| Core | 回归宿主 6000.7.0f1；包声明 2021.3+ | main |
| GGResource / GGNetwork / GGUI | 6000.7.0f1 | main |
| GGUser | 6000.7.0f1 | main |
| GGRendering | Effects 回归宿主 6000.7.0f1；包声明 6000.3+ | main |
| GGAudio | 独立 UPM 包声明 2021.3+，空宿主 Play Mode 使用 6000.7.0f1 | main |
| GGData | Config、Persistence、SecureStorage 声明 2021.3+，Validation 三包回归使用 6000.7.0f1 | main |
| GGClient | ClientRuntime 最低 6000.3.13f1，ClientStartup、ClientFlow 和 ClientRecovery 最低 6000.7，组合验证使用 6000.7.0f1 | main |
| Demo | 6000.7.0f1 | main |

### 7.3 生成物治理

- `.gitignore` 位于各**仓库根**（非 Unity 工程子目录），统一忽略 `*.csproj`、`*.sln`、`UserSettings/`、`.qoder/`。
- 这些生成物**早于忽略规则被提交**，补规则后必须再 `git rm --cached <精确路径>`（保留磁盘文件、可逆）才能真正解除跟踪。
- **例外**：Core 包仓库的 `.meta` 承载 GUID，是包的一部分，**必须入库**。

### 7.4 提交规范

提交信息遵循 **conventional commits 前缀 + 中文描述**（如 `refactor(deps): GGUser 改用 GGFramework.Core 单一源，移除本地副本`）。

---

## 8. 测试与 CI 策略

### 8.1 测试现状

GGClient 的独立包测试覆盖流程执行、失败、重试、取消和释放。Demo 契约另有启动流程的 Editor 与 Windows Player 阶段。各模块的测试入口、契约和验收记录见[测试与 CI 现状](dependency-graph.md#4-测试与-ci-现状)。

选择 Unity 版本时，先对照[六种安装组合与最低版本实测](../roadmap/package-status.md#ggclient-独立安装验收)。只用 Core 和 ClientRuntime 运行时，已验证 Unity `6000.3.13f1`。加入启动、切场或恢复包时使用 `6000.7.0f1`，与 Demo 一致。

### 8.2 UPM 包测试的 testables 约束

Core 包内 `Tests/` 属 UPM 包测试，**消费工程须在 `manifest.json` 的 `testables` 中声明本包**才会被编译/运行：

```json
"testables": ["com.gonglei.ggframework.core"]
```

否则 `-runTests` 会得到 `total=0` 但 `result="Passed"` 的**假通过**。

### 8.3 CI 策略（Phase 4）

在已激活对应 Unity 版本的 Windows 工作机上，从已审查的 Demo 仓库根目录运行[共享启动器](https://github.com/gonglei007/GGFramework-Demo/blob/main/tools/ci/Start-OneShotRunner.ps1)。按[一次性 Windows runner 使用说明](https://github.com/gonglei007/GGFramework-Demo/blob/main/tools/ci/README.md#ci-触发与-runner-启动)先用 `./tools/ci/Start-OneShotRunner.ps1 -ShowPaths` 查看目录。启动时传入目标仓库名与该仓库的完整提交 SHA，每次重跑都需新的 runner。

启动器默认在 SSD 上为每次运行隔离工作目录和临时文件，同一根目录复用 UPM 缓存。用 `-RunnerRoot` 自选根目录，或用 `-UpmCacheRoot` 单独指定缓存。无法确认默认位置为 SSD 时，显式指定可信的本地根目录。

作业启动后，工作流按下表加载测试脚本。更新工作机上的启动器不会更改这些固定引用。

| 目标仓库 | Unity 作业使用的执行器 |
| --- | --- |
| Core、GGResource、GGNetwork、GGUI、GGUser | [Demo `285e4c5`](https://github.com/gonglei007/GGFramework-Demo/tree/285e4c50eb0d8df8690527396999ea7cc7ee8d45/tools/ci) |
| GGRendering | [Demo `654ddfa`](https://github.com/gonglei007/GGFramework-Demo/tree/654ddfaef078c62dec98c21e9ee4e497e08e1ef9/tools/ci) |
| GGAudio | [Demo `4fcb686`](https://github.com/gonglei007/GGFramework-Demo/tree/4fcb6865db452940849c800cedc7117db48ed819/tools/ci) |
| GGData | [Demo `d7df814`](https://github.com/gonglei007/GGFramework-Demo/tree/d7df814badcafa1297f0e7b5679bde265845ff37/tools/ci) |
| Demo | [随 Demo 提交检出的脚本](https://github.com/gonglei007/GGFramework-Demo/tree/main/tools/ci) |

在 GitHub Actions 中核对目标 SHA 的实际 Unity 作业和上传的 `results.json`。契约检查单独通过时，Unity 仍可能在排队。使用默认 SSD 目录的 [Demo `4fcb686` 回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/50591817308)通过了全部 11 个阶段。

---

## 9. 风险与未决事项

| 风险 / 未决项 | 说明 | 缓解 |
|---|---|---|
| ~~**本机无法验证多数仓库**~~（已消除） | 5 工程已统一到 6000.3.13f1，本机可真实编译/测试全部仓库 | Phase 2 各仓均经 batchmode 编译/测试验证后推送 |
| ~~**Demo 接 Core 兼容性**~~（已消除） | Demo 已升级到 6000.3.13f1（≥ Core `unity:2021.3` 下限）并完成接线 | Demo `TaskSystem` 从全局命名空间迁到 `using GGFramework.GGTask`，编译 exit 0 |
| ~~**Phase 3 类合并成本**~~（已处置） | `GameDebugger`×3 版本差异大 | 勘察确认 UPM 包无法引用工程内第三方，改为**副本对齐**：GGUI/Demo 对齐 canonical（Demo 保留有意禁用）、`UIAdaptor` P0 回填，详见 [ADR-0003](../adr/0003-phase3-改为副本对齐.md) |
| **命名空间收敛的破坏性** | Phase 4 改命名空间会影响所有引用点 | 放在最后、分模块推进，每次配回归测试 |
| **文档漂移** | 多仓库文档若各写一份会重演代码漂移 | 跨仓库内容只在 `GGFramework-Docs` 写一份，模块 README 链接回这里 |

---

## 10. 附：关键事实速查

- Core：包名 `com.gonglei.ggframework.core`，仓库根即包根；tag `v0.1.0`(commit `0d4f009`) → `v0.1.1`(commit `a5395876`，热修 `Singleton` 补 `Application.isPlaying` 守卫）。
- Phase 2 全量接线（均锁 Core `#v0.1.1`，已推送）：GGResource `ec7dfc9`、GGUI `1c0b631`（master）、GGNetwork `c439bf2`、GGUser `c77b466`、Demo `107ffe3`。
- Phase 3 副本对齐（已完成，详见 ADR-0003）：`UIAdaptor` P0 回填 GGNetwork `407cfb0`、`GameDebugger` GGUI 对齐 canonical `e3af9ea`、Demo 清理+保留禁用 `df3c415`；`ZipUtil`/`LogAdaptor` 核对已一致。含第三方耦合的类**不纳入 Core**（UPM 包无法引用工程内第三方）。
- 单一源引用写法：`"com.gonglei.ggframework.core": "https://github.com/gonglei007/GGFramework-Core.git#v0.1.1"`。
- 两条硬约束：全局命名空间类型的**二义性**（引用+删副本同批）、asmdef 引用**不具传递性**（测试程序集也要直接引用 Core.Runtime）。
- Demo 特例：其 `TaskSystem` 副本原在**全局命名空间**，Core 版在 `GGFramework.GGTask`，故删副本后 5 个调用文件须补 `using GGFramework.GGTask;`；Demo 零 asmdef，靠 Core.Runtime 的 `autoReferenced` 被 `Assembly-CSharp` 自动引用。
