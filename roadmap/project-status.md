# 项目完成度

[返回项目总览](../README.md#项目完成度)

GGData 的 [Config 预览版](https://github.com/gonglei007/GGFramework-GGData/releases/tag/config-v0.1.0-preview.1)及[商店验收](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/showcase-verification.md#ggdata-config-配置商店)、[Persistence 预览版](https://github.com/gonglei007/GGFramework-GGData/releases/tag/persistence-v0.1.0-preview.2)、[双包回归](https://github.com/gonglei007/GGFramework-GGData/actions/runs/50602025785)及 [Demo 验收](https://github.com/gonglei007/GGFramework-Demo/blob/aaf2e45b09cf3832322e4a8f4f13c50d6a9b0fd3/documents/showcase-verification.md#ggdata-persistence-独立包回归)单列，SecureStorage 保持实验性。GGAudio 的[独立预览版](https://github.com/gonglei007/GGFramework-GGAudio/releases/tag/v0.1.0-preview.2)与[集成验收](https://github.com/gonglei007/GGFramework-Demo/blob/d7df814badcafa1297f0e7b5679bde265845ff37/documents/showcase-verification.md#ggaudio-独立包回归)单独记录。GGRendering Effects 见[预览版说明](https://github.com/gonglei007/GGFramework-GGRendering/releases/tag/v0.1.0-preview.2)，未纳入下表的里程碑评分。

核对日期 **2026-12-11**，GGClient 的启动与运行期证据于 **2026-12-14** 更新。功能完成度衡量功能交付与验证，正式发布准备度衡量本轮发布单元的放行进度。分数按已完成里程碑计算。

| 项目 | 功能完成度 | 正式发布准备度 | 当前阶段 | 已交付与验证 | 剩余工作 |
| --- | --- | --- | --- | --- | --- |
| **Core** | **100%** `██████████` | **60%** `██████░░░░` | 现有稳定版 `v0.3.0`。`1.0.0` 待放行 | 共享运行时、代次令牌、预算缓存、请求准入和 GZip 已交付。首批候选完成双 Unity 版本独立宿主、升级回退及 Windows Player 验证。 [Core 候选验收](core-rc2-verification.md) | 确认首发 API、支持范围和分发授权，回读最终构件。GGAudio、GGData 独立验收。 |
| **GGResource** | **80%** `████████░░` | **20%** `██░░░░░░░░` | 三个独立包已进入预览 | Groups 已接入 `0.1.0-preview.2`，Native AssetBundles、Version Store 为 `0.1.0-preview.1`。Demo 已验证分组隔离、依赖加载、资源释放，以及热更校验失败后的版本回退。 [分组体验](https://github.com/gonglei007/GGFramework-Demo/blob/48d57f3297e301c47c0d4cf46ea1644a66630cb7/documents/resource-groups-showcase.md) · [组合回归](first-wave-1.0.0-distribution-verification.md) | 分别补三个包的独立候选安装、升级回退和支持矩阵，将[四类作用域](feature-iterations.md)的宿主验收与独立包结论分开。 |
| **GGNetwork** | **80%** `████████░░` | **60%** `██████░░░░` | Transport `1.0.0` 待放行。HttpDNS、WebSocket 已进入预览 | Transport 已验证 HTTPS、取消、流式下载与文件保全，并进入首批组合回归。HttpDNS 和 WebSocket 可在 Demo 使用回环服务体验。 [Transport 验收](transport-rc1-verification.md) · [网络模块说明](https://github.com/gonglei007/GGFramework-GGNetwork/blob/193ac951935fa242d5607bdf839bb070591cda60/README.md) | 关闭 Transport 授权及正式分发验收项。HttpDNS、WebSocket 分别补独立候选证据。BestHTTP 和 EagleEye 仍需对应插件及真实服务验证。 |
| **GGUI** | **80%** `████████░░` | **60%** `██████░░░░` | UGUI/TMP `1.0.0` 待放行。完整工程单独验收 | 独立包通过 Prefab 升级回退、多宿主隔离和图形 Player 回归。完整工程 Flight Control 示例另有 Windows Player 画面。 [UGUI/TMP 验收](ugui-rc1-verification.md) · [完整工程示例](https://github.com/gonglei007/GGFramework-GGUI/blob/4e6812b01cdd83713e6245999117d326ebe8f1a5/README.md) | 实体键鼠待验。确认授权及正式支持范围。完整工程的 NGUI、资源接入和新增 UI 示例按各自范围验收。 |
| **GGUser** | **60%** `██████░░░░` | **20%** `██░░░░░░░░` | 会话与渠道包已进入预览 | 游戏服认证、GGNetwork 适配和渠道 SDK 生命周期已接入 Demo，覆盖回环认证、刷新、登出及模拟支付。 [会话与测试说明](https://github.com/gonglei007/GGFramework-GGUser/blob/1c9bab33014f5710e9afed24b3803157a7b6814c/documents/game-server-session.md) | 补真实渠道真机和支付沙箱验收，推进聚合平台适配器及生产网关。 |
| **GGClient** | **80%** `████████░░` | **20%** `██░░░░░░░░` | ClientStartup 公开 `0.1.0-preview.2`，Runtime、Flow、Recovery 已分别发布 `0.1.0-preview.1` 标签 | Demo 独立克隆已验证成功交接、大厅卸载释放、初始化失败清理、更新回退及迟到结果隔离。Demo [`b3b91c9` 标签切换回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709) 通过 11/11 阶段，Editor 与 Windows Player 的启动与运行期各 33/33。 [预览验收与正式版缺口](release-acceptance-checklist.md#后续包-ggclient-clientstartup) | 验证真实产品宿主接线，补同一正式候选的升级回退和放行证据。 |
| **Demo** | **100%** `██████████` | **60%** `██████░░░░` | 集成体验可用。首批组合已实测 | 单独克隆即可运行，覆盖新 UPM 集成和旧场景兼容。UGUI 焦点测试修正已合入 `main`。隔离检出使用三份 `1.0.0` 待分发包通过完整九阶段。 [体验指南](https://github.com/gonglei007/GGFramework-Demo/blob/367e7544cbf82e1d897a0951f32b72a821f81ab6/documents/showcase-guide.md) · [组合报告](first-wave-1.0.0-distribution-verification.md) | 待正式分发物可用后更新依赖锁，并用实际分发组合复跑。 |
| **Docs** | **100%** `██████████` | **60%** `██████░░░░` | 文档入口已落地，持续维护 | 已纳入架构图、依赖版本矩阵、ADR、发布路线图及验收证据。 [依赖图与版本矩阵](../architecture/dependency-graph.md) · [验收清单](release-acceptance-checklist.md) | 随正式标签同步版本矩阵、依赖图及放行证据。 |

首批 Core、Transport 和 UGUI/TMP 的三份 `1.0.0` 待分发归档已通过组合回归。正式发布仍待维护人确认公开分发授权、随包许可证和支持范围。 [首批分发验收](first-wave-1.0.0-distribution-verification.md) · [正式版路线图](stable-release-roadmap.md) · [按优先级查看剩余任务和验收条件](project-milestone-backlog.md)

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
