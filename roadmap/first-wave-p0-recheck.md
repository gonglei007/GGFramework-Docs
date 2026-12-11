# 首批三个包 P0 发布准备复验

**2026-12-11 · Core、GGNetwork Transport、GGUI UGUI/TMP。** 下表冻结的是待签署的技术基线，三个包的发布准备度仍为 **60%（3/5）**。本轮使用保留的本地 1.0.0 归档，Demo 固定到已回读的公开提交 `367e7544cbf82e1d897a0951f32b72a821f81ab6`。 [逐文件清单、解析锁与机器证据](evidence/first-wave-p0-recheck.json) · [Demo 固定提交](https://github.com/gonglei007/GGFramework-Demo/tree/367e7544cbf82e1d897a0951f32b72a821f81ab6)

## A1 首发范围与 A2 随包文件

在 Package Manager 中从对应本地 tarball 安装，或在项目 `Packages/manifest.json` 中为包 ID 显式固定 `file:…tgz`。以下 Unity 支持范围由既有独立候选证据确定，本轮组合和独立下游复验使用 Unity 6000.3.13f1。表中的公开成员清单同时列出程序集实际可见的成员；稳定承诺以维护人签署的范围为准。

| 包与程序集 | 拟首发承诺和支持范围 | 冻结来源 |
| --- | --- | --- |
| `com.gonglei.ggframework.core` · `GGFramework.Core.Runtime` | 基础运行时、对象池、事件和状态、代次令牌、资源预算与请求准入，以及路径和 GZip 工具。Windows Unity 2021.3.45f1、6000.3.13f1 及各自的 Windows x64 Mono Player。Audio、Persistence 单独验收。 [19 个导出类型和成员](evidence/core-1.0.0-rc.2-api.txt) · [独立迁移基线 0.3.0](core-rc2-verification.md) | [7bb636f](https://github.com/gonglei007/GGFramework-Core/tree/7bb636fafc54521676da4e7ac08a7d98e4ad9876) |
| `com.gonglei.ggframework.ggnetwork.transport` · `GGFramework.GGNetwork.Runtime` | Raw HTTP 请求与响应快照、流式下载、取消、重试与释放。Windows Unity 6000.3.13f1、Windows x64 Mono。诊断计数、`CompletionThreadId` 和 `RawHttpResponse.Capture` 提议留在稳定承诺范围外，继续保留现有可见性。 [六个导出类型和成员](evidence/transport-1.0.0-rc.1-api.txt) · [独立回退基线 0.1.0-preview.5](transport-rc1-verification.md) | [c988306 / Transport](https://github.com/gonglei007/GGFramework-GGNetwork/tree/c9883069717586a478aa5c21b57b15553da566f1/Transport) |
| `com.gonglei.ggframework.ggui.ugui` · `GGFramework.GGUI.Runtime` | `UIHost` 和租约、页面栈、窗口、叠层与约定的 UGUI/TMP 绑定。Windows Unity 6000.3.13f1、Windows x64 Mono、D3D11、Overlay Canvas、单 EventSystem、Legacy Input Manager 与 StandaloneInputModule。支持用 0.1.0-preview.4 导出组件制作的 Prefab；应用负责 Prefab、资源加载和 TMP 字体。NGUI、Lua 和完整版桥接单列。 [40 个导出类型和成员](evidence/ugui-1.0.0-rc.1-api.txt) · [Prefab 兼容范围与支持矩阵](ugui-rc1-verification.md) | [e9fd344 / UGUI](https://github.com/gonglei007/GGFramework-GGUI/tree/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI) |

| 待分发归档 | 文件与依赖 | SHA-256 |
| --- | --- | --- |
| Core 1.0.0 | 74 文件，Runtime、Tests、Documentation~、README、CHANGELOG 及元数据，无包依赖声明 | `80bcc79242cda91371960f9614f08df71e0da399551822d70dafa4527b179089` |
| Transport 1.0.0 | 22 文件，Runtime、README、CHANGELOG 及元数据，依赖内置 UnityWebRequest 1.0.0 | `d31851f3ed574ec35164b735848e995df749d33816c876d7312fb06a5b2facd2` |
| UGUI/TMP 1.0.0 | 79 文件，Runtime、README、CHANGELOG 及元数据，依赖 Unity UGUI 2.0.0 和内置 Animation 1.0.0。UGUI/TMP 依赖源码、字体、DLL 与 Prefab 均由 Unity 或消费方分别提供 | `8179b9bcf683cac1c5df56d1ec1ca4b57011dbe9eadf8a0c3ede2a5ff18cfa00` |

重新读取三个 tarball，逐文件校验数量和 SHA-256。较 RC 归档变化限于版本与说明类文件；已有运行时、测试和元数据逐字节一致。三个冻结提交下的 Runtime Git 历史均记录 `gonglei` 为提交作者名，实际文件与固定提交内容一致（部分为换行差别）。Git 记录用于追溯代码来源。三包都缺包级 LICENSE、清单 `license` 和可核验的分发授权。WebSocket 的第三方声明和 Loxodon 的 Notices 分别位于其他组件目录。UGUI/TMP 依赖单独的 Unity UGUI 包，其许可文件校验记录见机器证据。拟把批准版 LICENSE 与适用声明放在各 UPM 包根目录，在 README 记录安装及迁移，CHANGELOG 记录 1.0.0 范围与兼容变化。 [原归档验收与授权记录](first-wave-1.0.0-distribution-verification.md#分发文件清点与授权核对)

## A3 依赖锁和升级回退

在同一隔离 Demo 用 Unity 实际运行 `0.4.0-preview.3 / 0.1.0-preview.5 / 0.1.0-preview.4 → 1.0.0 × 3 → 原预览组合`，基线、升级和回退三个探针均通过。升级锁与回归后锁逐字节一致，SHA-256 为 `60ac7bbf43cb94cad7d2b261ee67a4ec8d11170e70026e47cc9a65841015b398`，与上轮预期锁内容一致。回退锁与本轮基线锁逐字节一致，SHA-256 为 `5f37838ec6bbac1e758af2ee6bca274615c5674f139c0ee45b361ecadeb2e2c3`。两场景、三个 Prefab 的 GUID 和文件内容一致，五个资产均无丢失脚本。旧预览组合能读回升级写入的配置与 GZip，旧备份得以保留，过期写入被拒绝。

| 消费包 | 现有声明 | 1.0.0 独立最小宿主 | 声明的旧下限 |
| --- | --- | --- | --- |
| HttpDNS `0.1.0-preview.2` | Transport `0.1.0-preview.5` | 显式用已校验归档固定 Transport 1.0.0，实际解析并编译通过 | 从固定标签显式安装，解析与编译通过 |
| GGUser Auth GGNetwork `0.1.0-preview.1` | Transport `0.1.0-preview.3`、Auth `0.1.0-preview.1` | 显式用已校验归档固定 Transport 1.0.0，实际解析并编译通过 | 从固定标签显式安装，解析与编译通过 |
| GGUser Channels `0.1.0-preview.1` | Core `0.2.0` | 显式用已校验归档固定 Core 1.0.0，实际解析并编译通过 | 从固定标签显式安装，解析与编译通过 |

以上下游清单已按固定提交与本地包逐一核对。最小宿主用固定构件或 Git 标签显式安装。三处旧下限的最小宿主均通过解析和编译。若需承诺继续支持旧下限，还需用真实消费路径补运行时回归。正式入口的 UPM 自动解析待入口开放后验证。保留旧声明时，需要同时验证旧组合及新组合，并在消费者安装说明给出可读来源和锁；提升到 1.0.0 时，需要先开放 Core 或 Transport 的正式入口，再发布提高约束的消费包、重新锁定并验证回退。两个方案均需留存对应的清单、锁和消费包发布顺序。

回退操作使用隔离宿主。先保存实际组合的 `manifest.json` 和 `packages-lock.json`，将首批三个依赖切回机器证据中 **baseline** 的固定来源，其他十个框架包保持原路径；由 Unity 重新解析，再对照基线锁的 SHA-256。复验旧组件脚本引用及升版写入的 GZip、档案和备份。独立包的兼容线沿用 A1 链接，Core 的组合回退基线是 `0.4.0-preview.3`，独立迁移基线是 `0.3.0`。

## A4 自动复验与实体输入夹具

在独立的 Demo 检出中通过完整九阶段。UPM 缓存中的去指纹清单、运行时文件和 README 与归档一致。样例 Bundle 三项产物校验通过，Edit Mode **158/158**，Audio Play Mode **15/15**，Editor 冒烟 **104** 项，Editor 生命周期及 Prefab **42 / 42 / 42 / 3**，Windows x64 Mono 构建通过，Player 通用 **103** 项、D3D11 图形 UGUI **14** 项、生命周期 **42** 项。同一份 Core 1.0.0 在新建 Unity 2021.3.45f1 独立工程通过 Edit Mode **115/115**。首次检出的长路径问题通过改用短路径解决。首次资源导入超过 10 分钟后，用同一隔离检出的已导入缓存重跑并取得本轮结果。

样例 Bundle 缺件对照通过。回退后复用已生成的 Bundle 目录进行增量构建时，CI 先拦截了实际缺失的 `showcasegroups-dependency`。随后用刻意缺失的文件单独验证守卫，也返回预期缺件失败。移出隔离项目的旧 Bundle 输出后，用回退组合重建，三项产物均通过。正式复跑应使用干净的 Bundle 输出目录；临时测试契约已按固定提交恢复。

保留本轮 D3D11 Player，EXE SHA-256 为 `47b23bfad0dbb1200a41daae299396c49924b87c0222e2e4258687a3505334a0`，Demo 脚本程序集 `Assembly-CSharp.dll` 的 SHA-256 为 `e0eda45bc347e3b8f5e77ed251037b71f144080692378edd9f66279ad47c8bc3`。其构建锁是 A3 的 1.0.0 升级锁。实体输入需由你或指定验收人在修复版 Windows Player 逐项确认：

1. 实体鼠标进入「新版 GGUI · UGUI 体验」，点击 **Open dialog**，把指针移到空白处；初始黄色描边在 **×**。
2. 按 **Tab**；描边从 **×** 到 **Yes**。按 **Shift+Tab**；描边从 **Yes** 回到 **×**。
3. 按 **Esc**；对话框关闭并显示 **Dialog result: Cancel**，描边回到 **Open dialog**。
4. 重新打开，用实体鼠标点 **Yes**；对话框关闭并显示 **Dialog result: Yes**。

逐项记录实测结果、操作者、日期、Windows 环境、Player 与依赖锁哈希；若异常，记录实际描边位置和对话框结果。修复前报告第二步「没有效果」，修复后的实体四项继续待验。 [实体输入历史与自动注入结果](ggui-physical-keyboard-mouse-verification.md)

## 需要你确认

逐包推荐及签署栏见 [首批三个包 R4 签核单](first-wave-r4-signoff.md)。

| 决定 | 所需回复 |
| --- | --- |
| C1 分发权与随包许可 | 逐包指定权利确认人，确认可分发的源文件与贡献，选择对外许可并批准随包第三方声明。 |
| C2 API 和支持责任 | 逐包指定维护人，批准 A1 的公开承诺与支持矩阵，明确 Transport 的诊断成员／`Capture` 和 GGUI 额外公开成员是否纳入稳定契约。 |
| C3 GGUI 实体键鼠 | 确定操作者，并按 A4 返回四项结果。 |
| C4 下游和正式入口 | 决定 HttpDNS、Auth GGNetwork、Channels 各自保留原最低依赖或升到 1.0.0；确认各包正式标签、分发入口、发布顺序及放行人。 |

R4 用批准的文件重建实际构件，复核哈希、API、兼容与实体输入后签署。R5 从获批的正式入口干净安装并回读标签、1.0.0 字节和依赖锁，用该组合重跑 Demo 九阶段与回退后签署。 [正式版验收清单](release-acceptance-checklist.md#首批-100-分发准备)
