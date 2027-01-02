# GGFramework 架构图

[客户端全生命周期](#ggclient-客户端全生命周期) · [模块交接与依赖图](../architecture/runtime-paths.md#模块之间如何交接资源) · [本轮升级与验收](../roadmap/module-boundaries-verification.md)

> 本文用可视化图呈现 GGFramework 的**分层架构**、**Phase 2 接线进度（已完成）**与 **Core 单一源引用约束**。
> 现状 / 目标的**逐仓库依赖图**与版本矩阵见 [模块依赖图与版本矩阵](dependency-graph.md)；文字方案见 [整体技术方案](technical-solution.md)。

> [运行时所有权与迟到回调](runtime-paths.md#谁能结束一次操作) · [四项 P0 验收](../roadmap/p0-lifecycle-verification.md)

---

## 1. 分层架构总览（目标态）

竖图上半部分按层展示职责，底部箭头从使用方指向依赖包。应用层的 Demo 或游戏项目按需组合功能模块，由宿主或专用适配包连接各模块。模块按需复用 Core，例如 GGClient 使用代次令牌，GGRendering Effects 使用对象池。GGAudio 和 GGData 的独立包可脱离 Core 使用。

<p align="center">
  <a href="../images/ggframework-architecture-mobile.png"><img src="../images/ggframework-architecture-mobile.png" width="540" alt="GGFramework 竖版总体架构图，离线用 Core 和 ClientStartup 启动，联机挂载 GGUser 后将会话交给大厅"></a>
</p>

[查看高清竖图](../images/ggframework-architecture-mobile.png) · [SVG 源文件](../images/ggframework-architecture-mobile.svg) · [打开完整交互式架构图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html)

<details>
<summary>展开模块连线与第三方依赖</summary>

下图的集成层对应竖图的应用层。第三方依赖来自完整工程，独立包的依赖以[版本矩阵](dependency-graph.md)和各包清单为准。

```mermaid
graph TD
    subgraph L4["集成 / 消费层"]
        Demo["Demo<br/>集成演示工程"]
        Game["具体游戏项目"]
    end

    subgraph L3["功能模块层（可插拔）"]
        GGResource["GGResource<br/>资源 / AssetBundle"]
        HotEditor["GGHotUpdate.Editor<br/>ReleasePublisher"]
        Hot["GGHotUpdate<br/>HotUpdateManager"]
        Store["GGResource Version Store"]
        GGNetwork["GGNetwork<br/>HTTP / WS / Download / HttpDNS"]
        Transport["GGNetwork Transport<br/>RangeTransport"]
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

    Demo --> Hot
    HotEditor --> Hot
    Hot -->|"续传"| Transport
    Hot -->|"版本存储"| Store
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

</details>

### GGClient 客户端全生命周期

这条路径展示 Demo 如何组合 GGClient 的四个包。先看大厅从哪里拿到资源，再看离开关卡、切换账号和退出游戏时各自释放什么。

<p align="center">
  <a href="../images/ggclient/client-lifecycle.png"><img src="../images/ggclient/client-lifecycle.png" width="560" alt="GGClient 全生命周期，离线与联机汇合到大厅，运行期支持闯关、恢复和账号切换"></a>
</p>

[高清 PNG](../images/ggclient/client-lifecycle.png) · [SVG 源图](../images/ggclient/client-lifecycle.svg) · [模块依赖与职责](dependency-graph.md#ggclient-模块依赖与职责)

| 沿图追踪 | 谁决定下一步 | 可以在 Demo 中观察什么 |
| --- | --- | --- |
| 启动 → 大厅 | ClientStartup 按宿主注册的顺序运行阶段。宿主领取成功尝试的资源。 | [离线与联机](dependency-graph.md#单机与联机接入)进入同一大厅，联机时额外交接 GGUser 会话。 |
| 大厅 → 游戏 | ClientRuntime 管理会话。使用 ClientFlow 切场时，宿主在候选场景准备成功后再切换。 | [场景切换与回滚](dependency-graph.md#场景切换与回滚)中，准备失败仍可使用原场景。 |
| 断线 → 续玩 | ClientRecovery 合并同一会话的恢复请求，宿主验证会话、恢复订阅并补拉遗漏数据。 | [星轨续玩](dependency-graph.md#i6-02-星轨续玩)中，恢复成功后沿用当前关卡和分数。 |
| 换号或退出 | 换号结束旧会话，退出还会停止全局模块。 | 对照[运行期资源作用域](technical-solution.md#运行期资源作用域)，检查旧账号的资源和订阅是否释放。 |

[启动接线指南](technical-solution.md#客户端启动接线指南)也列出了独立功能大厅和 UGUI 的调试入口。

> 现行版本与包级连线见[依赖图和版本矩阵](dependency-graph.md)。下方 §2 保留当时统一接入 Core `v0.1.1` 的五个消费方及验证结果。

---

### 热更新与 Lua 补丁

#### preview.17 可选代码运行时

[启动与事故回退演练](../guides/hot-update/17-production.md)覆盖启动交接、首屏判坏、定向回退、独立清理和跨进程追踪。

<a id="preview16-可选代码运行时"></a>

[停发、启动与回退演练](../guides/hot-update/16-production.md)说明暂停放量后断网重启、独立续签、启动记账与跨组回退。

<a id="preview15-可选代码运行时"></a>

[发布、启动和回退演练](../guides/hot-update/15-production.md)覆盖晋升时复验、恢复旧版本并保留队列，以及 CDN 公开前后的校验。

<a id="preview14-可选代码运行时"></a>

[回退预检和放量演练](../guides/hot-update/14-production.md)说明严格回退条件、候选修复、确认超时和镜像抽检。

[发布隔离和故障处置](../guides/hot-update/13-production.md)覆盖旧安装根迁移、稳定版授权续签、不可逆加载失败与整体恢复。

[四个 UPM 版本标签与接入指南](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/documents/runtime-adapters.md) · [Demo 的三模式验证](https://github.com/gonglei007/GGFramework-Demo/tree/4c83f259207086753b866bb2ab3844cde71e70f8/tools/runtime-matrix)

[ToLua 即时激活](hot-update-architecture.html#tolua) · [HybridCLR 跨进程回滚](hot-update-architecture.html#hybrid) · [纯资源更新](hot-update-architecture.html#assets)

```mermaid
flowchart TD
  A["主包指定运行时、兼容 ID、激活策略"] --> B["校验签名与版本集"]
  B --> K["核对本地版本身份并续签稳定版"]
  K --> C["统一计划、下载和文件校验"]
  C --> L{"需要回退预检且未通过？"}
  L -->|是| M["阻止换版，排查授权和存储"]
  L -->|否| D{"主包选配"}
  D -->|None| E["配置与 Bundle"]
  D -->|ToLua| F["配置、Bundle 与独立 VM"]
  D -->|HybridCLR 已有版本| G["保存待激活版本，当前整套不变"]
  G --> H["冷启动复验基线和候选后载入 AOT 元数据与 DLL"]
  E --> I["整套业务预检与主记录提交"]
  F --> I
  H --> I
  I --> J["业务接管，记录 StartupAttemptId"]
```

运行时随主包构建选择。已签名的候选与稳定版必须匹配相同的主包兼容 ID 和激活方式。HybridCLR 社区版的首装可在尚未加载旧 DLL 的进程中执行。已挂载旧代码时，升级和回滚都需要新的进程。任何一组失败都不能单独推进配置或资源。图为开发版示意，旧版岗位手册和发布记录保留原版本范围。

##### preview.17 首屏确认与回退

宿主从 `Active.StartupAttemptId` 取得本次启动标识。首屏判坏针对这一次启动，运维回退则指定版本和操作 ID。两条路径都由 [HotUpdateManager](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/HotUpdate/Runtime/HotUpdateManager.cs#L708) 处理。

```mermaid
flowchart TD
  A["业务接管当前启动"] --> B{"首屏结果"}
  B -->|通过| C["ConfirmHealthy"]
  C -.->|空闲时单独调度| D["CleanRetiredAsync"]
  B -->|主动取消| E["AbandonStartup"]
  B -->|确认业务故障| F["ReportUnhealthyAndRollbackAsync<br/>启动 ID、原因"]
  F -->|Declined| G["检查启动 ID 和持久化状态"]
  F -->|RestartRequired| H["新进程复验上一版"]
  F -->|NoUsableRelease| I["停用并进入救援"]
  J["可信宿主收到定向回退指令"] --> K["RollbackToAsync<br/>预期版本、目标版本、操作 ID"]
  K -->|NextLaunch 或 RestartRequired| L["下次启动核对实际版本"]
  K -->|Installed 或 Current| M["核对活动版本及业务状态"]
  K -->|Declined| N["停止自动重试并排查冲突"]
```

- 受保护的启动在判坏时先隔离故障版本，再检查退路。重试定向回退须沿用原操作 ID。排队结果不能作为已恢复的证据。
- 宿主策略可变时，通过 `AuthorizationRevision` 提供单调修订号。用 [ReleaseEvent](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/HotUpdate/Runtime/ReleaseSafety.cs#L55) 的 `Channel`、`Platform`、`Version` 和 `StartupAttemptId` 关联同一次启动的事件。

[公开 API 快照](api/GGFramework.GGHotUpdate.txt) · [包版本与依赖核验](dependency-graph.md#preview17-架构与依赖核验) · [首屏判坏操作示例](../guides/hot-update/17-production.md#首屏判坏)

#### preview.10 启动救援与续签

[全量版本隔离](hot-update-architecture.html#packaged) · [未命中灰度仍续签](hot-update-architecture.html#renew) · [选择记录修复](hot-update-architecture.html#repair) · [Lua 超出执行预算](hot-update-architecture.html#budget)

[GGHotUpdate](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-v0.1.0-preview.10) 和 [GGHotUpdate.Editor](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-editor-v0.1.0-preview.10) 均指向 [GGResource fe774dc](https://github.com/gonglei007/GGFramework-GGResource/commit/fe774dcd30c834811e5b369133f3331c419489f3)。[Demo 283d1a9](https://github.com/gonglei007/GGFramework-Demo/commit/283d1a9d87ba852a46fe1e0d6cad4178007b4cf6) 通过 UPM 直接引用这两个标签。

运行时仅在可信在线决定和宿主策略允许时处理已隔离版本。新用户无可用历史版本时可用已签名包内基线恢复。双记录结构损坏可显式修复，临时读取异常应等待重试。安全日志损坏不允许通过替换选择记录恢复。

若历史健康的 v2 实际损坏而 v1 暂时不可读，安装 v3 时排除已证实损坏的 v2，保留 v1 指针。受保护的新候选尚未确认时延后清理退役安装。示意图仅模拟状态转换，发布依赖矩阵继续按 Demo 主线锁文件生成。

#### preview.9 稳定版与故障恢复

[GGHotUpdate](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-v0.1.0-preview.9) 和 [GGHotUpdate.Editor](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-editor-v0.1.0-preview.9) 均为 0.1.0-preview.9。[Demo](https://github.com/gonglei007/GGFramework-Demo/blob/695c62ea921f2a618f9636416bdd3b90eace88d0/documents/hot-release.md#upm-安装来源) 通过 UPM 直接引用两个标签。

稳定版和灰度版放在同一份签名授权中。未命中的新用户安装稳定版，已安装用户保留通过验证的运行时。临时读取失败时，从已提交的指针和健康记录识别回滚目标。Lua 候选虚拟机在提交选择记录前试算关键规则。

[灰度未命中](hot-update-architecture.html#stable) · [灰度命中](hot-update-architecture.html#canary) · [临时 I/O 后自救](hot-update-architecture.html#rescue) · [Lua 返回异常](hot-update-architecture.html#business)

若启用离线救援，宿主还可提供全量签名及对应包内内容。强制在线模式仍需通过在线检查。发布作业先上传内容，复核有效期后切换检查点与入口。客户端遇到同一镜像不同文件连续缺件时，将该镜像降级并保留探测机会。

#### preview.8 撤回与启动确认

[GGHotUpdate](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-v0.1.0-preview.8) 与 [GGHotUpdate.Editor](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-editor-v0.1.0-preview.8) 已发布 0.1.0-preview.8。[Demo 验收指南](https://github.com/gonglei007/GGFramework-Demo/blob/0bd04764f1eca8a49668400ed35e84ac1d365475/documents/hot-release.md#preview8-验收)使用两个 Git 标签，均锁定到 `91a73f2`。升级前请按[生产保护手册](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-v0.1.0-preview.8/documents/protected-release.md#preview8-上线与故障恢复)核对历史发布记录。

发布工具采用独立签名检查点。两个可变记录不一致时，发布工具停止普通发布，要求核对历史摘要。客户端下载期间不向已经恢复的旧版累计启动失败。

```mermaid
flowchart TD
    S[发布作业核对签名与累积撤回] --> G[保存不可变授权]
    G --> H[条件写入签名检查点]
    H --> P[条件切换公开入口]
    P --> A[客户端验签并更新内存禁用名单]
    A --> W{记录撤回意图}
    W -->|成功| J[提交主日志]
    W -->|失败| J
    J -->|失败| F[停止使用旧运行时并等待补写]
    J -->|成功| R[恢复允许的本地运行时]
    R --> B[旧版本暂停计数]
    B --> D[检查分组并下载候选]
    D -->|镜像故障| M[降低故障镜像优先级]
    M --> D
    D -->|全部校验通过| C[登记候选并构造隔离运行时]
    D -->|允许回退| O[重新登记可用旧版]
    C --> L[统一提交并移交大厅]
    O --> L
    L -->|首页和关键业务就绪| K[确认健康]
    L -->|外部取消或登录失败| E[放弃本次尝试]
    L -->|未确认退出| Q[下次启动按版本累计并隔离]
```

撤回意图或主日志至少一份写入成功才能跨进程记住撤回。两份都不可写时，要求每次启动联网的业务需事先设置 requireOnline。详见 [GGResource 生产保护手册](https://github.com/gonglei007/GGFramework-GGResource/blob/main/documents/protected-release.md)。

#### 发布配置与组合验收

[运行时与 Editor preview.9](https://github.com/gonglei007/GGFramework-GGResource/commit/79dbcf79ed9ba4ed2408f26563937f18264c497d) 已由 [Demo 合并提交](https://github.com/gonglei007/GGFramework-Demo/commit/695c62ea921f2a618f9636416bdd3b90eace88d0) 接入。场景、资源、推送的调用边界见[运行时交接图](runtime-paths.md)。[本轮验收](../roadmap/ownership-verification.md)分别给出升级回退和合并复验的版本。

#### preview.8 启动恢复与撤回

[HotUpdate 与 Editor](https://github.com/gonglei007/GGFramework-GGResource/tree/91a73f2018767203aa2a4f7c19806d921ebb4505) 同步为 preview.8。Demo 的 [Editor 发布配置](https://github.com/gonglei007/GGFramework-GGResource/blob/d869c8f184febe2f8f091a21d5a2dda0acb7cc30/documents/release-manager.md) 固定到 `d869c8f`。运行时处理撤回持久化、签名检查点与镜像切换，宿主在启动成功后确认健康。[Demo 接入与验收](https://github.com/gonglei007/GGFramework-Demo/blob/5a9d83aa5654d0bc0da3f8dcfacd8d9a9db61ccd/documents/hot-release.md) · [保护与故障恢复](https://github.com/gonglei007/GGFramework-GGResource/blob/91a73f2018767203aa2a4f7c19806d921ebb4505/documents/protected-release.md)

#### preview.7 启动恢复

历史记录中，[GGHotUpdate](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-v0.1.0-preview.7) 与 [GGHotUpdate.Editor](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-editor-v0.1.0-preview.7) 0.1.0-preview.7 已发布。[Demo 验收指南](https://github.com/gonglei007/GGFramework-Demo/blob/622c3666e7114c8f70765b2f5fccaa81176c8724/documents/hot-release.md#preview7-生产保护验证)使用两个 Git 标签，均锁定到 `a7ff7c0`。[升级与撤回手册](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-v0.1.0-preview.7/documents/protected-release.md#preview7-启动与恢复)说明 preview.6 安全日志迁移和离线边界。安装目录由选择记录引用，健康标识不代替内容完整性、授权和兼容性检查。

```mermaid
flowchart TD
    A["打开受保护根目录"] --> B{"有未提交的撤回决定吗"}
    B -->|有| C["校验并重放撤回，提交主日志"]
    C -->|失败| X["停止受保护启动，进入包内修复"]
    B -->|无| D["按版本累计上次未确认尝试"]
    C -->|成功| D
    D --> E["隔离达到阈值的版本，校验远端授权"]
    E -->|新增撤回| F["禁用版本，先写撤回意图再写主日志"]
    F -->|写入失败| X
    F -->|成功| G["复验本地选择和允许回退的副本"]
    E -->|可信授权| G
    E -->|传输超时或允许离线时命中过时边缘| G
    E -->|签名错误或序号冲突| X
    G --> H{"选择可执行的内容"}
    H -->|没有合规内容| X
    H -->|同一内容续签| I["原子替换授权，保留现有运行时"]
    H -->|新候选| J["记录候选的启动尝试，保留最近健康副本"]
    H -->|离线缓存| K["启动已复验的本地副本"]
    J --> L["初始化配置、Bundle、Lua 并提交"]
    L --> M{"业务启动结果"}
    K --> M
    I --> M
    M -->|就绪| N["ConfirmHealthy 只清除本版本失败记录"]
    M -->|用户取消或认证拒绝| O["AbandonStartup 放弃本次尝试"]
    M -->|未确认退出| A
```

- **提交前退出**　若 v2 工厂崩溃，下次先恢复 v1 不会重置 v2 失败记录。按默认阈值连续失败两次后，第三次禁止进入 v2 工厂。
- **连续换版**　v1 和 v2 依次确认。撤回 v2 时先复验 v1，再安装 v3。若 v3 也被隔离，仍可恢复未过期且未被撤回的 v1。若没有合规副本，宿主应提供修复页或包内安全版本。
- **离线边界**　旧边缘授权不能降低已见序号。仅在允许离线的业务里配置 RestoreOnStaleGrant。设备无法写入任何状态又断电时，应要求重新联网确认。撤回无法通知始终断网的设备。
- **验证分工**　GGResource 的跨进程测试覆盖工厂中断和 preview.6 日志迁移。Demo 在 Editor 和 Windows Player 分别要求 85 条 Release 断言。Android APK 静态检查、真机运行和真实 CDN 演练分别记录。

#### preview.6 受保护发布、撤回与启动确认

[preview.6](https://github.com/gonglei007/GGFramework-GGResource/releases/tag/hotupdate-v0.1.0-preview.6) 在统一激活流程外增加发布授权和启动保护。原有构造函数继续支持普通双向回滚。生产接入使用带 ReleaseProtection 的构造函数、独立持久根目录和 protected.json。下方 preview.5 双图仍描述基础提交过程。详见[接入与值班手册](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-v0.1.0-preview.6/documents/protected-release.md)和 [Demo 验收步骤](https://github.com/gonglei007/GGFramework-Demo/blob/ad572f9acc187cb2e098aae39096bf29c6e44512/documents/hot-release.md#preview6-生产保护验证)。

```mermaid
flowchart TD
    A[校验目标客户端与完整分组] --> B[签发绑定平台和渠道的授权]
    B --> C[按条件切换 protected.json]
    C --> D{签名、期限和序号有效吗}
    D -->|否| E[拒绝入口并上报]
    D -->|是| F[持久保存序号和累计撤回名单]
    F --> G[关闭已撤回运行时并复核本地授权]
    G --> H{命中灰度且版本可用吗}
    H -->|否| I[保留获准的健康内容或进入修复]
    H -->|是| J[统一下载与候选内容校验]
    J --> K[记录本次未确认启动]
    K --> L[构建隔离运行时并提交选择记录]
    L --> M{关键业务是否就绪}
    M -->|是| N[ConfirmHealthy 确认健康]
    M -->|异常退出| O{下次启动是否达到失败阈值}
    O -->|是| P[隔离该套并复验上一套]
    O -->|否| K
    P --> I
```

- **普通回滚**　允许切回仍受信任的上一套。线上回滚也应提高发布序号。
- **紧急撤回**　在新的授权中列出受影响的版本集 ID。已收到撤回的客户端在离线、旧备份和手动回滚路径中都拒绝这些版本。断网期间从未收到撤回的设备仍受已缓存授权的有效期约束。
- **连续启动失败**　默认两次未确认后，在下一次打开时隔离该套。业务明确正常中止时可调用 AbandonStartup。若无法找到健康内容，由宿主提供安全基础版本或修复页面。
- **验收**　检查回环签名、弱网和进程退出回归，再用可信作业输出的入口摘要逐镜像核验预发 CDN。在 Android 真机确认强杀重启、切网、低磁盘和 Lua 业务结果。APK 构建仅提供静态证据。

#### preview.5 候选安装与回滚持久化

preview.5 沿用 preview.4 的版本集和跨组提交模型。当线上版本集确认回退时，框架会补写选择记录，启动时回收未提交的候选目录，并区分下载停滞与持续传输。下方的[架构图](#统一热更新架构图)、[原理图](#热更新原理图)和[交互演示](#preview5-热更新交互演示)均对应 preview.5，旧图收在原理图后的历史对照中。

```mermaid
flowchart TD
    A[取得写租约并读取主记录和备份] --> B[回收未被引用的双标记候选目录]
    B --> C{当前版本可用吗}
    C -->|可用| D[运行当前版本]
    C -->|临时故障或拒绝授权| E[复验并临时运行上一套]
    E --> F{线上版本集与内存回退完全匹配吗}
    F -->|是| G[复用运行时并复查文件和授权]
    G --> H{主选择记录提交成功吗}
    H -->|是| I[清除仅内存状态并刷新备份]
    H -->|否| J[保留内存回退并向宿主报错]
    F -->|同一 ID 的清单不符| N[拒绝更新并保留内存回退]
    F -->|更新到其他版本| K[先写所有权和待提交标记]
    D -->|需要换版| K
    K --> L[统一下载并验证三组候选内容]
    L --> M[原子提交后切换整套运行时]
```

- **离线恢复**　暂时不能读取 v2 时，运行已复验的 v1。未收到线上确认前不覆盖原有选择。确定性内容损坏和无可用缓存的处理见下方启动恢复章节。
- **下载调度**　同摘要文件可以使用不同组的来源。401/403 终止本次更新并等待在途任务退出。载荷连续收到数据时刷新无进展计时，整次下载仍有独立期限。
- **验证入口**　[运行时与上传器规则](https://github.com/gonglei007/GGFramework-GGResource/blob/0bdfa6a34eec211c335ad8d1f3a677c0b143608b/documents/hot-update.md) · [Demo 可靠性用例](https://github.com/gonglei007/GGFramework-Demo/blob/0bb1825a8d1ba0c82c3640e1e9f337f88bf84945/documents/hot-release.md)

<a id="preview4-热更新交互演示"></a>

<a id="preview5-热更新交互演示"></a>

#### preview.13 热更新交互演示

[发布入口丢失](hot-update-architecture.html#checkpoint) · [镜像故障与下载中断](hot-update-architecture.html#standby) · [撤回意图写入失败](hot-update-architecture.html#withdrawal) · [两条写入路径都不可用](hot-update-architecture.html#blocked)

下方静态竖图记录 preview.5 的恢复模型，交互图保留这些场景。

<p align="center">
  <a href="https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html"><img src="../images/hot-update-mobile.png" width="540" alt="GGHotUpdate preview.5 启动恢复。临时回退时运行 v1、磁盘首选 v2，确认并提交后两者都为 v1"></a>
</p>

[查看高清竖图](../images/hot-update-mobile.png) · [SVG 源文件](../images/hot-update-mobile.svg)

[打开架构总览](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html) · [统一下载](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#download) · [跨组激活](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#upgrade) · [整体回滚](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#rollback)

点击竖图打开在线演示，再选择节点跳到对应步骤，或开启自动播放。页面在浏览器内模拟 Demo 的版本变化，下载量用于说明计算方式，不会请求真实资源。

**启动恢复**　从主记录选择 v2、上一套为 v1 开始。每个场景都能单独打开。点击「切换条件」下的选项可复现不同结果，深色区域显示业务实际读数。

| 演示 | 正常路径 | 改变条件后观察 |
|---|---|---|
| [候选目录清理](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#cleanup) | 写入载荷前先创建 `.gg-owned` 和 `.gg-pending`。冷启动取得写租约后，在下载空间预检前回收双标记都匹配目录 ID 且无引用的候选。 | 保护主记录、备份和内存中当前及上一套的引用，跳过重解析点与标记异常目录。[备份不可读](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#defer)时推迟清理，检查 `LastCleanupError`。 |
| [临时回退](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#fallback) | v2 暂不可读，复验 v1 后仅在内存运行。`IsMemoryOnly` 为真，主记录仍指向 v2。 | [未确认就重启](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#restart)时仍优先复验 v2，若故障解除则运行 v2。 |
| [回滚持久化](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#persist) | 线上版本集 ID、分组版本和清单摘要与 v1 匹配。复用 v1 运行时，复验文件和授权，原子替换主记录后返回 `Current`。随后两次离线启动都选择 v1。 | [同一 ID 的摘要不符](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#mismatch)会拒绝更新。[主记录失败](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#persist-write)会抛错并保留内存回退，可恢复存储后重试。[仅备份失败](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#mirror)记录 `PersistenceError`，不撤销主提交。 |

**手动回滚与在线确认的区别**　手动调用 `RollbackAsync` 会离线重建上一套并交换选择。临时回退只改变当前会话，后续由 `UpdateAsync` 在确认线上版本集后补写选择记录。

**下载、激活与手动回滚**

1. **统一下载**　配置命中缓存，两个路径共用一份 1 KiB 脚本。256 KiB 的 Bundle 已下载一半，三组只需一次确认，计划传输 129 KiB。脚本重试时复用已校验的 Bundle。
2. **跨组激活**　下载完成后，业务仍读到 10、Bundle v1、7。三组候选检查通过、主记录替换成功后，读数一起变为 20、Bundle v2、14。
3. **整体回滚**　离线复验上一套并重建运行时，提交后当前版本和上一套互换。再次回滚可切回 v2。

试试[摘要错误](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#digest)、[Lua 语法错误](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#syntax)和[写盘失败](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#write)，比较各自在哪一步停止。三个场景都保留原来的整套版本。

<details>
<summary>查看交互页面的桌面版截图</summary>

[![GGHotUpdate preview.10 交互总览。上方是启动恢复入口，下方展示三组候选内容和当前运行时。](../images/hot-update-architecture.png)](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html)

</details>

#### 统一热更新架构图

GGHotUpdate preview.5 用版本集清单组合新旧分组。发布工具先上传并核验内容，再切换总入口。客户端冷启动时先保护主记录、备份和内存引用的目录，在下载空间预检前清理符合条件的残留候选。换版时，配置、AssetBundle 和 Lua 在独立目录里通过验证后一起提交。

[![GGHotUpdate preview.5 统一热更新架构图。冷启动回收未引用的双标记候选，按摘要合并下载，三组通过后先提交主记录，再切换运行时并刷新备份。](../images/hot-update-architecture-preview5.png)](../images/hot-update-architecture-preview5.png)

[高清架构图](../images/hot-update-architecture-preview5.png) · [SVG 源文件](../images/hot-update-architecture-preview5.svg) · [演示候选目录清理](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#cleanup) · [目录回收源码](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-v0.1.0-preview.5/HotUpdate/Runtime/ReleaseSet.cs) · [更新管理器源码](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-v0.1.0-preview.5/HotUpdate/Runtime/HotUpdateManager.cs)

冷启动清理与提交后的回收有不同条件。前者检查 `.gg-owned` 和 `.gg-pending` 两枚标记。后者在主记录和备份均写入成功后，移除当前目录的待提交标记，保留当前和上一套，再回收过期的受管版本。

#### 热更新原理图

以 Demo 从 v1 升到 v2 为例。主记录替换成功后，金币从 10 变为 20，Bundle 切到 v2，Lua 的 `Grant(7)` 返回值从 7 变为 14。图中的 129 KiB 是交互演示的计划下载量，实际流量随缓存、重试和补传变化。

[![GGHotUpdate preview.5 热更新原理图。v2 暂时不可用时可在内存运行 v1，磁盘仍首选 v2。线上确认 v1 并成功提交主记录后，离线重启也选择 v1。](../images/hot-update-principle-preview5.png)](../images/hot-update-principle-preview5.png)

[高清原理图](../images/hot-update-principle-preview5.png) · [SVG 源文件](../images/hot-update-principle-preview5.svg) · [演示临时回退](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#fallback) · [演示回滚持久化](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#persist) · [Demo 恢复用例](https://github.com/gonglei007/GGFramework-Demo/blob/0bb1825a8d1ba0c82c3640e1e9f337f88bf84945/unity_project/Assets/FrameworkShowcase/HotUpdate/ReleaseExercise.Recovery.cs)

**重启后选哪一套，取决于主记录是否已提交。** 临时回退到 v1 后，若[主记录写入失败](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#persist-write)，业务仍可运行 v1，但下次启动优先复验 v2。若[仅备份失败](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#mirror)，已提交的 v1 继续生效。主记录可读时，重启仍选 v1。

<details>
<summary>历史对照 · preview.4 架构图、原理图与源码</summary>

**preview.4 统一热更新架构图**

GGHotUpdate preview.4 允许配置、AssetBundle 和 Lua 分别构建。发布工具用一份版本集清单固定各组版本，客户端在独立目录里验证三组内容，再一起切换到新的运行时。

[![GGHotUpdate preview.4 架构图。发布工具将内容上传至 CDN，统一更新管理器协调下载、缓存和候选运行时，最后提交整套版本。](../images/hot-update-architecture-preview4.png)](../images/hot-update-architecture-preview4.png)

[查看高清原图](../images/hot-update-architecture-preview4.png) · [SVG 源文件](../images/hot-update-architecture-preview4.svg) · [更新管理器源码](https://github.com/gonglei007/GGFramework-GGResource/blob/hotupdate-v0.1.0-preview.4/HotUpdate/Runtime/HotUpdateManager.cs)

**preview.4 热更新原理图**

以 Demo 从 v1 升到 v2 为例。即使文件已下载完毕，只要任一组校验失败或主选择记录写入失败，游戏仍使用完整的 v1。成功切换后，金币从 10 变为 20，Bundle 切到 v2，Lua 的 `Grant(7)` 返回值从 7 变为 14。此时仍可离线整套回滚到 v1。

[![GGHotUpdate preview.4 原理图。从 v1 开始，依次确认下载量、续传和补传、复核候选内容与授权，提交成功切换到 v2，失败继续使用 v1。](../images/hot-update-principle-preview4.png)](../images/hot-update-principle-preview4.png)

[查看高清原图](../images/hot-update-principle-preview4.png) · [SVG 源文件](../images/hot-update-principle-preview4.svg) · [Demo 跨组验证用例](https://github.com/gonglei007/GGFramework-Demo/blob/e7fef8baf6a0f25255ecd531ffb6dcc46b26ed59/unity_project/Assets/FrameworkShowcase/HotUpdate/ReleaseExercise.Sets.cs)

</details>

#### preview.4 下载和候选准备

配置、AssetBundle 和 Lua 共用一份下载计划。GGHotUpdate 负责选择内容、限制并发和持久化，GGNetwork Transport preview.6 的 RangeTransport 只执行单次传输。下载失败时可以保留已校验文件和未完成的前缀，游戏继续读取原来的一整套内容。

```mermaid
flowchart TD
  A["检查版本、授权和分组清单"] --> B["后台比对当前内容、缓存和断点"]
  B --> C["按组估算散文件、增量 ZIP、完整 ZIP 的剩余字节"]
  C --> D{"空间足够且用户同意？"}
  D -->|否| K["保留当前运行时"]
  D -->|是| E["统一调度与重试预算"]
  E --> F["Range 请求或完整下载"]
  F -->|临时故障且有预算| E
  F -->|授权失败或无法补齐| K
  F --> G{"完整摘要与归档内容有效？"}
  G -->|归档失败| H["逐文件补齐"]
  H --> E
  G -->|通过| I["发布已验证对象，复制到独立候选目录"]
  I --> J{"所有组及候选运行时通过？"}
  J -->|否| K
  J -->|是| L["统一切换，保留上一套并清理缓存"]
```

网络流量按实际收到的字节统计。续传必须同时满足已知长度、SHA-256 和精确的 Content-Range。镜像忽略 Range 时覆盖临时文件，绝不把整个响应拼接到已有前缀。缓存与安装目录独立，缓存裁剪不影响当前套及回滚套。下载结束后仍须通过下述激活和恢复检查。

#### preview.3 启动自愈与授权

GGHotUpdate 与 GGHotUpdate.Editor 从 preview.3 起沿用跨组版本集。每次冷启动先找已提交的选择，再判断内容能否使用。管理器不扫描版本目录，防止把进程退出前尚未提交的候选误当作正式版本。

```mermaid
flowchart TD
    A[冷启动并取得写入租约] --> B{主选择记录有效}
    B -->|否| C{备份记录有效}
    C -->|否| N[无本地运行时]
    C -->|是| D[复验当前套的兼容性、内容和授权]
    B -->|是| D
    D --> E{候选运行时准备并复验成功}
    E -->|是| H[使用当前套并按需修复选择记录]
    E -->|否| F{上一套通过相同检查}
    F -->|否| N
    F -->|是| G{确认永久损坏且能持久化}
    G -->|是| I[整套回退并移除损坏指针]
    G -->|否| J[仅在内存中使用获准版本]
    H --> U[检查线上版本集]
    I --> U
    J --> U
    N --> U
    U --> K{新版本兼容且获准}
    K -->|是| L[准备三组并在提交前复查授权]
    L --> M{主记录提交成功}
    M -->|是| O[刷新备份并切换 Active]
    M -->|否| P[保留现有运行时或由宿主提供修复入口]
    K -->|否| P
```

- `RestoreAsync` 只做本地恢复。两套缓存都损坏或升级 APK 后都不兼容时，返回 false。`UpdateAsync` 仍能下载兼容版本，成功安装后不会把坏缓存当作回滚目标。
- `release-selection.json` 是提交点。`.bak` 只镜像已提交的选择。旧版记录可直接读取，成功恢复后会补建备份。临时 IO 失败或拒绝授权时不删除原记录。只读回退由 `IsMemoryOnly` 标记。显式回滚、在线安装仍要求主记录成功写盘。
- 传给管理器的授权规则覆盖恢复、更新和回滚。每次激活在工厂执行前、切换前分别检查。拒绝任一组即拒绝整套。更新选项中的授权回调不能放宽管理器的限制。
- [框架接入指南](https://github.com/gonglei007/GGFramework-GGResource/blob/main/documents/hot-update.md) · [Demo 验收说明](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/hot-release.md)。[preview.4 的 Demo 锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/e7fef8baf6a0f25255ecd531ffb6dcc46b26ed59/unity_project/Packages/packages-lock.json) 通过 UPM Git 标签引入 GGHotUpdate 与 GGHotUpdate.Editor preview.4，以及 Transport preview.6。下面的固定链接保留 preview.2 发布基线。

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

每张图只维护一份源文件。交互式架构图以 GitHub Pages 页面为准。[preview.13 热更新交互图](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html) 的桌面版截图从页面的「架构总览」视图导出，更新页面时同步截图。

竖版图和各版本的热更新架构图、原理图以 `images/` 下的 SVG 为源文件，修改后同步导出同名 PNG。README 和架构文档共用以下竖图，均按 3 倍导出。

| 竖版图 | SVG 画布 | PNG 尺寸 |
|---|---|---|
| [总体架构](../images/ggframework-architecture-mobile.svg) | 720 × 1500 | 2160 × 4500 |
| [统一热更新](../images/hot-update-mobile.svg) | 720 × 1240 | 2160 × 3720 |

GGClient 的四组图来自 [GGClient `4b84d6d`](https://github.com/gonglei007/GGFramework-GGClient/tree/4b84d6ddfefe2c239acc52d306bac79eed278de3/images)。更新时在 GGClient 维护源图和预览，再从同一提交同步到 `images/ggclient/`。下表列出每张图的接入位置和文件。

| 配图 | PNG 预览 | SVG 源图 |
| --- | --- | --- |
| [客户端全生命周期](#ggclient-客户端全生命周期) | [2160 × 4032](../images/ggclient/client-lifecycle.png) | [720 × 1344](../images/ggclient/client-lifecycle.svg) |
| [模块依赖与职责](dependency-graph.md#ggclient-模块依赖与职责) | [2160 × 3180](../images/ggclient/client-packages.png) | [720 × 1060](../images/ggclient/client-packages.svg) |
| [启动时序](technical-solution.md#启动时序与大厅交接) | [2160 × 3876](../images/ggclient/startup-sequence.png) | [720 × 1292](../images/ggclient/startup-sequence.svg) |
| [运行期资源作用域](technical-solution.md#运行期资源作用域) | [2160 × 3792](../images/ggclient/runtime-scopes.png) | [720 × 1264](../images/ggclient/runtime-scopes.svg) |

preview.5 的统一热更新架构图和原理图分别使用 1120 × 1656、1120 × 1620 画布，均按 2 倍导出。更新时同步核对发布标签与 Demo 固定提交，保留历史版本的图片和源码链接。

其余图表按下表选择载体。

| 载体 | 适用场景 | 位置约定 | 现状 |
|---|---|---|---|
| **mermaid**（内嵌 markdown 代码块） | 结构化、易随代码变动的图：类图 / 时序图 / 状态机 / 流程图 / 依赖图 | 直接写在 `README.md` 或 `architecture/*.md` 内，GitHub 原生渲染，零外部工具链 | Docs 分层架构/依赖图；GGUI UI 接口层类图 + 分层流程；GGResource 加载流程；GGNetwork HTTP/WebSocket/下载时序图 |
| **draw.io**（`.drawio` 源 + `.svg`/`.png` 导出） | 需自由布局/配色/图标、作为「架构海报」长期挂 README 的总览图 | 源文件放 `documents/diagrams/`（GGUser）或 `documents/TDD/`（GGNetwork），导出图放同目录或 `documents/exports/`，README 以图片引用 | GGUser 架构/登录-支付时序/状态机/渠道路由（8 图）；GGNetwork 架构 + TDD 流程（2 图） |

**选择原则**：

1. 新增**类图 / 时序图 / 状态机 / 依赖图**等结构化图，**优先 mermaid 内嵌**——改图即改文本、评审 diff 可读、无需 draw.io 工具链，且 GitHub/GGFramework-Docs 均原生渲染。
2. 需要**精细排版与视觉表达**的**总览海报**（如 GGUser 分层架构）用 **draw.io**，并同时提交 `.drawio` 源与导出图，README 只引用导出图（遵循 GGNetwork 既有约定）。
3. **每个模块 README 至少内嵌一张“最关键图”**供读者快速浏览：有接口抽象层的画类图（GGUI），有多方交互链路的画时序图（GGNetwork / GGUser），纯流程的画流程图（GGResource）。Core / Demo 为零依赖工具库与集成演示，复杂度不足以“必要”配图，维持纯文字 README。
4. 图必须**先核实真实源码结构再落笔**（类名/接口/继承/调用链），不得凭 README 旧描述或记忆作图，避免图与代码漂移。
