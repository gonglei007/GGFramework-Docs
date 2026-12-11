# 首批三个包 R4 签核单

**2026-12-11 · 待签核。** Core、GGNetwork Transport、GGUI UGUI/TMP 的 P0 技术基线已冻结，各包发布准备度为 **60%（R3，3/5）**。可以逐包采纳或修改下列建议。批准方案后，用批准的文件重建并验收最终包，再签 R4，计为 **80%**。实际分发入口回读、组合复验及发布签署通过后，计为 **100%（R5）**。 [P0 实测和构件证据](first-wave-p0-recheck.md) · [正式版验收清单](release-acceptance-checklist.md#首批-100-分发准备)

## C1 随包许可与授权

**建议三个包各自采用 MIT，前提是权利人逐包确认可授权的源码、文档、测试、既有贡献及署名。** MIT 便于商业项目和内部项目采用，随分发保留版权及许可声明。若明确需要贡献者专利授权条款，可选 Apache-2.0，并按其要求保留适用声明及处理 NOTICE。权利人或授权范围无法确认时，建议暂缓受影响的包，先补授权或更换相应文件并复验。 [MIT](https://opensource.org/license/mit) · [Apache-2.0](https://opensource.org/license/apache-2.0)

| 包 | 建议签署的许可范围与随包文件 |
| --- | --- |
| **Core** | 覆盖批准的 Runtime、Tests、Documentation~、README 和 CHANGELOG。Audio、Persistence 在各自发布时单独确认。 |
| **Transport** | 覆盖批准的独立 Transport Runtime、README 和 CHANGELOG。UnityWebRequest 由 Unity 内置模块提供。WebSocket、BestHTTP 和其他完整工程内容按各自来源核对。 |
| **UGUI/TMP** | 覆盖批准的独立 GGUI Runtime、README 和 CHANGELOG。Unity UGUI 2.0.0、TMP 及其资源继续走 Unity 的 UPM 依赖，消费方提供字体、场景与 Prefab。若以后要随包分发字体、Prefab、Unity 组件源码或完整工程资源，应单独确认其许可。 [Unity Companion License](https://unity.com/legal/licenses/unity-companion-license) |

各 UPM 包根目录放入批准的 `LICENSE.md`、适用的第三方声明与必要的 Unity 元数据，并在 `package.json` 写入对应 SPDX 标识。GitHub Release 说明列明授权适用的包 ID 和目录。逐包签字前核对版权持有人、实际归档文件和许可证文本，并重算归档 SHA-256。当前三份 1.0.0 待分发归档均缺包级许可及可核验的公开分发授权。 [实际归档清点](first-wave-p0-recheck.md#a1-首发范围与-a2-随包文件) · [Unity 包清单规范](https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/cus-pkg-lp/cus-pkg-development/cus-pkg-manifest/upm-manifest-pkg)

## C2 首发 API 与支持范围

### Core 1.0.0

- **建议承诺**基础运行时、事件/状态/对象池、代次令牌、资源预算与请求准入、路径与 GZip。以 19 个导出类型及其成员清单为签核附件，保留程序集标识。Audio 与 Persistence 为独立包。
- **建议支持** Windows 上的 Unity **2021.3.45f1**、**6000.3.13f1** 编辑器及各自的 **Windows x64 Mono Player**。包清单的 `unity: 2021.3` 作为安装条件，公开支持表列明实测补丁版本。
- **取舍**双版本支持覆盖旧项目迁移，后续修复要维护两条测试线。若维护资源只够单版本，可把首次支持收窄到 6000.3.13f1，并在发布说明标明 2021.3 使用者的迁移选择。签核以正式构件补齐两条已批准的测试线及独立 `0.3.0 → 1.0.0 → 0.3.0` 结果。 [API 清单](evidence/core-1.0.0-rc.2-api.txt) · [Core 候选验收](core-rc2-verification.md)

### GGNetwork Transport 1.0.0

- **建议承诺**六个导出类型中的 raw HTTP 请求与响应快照、流式下载、取消、重试、目标文件提交、宿主释放。维持诊断计数、`CompletionThreadId`、`RawHttpResponse.Capture` 当前可见性，列为稳定契约之外。业务签名、HttpDNS、WebSocket 和旧 Lua 桥接各自维护。
- **建议支持** Windows 上的 Unity **6000.3.13f1** 编辑器和 **Windows x64 Mono Player**，使用 UnityWebRequest 默认 TLS 信任链。其他补丁、平台和脚本后端按后续实测纳入。
- **取舍**保留可见性让完整工程与现有工具继续调用。把这些成员纳入稳定契约会增加对诊断语义和 Unity 原生适配入口的兼容义务。最终包验收覆盖 HTTPS、取消、超时、同路径互斥、旧文件保护及 `0.1.0-preview.5` 回退。 [API 清单](evidence/transport-1.0.0-rc.1-api.txt) · [Transport 候选验收及 Capture 调用证据](transport-rc1-verification.md)

### GGUI UGUI/TMP 1.0.0

- **建议承诺** `UIHost` 和租约、`UISystem` 与页面/窗口生命周期、`UIDialog`、`UILoading`、`UIWaiting` 及候选记录中的 UGUI/TMP 绑定接口。其余解析器、具体控件包装器、辅助控件及旧桥接成员保持可见。兼容使用 `0.1.0-preview.4` 导出组件制作的 UGUI Prefab，并复核脚本 GUID、引用与多宿主隔离。
- **建议支持** Windows 上的 Unity **6000.3.13f1**、**Windows x64 Mono、Direct3D 11、Overlay Canvas、单 EventSystem、Legacy Input Manager 和 StandaloneInputModule**。NGUI、Lua、Input System UI、触屏、手柄、其他 Canvas 模式及后端分开验收。
- **取舍**较窄的范围便于锁定 Prefab 与输入兼容性。把全部 40 个可见类型或新输入栈纳入承诺，需要补齐独立宿主、多宿主和实体输入证据。实体键鼠四项通过后再签 GGUI 的 R4。 [API 清单](evidence/ugui-1.0.0-rc.1-api.txt) · [Prefab 与候选支持矩阵](ugui-rc1-verification.md)

## C4 旧依赖、分发入口与发布顺序

### 三处旧依赖

建议首批发布时三处声明都**暂不升到 1.0.0**，继续保留各自的既有约束，给采用首批 1.0.0 的宿主提供显式固定示例。三处分别以旧声明版本及 1.0.0 通过了独立解析和编译，完整 Demo 覆盖新组合。继续正式承诺旧下限时，还需有该旧下限的消费路径运行时证据。 [下游最小宿主证据](first-wave-p0-recheck.md#a3-依赖锁和升级回退)

| 消费包 | 当前声明与建议 | 提升约束的取舍与验收 |
| --- | --- | --- |
| HttpDNS | Transport `0.1.0-preview.5`，首批保留 | 优先在 Transport 正式入口通过 R5 后评估下一版。升到 1.0.0 可统一 DNS 回退和取消路径的维护基线，旧 Transport 宿主需同步迁移。单测同域合并、TTL、原域回退和取消。 |
| GGUser Auth GGNetwork | Transport `0.1.0-preview.3`，首批保留 | 待 Transport 入口通过 R5，再用新版本适配包提高约束。应用可按自己的认证迁移窗口升级。补刷新、并发 401、取消和登出后旧响应隔离。 |
| GGUser Channels | Core `0.2.0`，首批保留 | 待 Core 入口通过 R5，再用新版本渠道包提高约束。可减少跨代 Core 维护成本，消费方需同时做登录、登出、渠道回调和模拟支付回归。 |

若你选择任一项提前提升，在对应的新消费包版本中改为 `1.0.0`，并先验证实际分发渠道和干净项目解析。GitHub Release 的附件用于下载，Git URL 固定于宿主的 `Packages/manifest.json`，Unity 包的 `package.json` 依赖使用版本号。采用 GitHub 首发时，消费方要显式装齐来源并锁定。要求按包名自动解析时，建议先验证受控 UPM scoped registry 的命名空间、权限、旧/新版本共存和回退。 [Unity Git 依赖规则](https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/upm-git-dependencies/upm-git) · [Unity scoped registry](https://docs.unity.com/en-us/engine/6000.3/manual/packages-list/upm-scoped)

### 推荐正式入口

以各源码仓库的 **GitHub Release 附件**作为首发下载入口。每个 Release 使用批准的包版本提交和独立标签，上传实际 UPM `.tgz` 与 `SHA256SUMS`，发布说明列出包 ID、提交、安装、迁移和回退说明。仓库可用时采用不可变 Release，发布前一次性附齐文件。Git URL 可作为源码安装入口，需从干净工程单独验证，并核对来源提交和包版本。CI 和 Demo 固定完整提交并保存 Unity 解析锁，R5 仍需回读实际分发的 tarball。GitHub 方案便于按现有仓库逐包上线，代价是多包宿主需显式锁定来源。若首发必须支持自动传递解析，选择 scoped registry，并为其安装、权限、精确构件和回退另做实测。 [GitHub Release 操作](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository) · [GitHub 不可变 Release](https://docs.github.com/en/code-security/concepts/supply-chain-security/immutable-releases)

| 顺序 | 正式下载入口与拟用标签 | Git 安装路径 |
| --- | --- | --- |
| 1 | [GGFramework-Core Releases](https://github.com/gonglei007/GGFramework-Core/releases) · `v1.0.0` | `https://github.com/gonglei007/GGFramework-Core.git#v1.0.0` |
| 2 | [GGFramework-GGNetwork Releases](https://github.com/gonglei007/GGFramework-GGNetwork/releases) · `transport-v1.0.0` | `https://github.com/gonglei007/GGFramework-GGNetwork.git?path=/Transport#transport-v1.0.0` |
| 3 | [GGFramework-GGUI Releases](https://github.com/gonglei007/GGFramework-GGUI/releases) · `ugui-v1.0.0` | `https://github.com/gonglei007/GGFramework-GGUI.git?path=/UGUI#ugui-v1.0.0` |

先签核各包，构建并验证本地最终归档，再按 **Core → Transport → GGUI** 逐包公开和回读。三包可分别签，GGUI 需先补实体输入。只有选了提升约束的消费包才进入后续版本变更，顺序跟随其上游的正式入口和复验结果。三包公开入口都通过后，再固定 Demo 的正式组合，复跑九阶段及回退，并更新 Docs 的正式矩阵和首页。回退使用上一组已验收的来源、归档和锁，后续修复发新版本。

## C3 GGUI 实体键鼠待验

- [ ] 实体鼠标打开 **Open dialog**，移开指针，确认初始描边在 **×**。
- [ ] **Tab** 从 **×** 到 **Yes**，**Shift+Tab** 从 **Yes** 回到 **×**。
- [ ] **Esc** 关闭并显示 **Dialog result: Cancel**，描边回到 **Open dialog**。
- [ ] 重新打开，用实体鼠标点 **Yes**，关闭并显示 **Dialog result: Yes**。

登记操作者、日期、Windows 环境、Player 的 EXE 与 Demo 程序集 SHA-256、依赖锁 SHA-256 和逐项结果。现有 D3D11 自动化 14 项通过，实体键鼠保持待验。 [Player 与锁哈希](first-wave-p0-recheck.md#a4-自动复验与实体输入夹具) · [实体输入历史](ggui-physical-keyboard-mouse-verification.md)

## 签署与放行记录

可直接填写下面三行。方案可填「同意建议」「附条件批准」或「暂缓」，并写明改项。权利确认人与维护人可以是同一人，分别记录签署依据。

| 包 | C1 权利确认人、许可、归档范围与凭据 | C2 维护人、API 及支持范围意见 | C4 标签、分发入口、下游决定与放行人 | R4 签署人、日期与最终构件证据 |
| --- | --- | --- | --- | --- |
| Core | 待填 | 待填 | Channels 待决定 | 待签 |
| Transport | 待填 | 待填 | HttpDNS、Auth GGNetwork 分别待决定 | 待签 |
| UGUI/TMP | 待填 | 待填 | 待填 | C3 待验，R4 待签 |

R4 签署附最终源码提交、实际文件清单、许可证和归档 SHA-256、Unity 解析锁、专项复验报告。GGUI 加附实体输入记录。公开入口按获批规格发布后，从干净项目下载并回读实际归档、版本、SHA-256、标签提交与锁，使用干净 Bundle 输出跑 Demo 九阶段并验证回退，留作 R5 证据。
