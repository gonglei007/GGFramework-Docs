# 版权归属与第三方再分发审查

2027-01-02 · [迭代与责任仓](feature-iterations.md#许可与再分发专项) · [首批签核单](first-wave-r4-signoff.md#c1-随包许可与授权) · [逐仓证据](evidence/license-audit-2027-01-02.json)

**首批仅 Core、Transport、UGUI/TMP 的自有导出文件选定 MIT 方案，三包均未签署。** 其余 35 个包、完整 Unity 工程、Demo 和 Docs 均未随之授权。使用者目前不能依据这个方案复制整个工程。公开可见和一般性再分发授权有区别，见 [GitHub 许可说明](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)。

**先处理已公开的副本。** Demo 包含 DOTween Pro DLL 和 Build Report 旧安装包，GGUI 与 Demo 含 NGUI 源码。请责任仓先核实[公开分发依据](#优先核查的公开副本)。没有依据的文件暂停新增分发，准备替换或改由使用者自行安装。仅给根目录加许可、补署名或排除出 UPM 都无法解决这些副本已可下载的问题。

## 逐仓追溯

下表以本次检出的 main 提交为准。年份取可达历史的作者日期，用于追溯，不能直接写进版权行。Git 署名出现 `gonglei`、`GongLei`、`gonglei007`、`GL`，Docs 另有自动同步账号。首批三包中 `GL`、`GongLei`、`gonglei` 已确认为同一贡献者的不同署名。其他署名单独核验。贡献者身份和版权归属分别确认。**11 仓的最终版权主体、年份和对外授权依据均待书面核实。**

| 仓库与快照 | 记录年份 | 包数 | 自有代码候选与需另查的来源 |
| --- | --- | ---: | --- |
| [Core `fa737f0`](https://github.com/gonglei007/GGFramework-Core/tree/fa737f09437c75e089fa604e226c14bdf3534ad1) | 2026 | 2 | 基础运行时与测试。核对通用工具和早期复用代码的授权边界，Memory 单独审。 |
| [GGNetwork `e4a2f70`](https://github.com/gonglei007/GGFramework-GGNetwork/tree/e4a2f70a7f7a065fd19ccfc19de23618304996a7) | 2022–2026 | 5 | Transport、HttpDNS、Outbox、WebSocket 和 Memory 分开。查旧 HTTP 驱动、Pomelo 客户端及 SimpleJson 来源。 |
| [GGUI `13ba62e`](https://github.com/gonglei007/GGFramework-GGUI/tree/13ba62eed62f0a329d0710359bbde88a684f1c92) | 2023–2026 | 2 | 独立 UGUI 与 Memory。旧 NGUI 扩展还有其他作者署名，单独查授权。 |
| [GGResource `fa1651b`](https://github.com/gonglei007/GGFramework-GGResource/tree/fa1651b449374cd8f36c03da59c9f806d5ba5884) | 2023–2027 | 10 | Groups、Loading、NativeBundles、Versioning、热更新四包、GGLua 与 Memory。区分适配器、宿主引擎和旧工程插件。 |
| [GGUser `df36c96`](https://github.com/gonglei007/GGFramework-GGUser/tree/df36c96eef27a19f9b65307e5454dc2328b295ac) | 2023–2026 | 6 | Auth、网络适配、Channels、Session、Startup 与 Memory。查旧 QuickSDK、ZhiShangSDK 和 NativeSDK 桥接代码来源，不把厂商 SDK 纳入。 |
| [GGClient `6d974b3`](https://github.com/gonglei007/GGFramework-GGClient/tree/6d974b3a070dd7f6fcb211095d3c36369cd49856) | 2026 | 5 | Startup、Runtime、Flow、Recovery 与 Memory。分别核对启动与运行期示例、平台探针及图稿。 |
| [GGRendering `e7ce566`](https://github.com/gonglei007/GGFramework-GGRendering/tree/e7ce56639ffcefc2475e2651e9c94f67e28d6168) | 2026 | 2 | Effects 与 Memory。区分运行时代码、测试和由 Demo 提供的特效纹理、配方及演示素材。 |
| [GGAudio `763333c`](https://github.com/gonglei007/GGFramework-GGAudio/tree/763333c85974802b1fe392b887f7169ba0e19021) | 2026 | 2 | 按 [ADR-0004](../adr/0004-ggaudio-独立仓库.md) 追溯 Core 迁出前代码及测试，另审 Memory。音频实现与音频文件分开。 |
| [GGData `0a87d7c`](https://github.com/gonglei007/GGFramework-GGData/tree/0a87d7cbbba2acb921d3d82e4897df59b046b032) | 2026 | 4 | 按 [ADR-0005](../adr/0005-ggdata-双包与发布边界.md) 回查 Persistence、SecureStorage 的 Core 历史及 iOS 桥接。Config、Memory 分列。 |
| [Demo `4c83f25`](https://github.com/gonglei007/GGFramework-Demo/tree/4c83f259207086753b866bb2ab3844cde71e70f8) | 2022–2027 | — | 仅把有来源的宿主与示例代码列为候选。分别核查 ggsource、LuaFramework、插件、资源、工具、生成绑定及内嵌包。 |
| [Docs `93292e1`](https://github.com/gonglei007/GGFramework-Docs/tree/93292e1dfb395dfaa88cd29b0a702617637d9e60) | 2026–2027 | — | 自有工具代码与技术文档分开。原创正文及图稿可另议 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，未选定。转载图、截图、标识和 PDF 另查。 |

9 个模块共 38 个不同包 ID，含 9 个 Memory。35 份直接清单和 GGNetwork 的 Transport、HttpDNS 及 GGUI 的 hosted 三份导出模板都没有 `license` 字段。Demo 另有 9 份内嵌 Memory 清单，同样缺少该字段，不重复计数。未发现 11 仓的根级统一许可。仓内有独立声明的文件仍按其自身条件审查。

## 首批 MIT 边界

依据 [L1–L3](first-wave-r4-signoff.md#14-项决策记录) 与[最近三包演练](wave-rehearsal.md#锁定的版本与文件)。下表文件数只标识演练版本。正式版加许可、变更清单后须重算。更早的 [1.0.0 演练](first-wave-1.0.0-distribution-verification.md)中 Transport 只有 22 个文件，不能替代含分段下载的复核。

| 方案 | 可申请 MIT 的范围 | 签署前核实与排除 |
| --- | --- | --- |
| L1 · Core · 74 文件 | 导出白名单内自有 `Runtime/`、`Tests/`、`Documentation~/`、随包说明、变更记录、清单及对应元数据 | 已同意 MainThreadDispatcher、PersistentPathResolver、FormatUtil、NetUtil 的通用代码按 MIT 开源。其他业务代码和商业资产不在授权范围内。版权主体、贡献凭据及签署待核实。排除 Memory、其他扩展、工程与 CI 工具。 |
| L2 · Transport · 24 文件 | [导出脚本](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e4a2f70a7f7a065fd19ccfc19de23618304996a7/Packaging/export-transport.mjs)映射的自有 HttpRequestDriver、HTTP/Raw 下的 C# 源码、程序集、说明及配套文件 | 追溯[旧驱动](https://github.com/gonglei007/GGFramework-GGNetwork/commit/548157126c7301cc06beba8459d9f77adfec4ff3)和[分段下载及失败处理](https://github.com/gonglei007/GGFramework-GGNetwork/commit/87163ff9eb97c70a093a98b4c0cb11ab33586a00)。Raw 目录会动态枚举，新增文件也要核查。排除 BestHTTP、HttpDNS、WebSocket、业务适配与宿主插件。 |
| L3 · UGUI/TMP · 79 文件 | [导出脚本](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/Packaging/export-hosted.mjs)列出的基础类型与适配文件、Abstraction、Hosting、Implementation/UGUI、自有随包文档和元数据 | 核查递归目录及 TextAdaptor 等散列文件来源。排除 NGUI、NGUIExtend、Unity/TMP 组件、字体、Prefab、图集及示例工程。API 稳定承诺的 15 个类型不等于授权文件范围。 |

三包当前均为 R3（60%）。经逐包批准后，才在对应发布包内写入含完整版权行的 [MIT 正文](https://opensource.org/license/mit)及清单声明。分发副本或实质部分时保留版权与许可声明。第三方即使同为 MIT 也要保留自己的版权行。独立包签核不自动覆盖 Git 仓库其他文件、历史标签或旧发布物。

## 优先核查的公开副本

[LIC-02 调用与迁移方案](lic-02-plugin-migration.md)按仓库区分直接移除候选、需先替代的调用及须保留的兼容路径，附[标签和发布包检查结果](lic-02-plugin-migration.md#公开分发位置与验收)。

逐项区分 Git 源码与可编辑资源、UPM 或压缩包、Player 内嵌分发。按 [Unity Asset Store EULA 附录 1 §2.2](https://unity.com/legal/as-terms)，获准随产品嵌入分发不能直接推出可在公开仓库提供原始资产。当前商店页面用于识别风险，最终核对实际取得版本、渠道、当时条款、席位和额外书面许可。

| 组件和已跟踪位置 | 现有依据 | 处理建议 |
| --- | --- | --- |
| Demo · [DOTween Pro](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Assets/LocalPackages/Demigiant/DOTweenPro/readme.txt)、编辑器 DLL、示例、DOTween 与 DemiLib | [作者条款](https://dotween.demigiant.com/license.php)区分普通版和 Pro。Pro 对参与者许可和插件再分发另有限制。普通版的标准源码原样分发也有版权、免责声明和 readme 要求。 | 优先核对 Pro 公开提供 DLL 和示例的授权。普通版核版本、是否修改及发行形态，DemiLib 单查。不能用 HOTween 的许可覆盖。 |
| GGUI、Demo · [NGUI](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/GGUI/Assets/LocalPackages/NGUI/Scripts/Internal/UIWidget.cs)、FreeType 及配套素材 | 源码署名 Tasharen，见[厂商许可选项](https://www.tasharen.com/?page_id=1758)。[扩展目录](https://github.com/gonglei007/GGFramework-GGUI/tree/13ba62eed62f0a329d0710359bbde88a684f1c92/GGUI/Assets/Scripts/GGUI/NGUIExtend)中 TweenAlphaAddon、TweenValue、UIAnimation、UIWidgetFlash 署名 Ren Yunhao，TweenAlphaRespective 署名 ygp。 | 分别核对 Tasharen 版本、修改及源码共享权、扩展作者授权、FreeType 版本及许可。排除这些目录后再验证 UGUI。 |
| GGResource、GGUI、Demo · LoxodonFramework | 三仓 [Notices.txt](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/GGResource/Assets/LocalPackages/LoxodonFramework/Notices.txt) 内容一致，注明 Asset Store EULA 及三类例外。部分[文件头](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/GGUI/Assets/LocalPackages/LoxodonFramework/Scripts/Framework/WeakDelegateExtensions.cs)另有 Clark Yang 的 MIT 文本。 | 按文件对照确切发行版。可证明 MIT 的源码保留原文，示例、其他脚本、贴图及插件不能整体推为 MIT。压缩库见下表。 |
| GGNetwork、GGUI、Demo · CodeStage/AdvancedFPSCounter。Demo · BuildReport、旧版 3.4.14 的 `.unitypackage`、PoolManager | [Advanced FPS Counter](https://assetstore.unity.com/packages/tools/utilities/advanced-fps-counter-14656) 与 [Build Report Tool](https://assetstore.unity.com/packages/tools/utilities/build-report-tool-8162) 当前标记标准 EULA。[BuildReport/license.txt](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Assets/LocalPackages/BuildReport/license.txt)只说明 FuzzyString。[PoolManager](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Assets/LocalPackages/PoolManager/PoolManager.cs)指向专有协议。 | 分开查脚本、编辑器工具、旧安装包与字体。优先移出缺少授权的可导入副本，或提供不含插件的安装方式。 |
| Demo · [Bugly](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Assets/Plugins/BuglyPlugins/BuglyAgent.cs)、ThinkingAnalytics、EasyObjectPool、BetterStreamingAssets、IngameDebugConsole（含 AAR）、CString、Debugger、JsonFx、SharpZipLib。GGNetwork 与 Demo · UnityWebSocket | Bugly 源码有 Tencent 保留权利声明。其他名称或 .meta 中的 Free 标签不足以确认这份源码、二进制及修改版的许可。 | 逐项找原始版本、构建来源与协议。核查旧 SDK 的示例、原生插件与 SDK 本体。GGNetwork 的 Best HTTP (Pro) 路径只见目录 .meta，另有接入代码，未据此认定带有 Pro 本体。 |

## 需要单独声明的内容

以下给出可核实的条件与缺口。确认实际版本、修改内容及分发渠道后，在对应模块、包或成品提供适用的声明和原文。不能用这张表替代随附许可。

| 范围 | 依据和应随附的内容 |
| --- | --- |
| SimpleJson 与 Pomelo | GGNetwork WebSocket 包已有 [SimpleJson MIT 声明](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e4a2f70a7f7a065fd19ccfc19de23618304996a7/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/Third%20Party%20Notices.md)。GGResource、GGUI、GGUser 的 LocalPackages 中还有带 Outercurve 署名的副本，逐份保留版权行与完整许可。Pomelo 客户端代码另追来源。 |
| CsAsync | [Demo 的锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Packages/packages-lock.json)固定 unity-v0.1.0-preview.1。该版本[包清单](https://github.com/gonglei007/CsAsync/blob/ea1a65365a822fab68c40e3d864da93a4cb1dd8a/Packages/com.gonglei.csasync/package.json)与[许可正文](https://github.com/gonglei007/CsAsync/blob/ea1a65365a822fab68c40e3d864da93a4cb1dd8a/Packages/com.gonglei.csasync/LICENSE.md)确认 MIT，保留 CsAsync Contributors 声明。Demo、GGUI、GGResource 的旧 `Assets/LocalPackages/CsAsync` 分别比对上游版本与改动，不能直接套用新包许可。 |
| Loxodon 的压缩插件与 Demo UnityZip | [LZ4](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/GGResource/Assets/LocalPackages/LoxodonFramework/Plugins/Editor/LZ4-License.txt)按 BSD-2-Clause 保留版权、条件及免责，二进制需在随附材料中复现。[Ionic.Zip](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Assets/LocalPackages/UnityZip/Ionic.Zip/License.txt)按 [Ms-PL](https://opensource.org/license/ms-pl) 区分源码和编译形式，保留原声明，连同 `Ionic.Zip.zip` 复核。**SevenZip 待定**，总说明写 LGPL v3.0，[随附文本](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/GGResource/Assets/LocalPackages/LoxodonFramework/Plugins/Editor/SevenZip-License.txt)写 2.1 或更新，并列部分 BSD、unRAR 限制。核对实际 DLL、对应源码、修改与交付方式，不能仅凭文件名选版本或认定例外适用。 |
| Demo 工具与 Lua | BuildReport 中 FuzzyString 随附 [EPL 1.0](https://www.eclipse.org/legal/epl/epl-v10.html)，复核源码可获方式和修改。HOTween、MonsterLove StateMachine、Luvent、lua-state-machine 及部分 [ToLua 文件](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/unity_project/Assets/LuaGame/ToLua/Core/LuaAttributes.cs)有 MIT 文本，按文件保留原作者。[Android ARM64 ToLua 核查](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/documents/android-regression.md#arm64-tolua-再分发核查)发现，库文件与公开对照件仅构建标识不同，完整再分发凭据仍待核实。分别核实 LuaFramework、生成模板、LuaJIT、ToLua 原生库与工具、cjson、dkjson、lua-step、luabitop、pbc、pblua、sproto 的来源和链接组件。[奖励适配器](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/tools/reward-guard/README.md)有单独构建来源，不能替代底层库授权。 |
| GGResource 与 Demo 热更矩阵 | [HybridCLR 适配器](https://github.com/gonglei007/GGFramework-GGResource/blob/fa1651b449374cd8f36c03da59c9f806d5ba5884/HotUpdate.HybridCLR/package.json)依赖 10.0.0。[矩阵脚本](https://github.com/gonglei007/GGFramework-Demo/blob/4c83f259207086753b866bb2ab3844cde71e70f8/tools/runtime-matrix/Invoke-Matrix.ps1#L40-L46)固定的 [Unity 包](https://github.com/focus-creative-games/hybridclr_unity/blob/9795afcc307bc8ca4ea3f2e95b89f5a9595df7db/LICENSE)、[原生代码](https://github.com/focus-creative-games/hybridclr/blob/9efffe6d22efa1a517428e395542a6867601f3bf/LICENSE)和 [il2cpp_plus](https://github.com/focus-creative-games/il2cpp_plus/blob/8b5090008ec8db1971ba9c47fefbd399524ff3bc/LICENSE)根许可均为 MIT。保留各自声明，另审 Unity 原始代码、工具链与最终 Player。ToLua 适配层由宿主注入 VM，另核实际携带的 DLL、SO、bundle 和脚本。 |
| 字体、图像、音频与文档 | GGNetwork 的 LiberationSans 有 [OFL 1.1](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e4a2f70a7f7a065fd19ccfc19de23618304996a7/GGNetwork/Assets/Demo/UI/TextMesh%20Pro/Fonts/LiberationSans%20-%20OFL.txt)，保留字体版权与许可，修改时核对保留名称。三个 CodeStage 示例中的 FZY3JW、VeraMono 及 Bold 分开核实。GGUI 图集、Demo 背景与音效、Docs 封面、截图、跨仓复制图和 `handbook-preview.10.zip` 内 PDF 分别登记原件、作者、嵌入字体、改编与再发布范围。 |

## 旧源码副本对照

在各仓 Unity 工程的 `Assets/LocalPackages/<组件>` 下，用 `git ls-tree -r <提交> -- <目录>` 列出跟踪的 .cs 文件，按组件内相对路径与 Git blob ID 同时相同计数。相同文件可以共用来源比对记录，各仓的许可凭据和实际分发方式仍须核实。此处不含素材、二进制或 UPM 包。

| 组件与对照仓 | 其他仓与一致文件数 | 需要分开核查的内容 |
| --- | --- | --- |
| CsAsync · GGResource | GGUI 8/8，Demo 0/8 | Demo 在 [70c0c9a](https://github.com/gonglei007/GGFramework-Demo/commit/70c0c9a92bdc5985938bddecbef84650eb84819b) 隔离回退路径。TaskCallback.cs 移到 Source/Fallback，内容仍相同，其余七份文件需查差异。 |
| SimpleJson · GGResource | GGUI、GGUser 各 1/1 | 单独比对 GGNetwork WebSocket 包里的实现与声明。 |
| CodeStage · GGNetwork | GGUI、Demo 各 17/17 | 复用源码清点结果，另查字体和各自授权。 |
| NGUI · GGUI | Demo 234/235 | 仅 Scripts/Editor/NGUIContextMenu.cs 内容不同。 |
| LoxodonFramework · GGResource | GGUI 231/232，Demo 229/232 | 两仓的 BuildVM.cs 都与对照仓有差异，Demo 另有 BundleSetting.cs、Executors.cs。 |
| UnityWebSocket · GGNetwork | Demo 19/25 | 分别查 EventManager、PomeloClient、ClientTest、HeartBeatService、Protocol、Transporter。 |

## 需要谁确认

| 责任方 | 待确认事项与可接受的记录 |
| --- | --- |
| 项目负责人、原业务项目权利人 | 逐包确认版权主体全称、年份及个人、职务作品、委托或转让关系。关联提交署名与贡献范围，核实第三方贡献是否允许按 MIT 公开改编、复制和再分发。先查 L1 四组文件、L2 两次引入及 L3 自有适配。 |
| 各仓维护人、采购或资产负责人 | 每项记录仓库、路径、提交或摘要、上游版本、修改、许可版本、原权利人、授权渠道及证据编号，分别标记公开 Git、可编辑包、二进制成品和宣传展示的权限。合同、订单、席位及人员信息私下保存，公开文档只放可公开的结论与编号。 |
| 发布负责人 | 对照实际导出文件逐项标注自有、第三方、已排除或待确认。未核清的内容先隔离。已有公开副本另查历史标签、Release 附件、Git 历史和镜像，必要时由权利人指定处置方式。保留原记录，未经批准不改写历史。 |

**验收办法**　逐包记录确认人、日期和风险处置。把结论登记到 [C1](first-wave-r4-signoff.md#c1-随包许可与授权)，核对公开 Git 安装路径、解包文件清单、SHA-256、随附声明和实际成品。对不在该包内的宿主风险单列跟踪。未获授权的包继续暂缓签署，其他包依原有条件独立评审。

## 如何复核

1. 以[清点快照](evidence/license-audit-2027-01-02.json)中的仓库和完整提交为准。用 `git shortlog -sn <提交>` 与 `git log --format="%as %an" <提交>` 重查作者和日期。用 `git ls-tree -r <提交>` 对照路径和 Git blob ID，用 `git show <提交>:<路径>` 查看原文。忽略本地草稿和同一仓库的额外检出。
2. 将 `manifestsWithoutLicense` 中九仓包 ID 去重，与[架构清单](../architecture/framework-architecture.json)比对。架构文件用于核对 ID，版本以具体清单及消费锁为准。`noticeBlobs` 收录 17 份具名许可、声明及字体条款，另查源码头和 README。`binaryFontArchiveBlobs` 列出 54 个二进制、字体及压缩文件路径，跨仓副本分别计数。
3. 本轮为静态初审。检查跟踪文件、声明与代表性源码头，抽查压缩包目录和公开上游条款。未穷尽每个历史标签、嵌套文件、传递依赖及编译产物，未核实非公开合同或购买记录。未检出声明不能证明侵权，也不能证明可再分发。
