# GGFramework 架构文档（伞形仓库）

GGFramework 跨模块架构的统一维护入口，集中记录模块职责、依赖关系、架构决策（ADR）、版本矩阵和演进路线。各模块自身的 API 与接入说明保留在对应仓库。

[![Unity 6000.3.13f1](https://img.shields.io/badge/Unity-6000.3.13f1-222222?logo=unity)](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/ProjectSettings/ProjectVersion.txt) [![Core stable v0.3.0](https://img.shields.io/badge/Core_stable-v0.3.0-2563eb)](https://github.com/gonglei007/GGFramework-Core/tree/v0.3.0) [![Branch main](https://img.shields.io/badge/Branch-main-64748b)](https://github.com/gonglei007/GGFramework-Docs/tree/main)

## 项目导航

[Demo 体验](https://github.com/gonglei007/GGFramework-Demo) · **架构文档** · [Core](https://github.com/gonglei007/GGFramework-Core) · [GGResource](https://github.com/gonglei007/GGFramework-GGResource) · [GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork) · [GGUI](https://github.com/gonglei007/GGFramework-GGUI) · [GGUser](https://github.com/gonglei007/GGFramework-GGUser)

> **先体验整体框架**：[打开独立 Demo](https://github.com/gonglei007/GGFramework-Demo#快速开始)，体验资源、HTTP、UI、用户 SDK 与 Lua 的集成流程。[操作指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md) · [验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-verification.md)。

## 项目完成度

核对日期 **2026-12-11**。按已有交付和验收证据记录完成度。同一仓库内的独立包、完整工程和正式分发可以处于不同阶段。

| 项目 | 当前阶段 | 已交付与验证 | 剩余工作 |
| --- | --- | --- | --- |
| **Core** | 现有稳定版 `v0.3.0`。`1.0.0` 待放行 | 共享运行时、代次令牌、预算缓存、请求准入和 GZip 已交付。首批候选完成双 Unity 版本独立宿主、升级回退及 Windows Player 验证。 [Core 候选验收](roadmap/core-rc2-verification.md) | 确认首发 API、支持范围和分发授权，回读最终构件。Audio、Persistence 独立验收。 |
| **GGResource** | 三个独立包已进入预览 | Groups、Native AssetBundles、Version Store 均有 `0.1.0-preview.1`。Demo 已验证分组隔离、依赖加载、资源释放，以及热更校验失败后的版本回退。 [分组体验](https://github.com/gonglei007/GGFramework-Demo/blob/367e7544cbf82e1d897a0951f32b72a821f81ab6/documents/resource-groups-showcase.md) · [组合回归](roadmap/first-wave-1.0.0-distribution-verification.md) | 分别补三个包的独立候选安装、升级回退和支持矩阵，记录 `main` 新增资源获取句柄的验收。 |
| **GGNetwork** | Transport `1.0.0` 待放行。HttpDNS、WebSocket 已进入预览 | Transport 已验证 HTTPS、取消、流式下载与文件保全，并进入首批组合回归。HttpDNS 和 WebSocket 可在 Demo 使用回环服务体验。 [Transport 验收](roadmap/transport-rc1-verification.md) · [网络模块说明](https://github.com/gonglei007/GGFramework-GGNetwork/blob/193ac951935fa242d5607bdf839bb070591cda60/README.md) | 关闭 Transport 授权及正式分发验收项。HttpDNS、WebSocket 分别补独立候选证据。BestHTTP 和 EagleEye 仍需对应插件及真实服务验证。 |
| **GGUI** | UGUI/TMP `1.0.0` 待放行。完整工程单独验收 | 独立包通过 Prefab 升级回退、多宿主隔离和图形 Player 回归。完整工程 Flight Control 示例另有 Windows Player 画面。 [UGUI/TMP 验收](roadmap/ugui-rc1-verification.md) · [完整工程示例](https://github.com/gonglei007/GGFramework-GGUI/blob/4e6812b01cdd83713e6245999117d326ebe8f1a5/README.md) | 实体键鼠待验。确认授权及正式支持范围。完整工程的 NGUI、资源接入和新增 UI 示例按各自范围验收。 |
| **GGUser** | 会话与渠道包已进入预览 | 游戏服认证、GGNetwork 适配和渠道 SDK 生命周期已接入 Demo，覆盖回环认证、刷新、登出及模拟支付。 [会话与测试说明](https://github.com/gonglei007/GGFramework-GGUser/blob/1c9bab33014f5710e9afed24b3803157a7b6814c/documents/game-server-session.md) | 补真实渠道真机和支付沙箱验收，推进聚合平台适配器及生产网关。 |
| **Demo** | 集成体验可用。首批组合已实测 | 单独克隆即可运行，覆盖新 UPM 集成和旧场景兼容。UGUI 焦点测试修正已合入 `main`。隔离检出使用三份 `1.0.0` 待分发包通过完整九阶段。 [体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/367e7544cbf82e1d897a0951f32b72a821f81ab6/documents/showcase-guide.md) · [组合报告](roadmap/first-wave-1.0.0-distribution-verification.md) | 待正式分发物可用后更新依赖锁，并用实际分发组合复跑。 |
| **Docs** | 文档入口已落地，持续维护 | 已纳入架构图、依赖版本矩阵、ADR、发布路线图及验收证据。 [依赖图与版本矩阵](architecture/dependency-graph.md) · [验收清单](roadmap/release-acceptance-checklist.md) | 随正式标签同步版本矩阵、依赖图及放行证据。 |

首批 Core、Transport 和 UGUI/TMP 的三份 `1.0.0` 待分发归档已通过组合回归。正式发布仍待维护人确认公开分发授权、随包许可证和支持范围。 [首批分发验收](roadmap/first-wave-1.0.0-distribution-verification.md) · [正式版路线图](roadmap/stable-release-roadmap.md)

## 模块关系

各仓库独立维护。**实线表示 UPM 包依赖，虚线指向源码副本的来源仓库**。

```mermaid
flowchart TB
    subgraph CoreRepo["GGFramework-Core 仓库"]
        Core["Core 主包"]
        Audio["Audio 可选 UPM 包"]
        Persistence["Persistence 可选 UPM 包"]
    end
    subgraph Modules["独立模块仓库"]
        Resource["GGResource"]
        Network["GGNetwork"]
        UI["GGUI"]
        User["GGUser"]
    end
    subgraph DemoRepo["GGFramework-Demo 仓库"]
        Demo["开发者体验大厅"]
        Copies["Demo 内的集成源码副本"]
    end
    Demo --> Core
    Demo --> Audio
    Demo --> Persistence
    Demo -->|"Groups / Native AssetBundles / Version Store"| Resource
    Demo -->|"Transport / HttpDNS / WebSocket"| Network
    Demo -->|"UGUI"| UI
    Demo -->|"Channel SDK / Game Server Auth + adapter"| User
    Modules -->|"各模块均引用"| Core
    UI -.-> Resource
    Copies -.-> Resource
    Copies -.-> Network
    Copies -.-> UI
    Copies -.-> User
```

Demo 大厅通过 UPM 使用 Core 与各模块的独立包。旧 `ggsource` 场景、ToLua 绑定和旧热更 Prefab 仍保留兼容代码，其中旧 HTTP 和文件下载已经共用 Transport。GGUI 完整工程也保留资源实现副本。当前消费版本、固定提交与兼容边界见 [依赖图与矩阵](architecture/dependency-graph.md#demo-独立包与兼容代码)。

## 快速开始

- **体验功能**：单独克隆 [Demo](https://github.com/gonglei007/GGFramework-Demo)，用 Unity **6000.3.13f1** 打开 `unity_project`，运行 **GGFramework → Demo → Play Showcase**。UPM 会自动获取项目锁定的包。
- **了解架构**：先读[整体技术方案](architecture/technical-solution.md)与[架构图](architecture/architecture-diagram.md)，再按下面的模块表进入 API / 快速接入文档。
- **选择模块**：在下表选择独立 UPM 包或完整工程入口。接入已有工程时，先按版本矩阵核对 manifest 中锁定的 Core 版本和模块依赖。
- **参与维护**：本仓库维护横切方案、ADR 与路线；模块 API、工程运行方式及模块图表跟随对应模块仓库。

## 模块仓库索引

| 仓库 | 职责与集成方式 | 开发者入口 |
| --- | --- | --- |
| Core | 共享基础设施，独立 UPM 包 | [选择版本与快速开始](https://github.com/gonglei007/GGFramework-Core#快速开始) |
| GGResource | 资源分组、AssetBundle 加载和版本库独立 UPM 包，另有 Loxodon 完整工程 | [选择资源接入方式](https://github.com/gonglei007/GGFramework-GGResource#快速开始) |
| GGNetwork | HTTP、WebSocket、HttpDNS、下载，提供独立 UPM 包和完整工程入口 | [接入方式](https://github.com/gonglei007/GGFramework-GGNetwork/blob/main/documents/quickstart.md) · [HttpDNS 依赖关系](architecture/dependency-graph.md#httpdns-的包依赖与兼容入口) |
| GGUI | UGUI 分层、页面栈与窗口独立 UPM 包，另有 NGUI 完整工程 | [选择 UI 接入方式](https://github.com/gonglei007/GGFramework-GGUI#快速开始) |
| GGUser | 渠道 SDK 生命周期、游戏服会话和 GGNetwork 认证适配独立 UPM 包，另有旧 SDK 与聚合平台完整工程 | [选择登录路径](https://github.com/gonglei007/GGFramework-GGUser#快速开始) · [游戏服会话](https://github.com/gonglei007/GGFramework-GGUser/blob/main/documents/game-server-session.md) |
| Demo | 独立 UPM 包集成、旧场景兼容与体验入口 | [体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md) |
| Docs | 跨模块架构与 ADR | [技术方案](architecture/technical-solution.md) |

[版本矩阵](architecture/dependency-graph.md#3-unity-版本矩阵)集中记录默认分支、Unity 版本和各工程实际 Core 锁定。Demo 当前使用 Core `v0.4.0-preview.3`，并固定引用 Audio 和 Persistence 可选包。

## 文档导航

- **可运行的集成体验**：[Demo 开发者体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/showcase-guide.md)。独立大厅覆盖资源分组与预算、HTTP / WebSocket / HttpDNS、UI 导航和代次令牌、SDK 与游戏服认证、Lua、音频和存档。

- **架构**
  - [整体技术方案](architecture/technical-solution.md)：**统领性方案**——目标/原则、分层架构、各模块技术定位、集成机制、迁移路线、工程规范、测试/CI 与风险
  - [GGFramework 架构图](architecture/architecture-diagram.md)：分层架构总览、Phase 2 接线进度、Core 引用约束（mermaid 可视化）
  - [整体架构概览](architecture/overview.md)：模块职责、分层、集成方式与关键结构问题
  - [模块依赖图与版本矩阵](architecture/dependency-graph.md)：现状依赖图、目标依赖图、Unity 版本/分支/远程矩阵
  - [源码拷贝集成与副本漂移](architecture/vendoring-drift.md)：vendoring 现状、漂移清单、危害与治理
- **架构决策记录（ADR）**
  - [ADR 索引与模板](adr/README.md)
  - [ADR-0001 Core 抽为独立仓库](adr/0001-core-独立仓库.md)
  - [ADR-0002 vendoring → UPM 迁移路线](adr/0002-vendoring-转-upm-迁移路线.md)
  - [ADR-0003 Phase 3 改为副本对齐](adr/0003-phase3-改为副本对齐.md)
- **路线图 / 开发计划**
  - [正式版发布路线图](roadmap/stable-release-roadmap.md)与[验收清单](roadmap/release-acceptance-checklist.md)。记录首批三个包的现有证据、缺口和放行条件。
  - [贴纸游戏 Unity 移植驱动的能力扩展计划](roadmap/sticker-game-unity-porting.md)：记录《贴纸小日子》移植时的能力盘点与阶段提案。后续交付的代次令牌、Audio 和 Persistence 见 [Core README](https://github.com/gonglei007/GGFramework-Core#快速开始)。

## 现状速览

- 基础类由 Core UPM 包共享，Demo 与独立模块按[版本矩阵](architecture/dependency-graph.md#3-unity-版本矩阵)固定依赖。
- GGNetwork 与 GGUI 已移除 `Dependency/Utils`。Core 提供 GZip 文本，Demo 保留旧 Prefab 和 ToLua 兼容入口。[工具归属与兼容边界](architecture/vendoring-drift.md#2-拷贝范围)
- 独立包的更新通过调整 Demo 的固定提交接入。旧场景兼容源码及带第三方耦合的适配器按 [ADR-0003](adr/0003-phase3-改为副本对齐.md) 维护。
- 迁移前的文件漂移和统一锁定 `v0.1.1` 的背景见[历史依赖图](architecture/dependency-graph.md#1-接线前现状源码拷贝--vendoring历史快照)与[阶段记录](architecture/technical-solution.md#6-迁移路线phase-04)。
