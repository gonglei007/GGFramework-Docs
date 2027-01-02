# LIC-02 商业插件调用与迁移计划

2027-01-02 · [许可专项](feature-iterations.md#许可与再分发专项) · [LIC-01 权属初审](license-audit.md) · [逐仓路径、GUID 命中与发布包摘要](evidence/lic-02-2027-01-02.json)

**建议第一批移出 Demo 的 DOTween Pro 套件与旧安装包、GGNetwork 的 CodeStage。** 普通版 DOTween、NGUI 和 Loxodon 仍有真实依赖，不能跟着清目录。本轮完成静态审查，未删除插件，未做删后 Unity 验证。LIC-02 继续进行。

## 结论速查

“可直接移除”指未发现需要先改业务代码的依赖，仍须在独立克隆中验证。“需要替代”包含改测试和隔离可选功能。“必须保留”指现有功能契约尚依赖它，未确认分发权的副本应改由使用者合法安装或在受控环境提供。工程依赖本身不授予公开分发权，见 [Unity Asset Store EULA 附录 1](https://unity.com/legal/as-terms)与[逐项授权缺口](license-audit.md#优先核查的公开副本)。

| 完整工程基线 | 可直接移除的候选 | 需要替代或先调整 | 当前必须保留的兼容路径 |
| --- | --- | --- | --- |
| [Demo `606b2d7`](https://github.com/gonglei007/GGFramework-Demo/tree/606b2d7e55e0f617f713f8872ae50ed21ce169aa) | DOTween Pro、Pro 示例、DemiLib 配套件，Build Report 旧安装包 | CodeStage 计数器、PoolManager 点击特效、Build Report 自动报告 | 普通版 DOTween 与 ToLua、EasyObjectPool、NGUI 旧界面、Loxodon 旧清单和加载 |
| [GGUI `13ba62e`](https://github.com/gonglei007/GGFramework-GGUI/tree/13ba62eed62f0a329d0710359bbde88a684f1c92) | 本轮没有无条件候选 | CodeStage 的编译测试，旧入口与独立 UGUI 示例分离 | 旧 Demo 场景的 NGUI、Loxodon 与编辑器隔离测试 |
| [GGResource `672eeea`](https://github.com/gonglei007/GGFramework-GGResource/tree/672eeea0900edc86e396c9b363ac1a338fbc7ef2) | 本轮没有无条件候选 | 将旧资源后端与 Editor 工具隔离 | 完整工程 ResourceSystem、Simulation、旧版本库适配及其测试依赖 Loxodon |
| [GGNetwork `e4a2f70`](https://github.com/gonglei007/GGFramework-GGNetwork/tree/e4a2f70a7f7a065fd19ccfc19de23618304996a7) | CodeStage 和残留的 Best HTTP (Pro) 目录元数据 | 有需要时外部安装 BestHTTP | 保留可选工厂、诊断和缺包行为。旧 TCP Pomelo 仍依赖 UnityWebSocket 目录 |

下文路径默认从各 Unity 工程的 `Assets/` 起算。Demo 为 `unity_project/`，其余三仓为同名工程目录。独立 UPM 包、完整工程和历史发布物分别判断。

## 第一批可移除项

| 处理单元 | 实际依赖与操作 | 验证重点 |
| --- | --- | --- |
| A1 · Demo 动画插件 | 移出 `LocalPackages/Demigiant/` 下的 `DOTweenPro/`、`DOTweenPro Examples/`、`DemiLib/`、`readme_DOTweenPro.txt` 和对应 .meta。三个 Pro 场景只作插件示例。未发现外部 Pro 类型或序列化 GUID 引用。托管程序集元数据表明 DOTweenProEditor 依赖 DOTweenPro、DemiLib、DemiEditor 和普通版编辑器，普通版 DOTweenEditor 引用 DOTween。按组处理，保留 `DOTween/` 和自己的 readme，核查设置面板反射加载。 | 空 Library 导入，打开 DOTween 工具，重生成 ToLua 绑定并对照差异，测试 Lua 弹出列表、帮助窗和灯光渐变。检查所有保留场景、Prefab、动画和 Player 的缺脚本与缺程序集。 |
| A2 · Demo 旧安装包 | 仅移出 `LocalPackages/BuildReport/Build Report Tool previous version (3.4.14).unitypackage` 及 .meta。它与当前执行构建回调的 Editor 源码分开，没有发现业务脚本导入它。 | 确认旧包不再跟踪，常规构建与当前报告行为保持。不要把整套 BuildReport 同批删掉。 |
| A3 · GGNetwork | `LocalPackages/CodeStage/` 共 17 个 C# 文件，连同示例和字体移出。外部脚本与场景未检出引用。`Best HTTP (Pro).meta` 仅是空目录残留，未找到插件本体。保留 `LocalPackages.asmdef`，网络主程序集和 Tests 仍引用它。 | 无插件、无 `GGNETWORK_BESTHTTP` 时运行 [TestOptionalBestHTTP](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e4a2f70a7f7a065fd19ccfc19de23618304996a7/GGNetwork/Assets/Scripts/Tests/TestOptionalBestHTTP.cs)、原生 HTTP、WebSocket 和 TCP 兼容检查。确认选择缺失后端仍明确失败，EagleEye 不会静默开启。 |

A1 的范围以[作者区分普通版和 Pro 的条款](https://dotween.demigiant.com/license.php)为准。普通版也要比对是否为允许分发的原版及随附文件。移出 Pro 不能替代普通版授权检查。

## 第二批先替代再移除

| 处理单元 | 有效调用或约束 | 具体迁移与验收 |
| --- | --- | --- |
| B1 · GGUI CodeStage | 未检出业务调用。[LocalPackagesCompilationTests](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/GGUI/Assets/Tests/EditMode/LocalPackagesCompilationTests.cs#L12-L27) 要求 Editor 源码列表出现 AdvancedFPSCounter 目录，直接删除会使测试失败。 | 同批更改该条断言并移出 CodeStage、其 Editor 的 .asmref、示例与字体。保留当前 NGUI 和 Loxodon 编辑器脚本的正向检查，以及 Player 不含 Editor 程序集和源码的反向检查。跑 Edit Mode、旧场景与 UGUI Sample。 |
| B2 · Demo CodeStage | [DebugTest](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/ggsource/Scripts/DebugTest.cs#L57-L62)动态创建 AFPSCounter 并设锚点。[GameDebugger](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/ggsource/Scripts/Utils/GameDebugger.cs#L110-L130)创建代码虽被注释，F2 和 ShowFPS 仍读取 Instance 并切换 OperationMode。旧 GGFramework.prefab 挂有 GameDebugger。 | 两处改调同一轻量显示接口，按需采样帧率和内存，设备信息只读一次。保留原开关、Lua 方法和无实例行为，诊断模块可不装。验证重复启停和进出场景不产生第二个面板，关闭时停止采样，再移出 CodeStage。 |
| B3 · Demo PoolManager | 唯一外部直接调用在 [ClickEffectCtrl](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/ggsource/Scripts/Utils/ClickEffect/ClickEffectCtrl.cs)，使用 PathologicalGames 的 SpawnPool 与 PrefabPool。未发现跟踪的文本资源挂载该脚本。LuaFramework 的 ObjectPoolManager 是另一套实现。 | 先查动态挂载及历史 Bundle。若入口已废弃，将整套点击示例一起退役。若保留，改用 Core 对象池和自有实例列表，保持定位、0.5 秒归还、保留 5 个、每 2 秒最多裁剪 2 个。按借出代次忽略旧定时器，销毁时回收。压测连点、禁用和切场。 |
| B4 · Demo Build Report | 没有外部显式调用，但 [PostProcessBuild](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/LocalPackages/BuildReport/Scripts/Editor/ReportGeneration/BRT_ReportGenerator.cs#L288-L323) 会自动运行，[工程配置](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/BuildReport/BuildReportToolOptions.xml#L3-L7)启用构建信息采集。Windows 与 Android 的构建脚本已读取 Unity 自带的报告。 | 先比对现有 CI 产物与人工使用的体积、资源明细需求。由 [ShowcaseTools](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/FrameworkShowcase/Editor/ShowcaseTools.cs#L296-L304) 和 [AndroidRegressionBuild](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/FrameworkShowcase/Editor/AndroidRegressionBuild.cs#L48-L57) 统一输出所需摘要。确认未使用的功能可退役后，移出插件、FuzzyString 与工程专用配置。核对失败退出码、报告字段和无弹窗构建。 |

## 第三批保留兼容能力并拆分

### Demo 的普通版 DOTween 和 EasyObjectPool

- [CustomSettings](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/ggsource/Scripts/Editor/CustomSettings.cs#L72-L112)在文件头定义 `USING_DOTWEENING`，导出 DOTween、Sequence、Tweener 和 Transform 扩展。已有 19 份 `DG_Tweening_*Wrap.cs`，此外还有 LuaBinder 与 UnityEngine_TransformWrap 等生成代码。[PopupListCommon](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/LuaGame/Lua/Game/Common/PopupList/PopupListCommon.lua#L82-L90)创建序列，[HelpWindowView](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/LuaGame/Lua/Game/Lobby/HelpUI/HelpWindowView.lua#L44)调用 DOScale 并等待完成。LuaHelper 和 LightSystem 直接调用 DOTween.To。先把业务用的缩放、序列、回调与灯光过渡收敛到自有接口，按需求保留外部安装路径。没有完成旧 Lua 契约对照前，不关掉导出宏或手删绑定。
- [VFXSystem](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/ggsource/Scripts/Systems/VFXSystem.cs#L23-L53)公开 MarchingBytes.EasyObjectPool 字段，[VFXSystemWrap](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/LuaGame/ToLua/Source/Generate/VFXSystemWrap.cs#L194-L213)有类型转换，`Publish/Prefab/GGFramework.prefab` 也引用其脚本。先用 GGRendering Effects 或 Core 池接管借还，另做序列化数据迁移和 Lua 字段兼容测试。确认旧 Prefab、重复播放、提前停止、退出清理通过后再处理插件，不能和 B3 一起删。

### GGUI 与 Demo 的 NGUI

1. **分开入口。** GGUI 启用的 [Demo 场景脚本](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/GGUI/Assets/Demo/Scripts/Demo.cs#L8-L23)初始化旧 ResourceSystem，场景引用 UIRoot。[UISystem.Awake](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/GGUI/Assets/Scripts/GGUI/Systems/UISystem.cs#L159-L187)在完整工程未注入时创建 NGUIImplementation。[UguiDemo](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/GGUI/Assets/Demo/Scripts/UguiDemo.cs#L43-L62)显式注入 UGUIImplementation，但切换场景仍会编译旧后端。先对齐[独立包导出范围](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/Packaging/export-hosted.mjs)，把旧实现、NGUIExtend、相关依赖和测试分到可选程序集，默认入口显式使用 UGUI。已安装旧后端时保留原场景和旧行为。
2. **保留实际验收。** Demo 启用 ClientStartup、FrameworkShowcase、UguiDemo。`UIRoot` 标签本身不能证明使用 NGUI。但 CI 的[关闭 Domain Reload 入口](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/FrameworkShowcase/Editor/ShowcaseLifecycleTools.cs#L39-L43)会先执行 [ShowcasePrefabChecks](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/FrameworkShowcase/Editor/ShowcasePrefabChecks.cs#L11-L27)，对三个 UISwitch Prefab 逐个要求缺脚本为 0、UISprite 为 8、普通 UIWidget 为 1。旧 ToLua 类型、Lua 调用、特效和热更资源也须一起迁移。
3. **按资产迁移。** Demo 插件目录外有 40 个文本 Prefab、26 份动画、10 份材质、4 份 .asset 和 2 个场景直接命中 NGUI GUID。另有 ConversionData.json 映射记录。21 个二进制 Prefab 中，LiuDong、SweepTween、SweepTween1、ZhaYan 包含匹配字节，先用 Unity 依赖查询和实际加载确认，再转换脚本、图集、Shader、动画属性和事件，输出新旧映射与缺失报告。
4. **双路径验收。** 公共工程不得留下丢脚本资源。使用迁移后的 UGUI 夹具验证启动、弹窗、切页与关闭 Domain Reload 连续两次进出。已授权的兼容工程保留三份原始检查及 [旧 UI 缓存升级](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/FrameworkShowcase/LegacyUiBundleUpgradeSmoke.cs#L42-L65)，验证老缓存、增量加载和失败回退。旧包仍绑定原脚本时，保留匹配的旧客户端或提供按客户端版本隔离的资源目录。

### 三仓的 Loxodon

| 仓库 | 保留原因 | 下一步 |
| --- | --- | --- |
| GGResource | [ResourceSystem](https://github.com/gonglei007/GGFramework-GGResource/blob/672eeea0900edc86e396c9b363ac1a338fbc7ef2/GGResource/Assets/Scripts/GGResource/Systems/ResourceSystem.cs#L104-L116)创建 SimulationResources，GBundleBuilder、路径解析及[旧版本库](https://github.com/gonglei007/GGFramework-GGResource/blob/672eeea0900edc86e396c9b363ac1a338fbc7ef2/GGResource/Assets/Scripts/GGResource/Resource/BundleVersionStore.cs#L9-L33)使用 BundleManifest 和 BundleUtil。运行时、Edit Mode 和 Play Mode 的 asmdef 均引用 LocalPackages。 | 先定义清单读取、路径、后端与卸载接口。默认组合用 Groups、NativeBundleLoader 和泛型 Versioning，旧清单解析、Simulation、版本库路径适配和 Bundles.Editor 单独装配。保留 [ResourceSystemTests](https://github.com/gonglei007/GGFramework-GGResource/blob/672eeea0900edc86e396c9b363ac1a338fbc7ef2/GGResource/Assets/Tests/EditMode/ResourceSystemTests.cs) 的真实 Bundle 测试，分别验证模拟加载、共享引用、失败释放与回退。 |
| GGUI | [Dependency 的 ResourceSystem](https://github.com/gonglei007/GGFramework-GGUI/blob/13ba62eed62f0a329d0710359bbde88a684f1c92/GGUI/Assets/Scripts/Dependency/Systems/ResourceSystem.cs)及解析器直接使用 Loxodon，Dependency.asmdef 引用 LocalPackages。只换掉 NGUI 不会消除这条依赖。 | UGUI 主路径改走宿主提供的资源加载与释放接口，旧 Demo 单独挂载适配层。检查页面销毁回收、路径映射和 Editor 程序集隔离。 |
| Demo | [示例 Bundle 与 Simulation](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.Bundles.cs#L68-L99)、[构建清单](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/FrameworkShowcase/Editor/ShowcaseTools.cs#L209-L249)、[回退版本库](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/FrameworkShowcase/HotUpdate/ShowcaseHotUpdate.cs#L48-L69)、旧 ResourceSystem、ToLua 和 AssetBuilder 均有引用。NativeBundleLoader 已接入部分加载路径。 | 先给旧清单和新清单各做读取测试，锁定文件名、路径、依赖和校验字段。独立替换构建端与读取端，验证 v1 安装、v2 激活、v3 校验失败、v2 缺失回退 v1、跨进程重开及旧缓存，不混用不同清单。再隔离旧适配与工具。 |

三仓的 `AssetBundleArchive.cs` 直接调用 LZ4 和 SevenZip。Android 分支的 BundleUtil、BundleManifestLoader 使用 Ionic.Zip。Demo 另有 UnityZip，GGUI 和 GGResource 未见同名 DLL，须先验证实际平台编译和依赖来源。保留 [LIC-01 的版本与许可待核项](license-audit.md#需要单独声明的内容)，桌面结果不能替代 Android 验证。

### GGNetwork 的可选后端

[GameNetworkSystem](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e4a2f70a7f7a065fd19ccfc19de23618304996a7/GGNetwork/Assets/Scripts/GGNetwork/Systems/GameNetworkSystem.cs#L12-L19)传入 BestHTTPFactory，但 [HttpNetworkSystem.Init](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e4a2f70a7f7a065fd19ccfc19de23618304996a7/GGNetwork/Assets/Scripts/GGNetwork/Systems/HttpNetworkSystem.cs#L109-L157)会清空该工厂并遵循开关，默认仍用 UnityWebRequest。不要删掉工厂类型或直接启用编译宏。仅在有合法插件的宿主中验证可选后端。另一个开关 [UseWebSocket](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e4a2f70a7f7a065fd19ccfc19de23618304996a7/GGNetwork/Assets/Scripts/GGNetwork/Systems/NetworkSystem.cs#L19-L22)默认启用内部客户端，切到 TCP 会实例化 [PomeloNetworkClient](https://github.com/gonglei007/GGFramework-GGNetwork/blob/e4a2f70a7f7a065fd19ccfc19de23618304996a7/GGNetwork/Assets/Scripts/GGNetwork/Socket/Implementation/PomeloNetworkClient.cs#L16-L35)。因此不能整删 LocalPackages。

## 同目录的其他依赖

下列项目随商业插件一起核对调用，不据目录名判断其商业属性。

- **可另批清理的候选。** Demo 的 Holoville/HOTween、Plugins/IngameDebugConsole 未发现外部类型和文本 GUID 引用。GameDebugger 的 debugConsole 字段指向 Prefab 内对象，先确认动态加载、原生 AAR 与调试入口。UnityZip/Ionic.Zip.zip 是另存的归档，不能据此删除正在使用的 DLL。
- **可选适配。** Demo 的 [UserManager](https://github.com/gonglei007/GGFramework-Demo/blob/606b2d7e55e0f617f713f8872ae50ed21ce169aa/unity_project/Assets/ggsource/Scripts/User/UserManager.cs#L166-L174)仍调用 StatisticSystem 和 CrashReport，分别引用 ThinkingAnalytics、Bugly。将宿主接口与厂商 SDK 分开，公共工程提供空实现，验证登录完成回调与无 SDK 启动。
- **保留到替代完成。** BetterStreamingAssets 用于旧启动和表文件枚举，JsonFx 用于 TextSystem，SharpZipLib 用于 ZipUtil 解包，Debugger.dll 引用 CString，MonsterLove 用于状态机，Demo 旧 NetworkClient 引用 Pomelo。不能因为新大厅改走 UPM 就整删。CsAsync 旧副本与 SimpleJson 按[原件对照](license-audit.md#旧源码副本对照)单独处理。ToLua 原生库沿用既有审核范围。

## 公开分发位置与验收

| 仓库 | 标签对应的完整源码树 | GitHub Release 附件 |
| --- | --- | --- |
| Demo | 无标签。当前 main 有上述副本，[历史提交](https://github.com/gonglei007/GGFramework-Demo/commit/e248dc2a980387f2c1fd349bde8e2a96798f95fd)移除了 BestHTTP，父版本仍需跟踪。 | 无 Release |
| GGUI | 3 个 UGUI 标签的完整树均有 CodeStage、NGUI 和 Loxodon | 无 Release |
| GGResource | 58 个标签对应 24 个提交，均有 Loxodon | 49 个 Release，48 份 .tgz 已查，另一个附件为 groups-validation.json |
| GGNetwork | 13 个标签的完整树均有 CodeStage | 1 个 Release，Transport preview.6 的 .tgz 已查 |

对照 GitHub 标签目标与本地 Git 树。逐个读取 49 个公开 .tgz 中的 735 条普通文件路径，未命中[清单所列筛查规则](evidence/lic-02-2027-01-02.json)。仅检查文件名及路径，未审定文件内容、改名副本、内嵌数据或最终游戏成品。GitHub 整仓源码下载和单独上传的 UPM 附件分别处理。历史标签、旧提交、镜像和已有下载副本由权利人决定处置，不能靠删除 main 文件消除。

**复核方法。** 在证据所列提交上用 `git ls-tree -r` 清点目录，按 `.meta` 的 GUID 反查文本资源并排除插件内部自引用。C# 与 Lua 关键词包含测试、注释和生成代码，须回读调用点。用 PE 元数据核对托管引用。二进制 Prefab 按 GUID 每字节高低半字节交换后匹配，结果仅作线索。另查宏、Editor 回调、asmdef、asmref、资源路径、动态加载、包导出脚本及构建场景。复核附件时以标签、文件名与 SHA-256 定位，按相同正则检查压缩包目录。

**场景与验证范围。** GGResource 的[构建设置](https://github.com/gonglei007/GGFramework-GGResource/blob/672eeea0900edc86e396c9b363ac1a338fbc7ef2/GGResource/ProjectSettings/EditorBuildSettings.asset#L7-L10)仍写着 `Assets/Scenes/SampleScene.unity`，GUID 对应的[实际场景](https://github.com/gonglei007/GGFramework-GGResource/blob/672eeea0900edc86e396c9b363ac1a338fbc7ef2/GGResource/Assets/Demo/Demo.unity.meta)为 `Assets/Demo/Demo.unity`。做 Player 基线时按 GUID 核对实际入口，避免选中 Loxodon 示例目录下的同名场景。GGNetwork 没有启用的构建场景，需显式指定测试入口。当前 GGUI、GGNetwork 的共享 CI 仅跑 Edit Mode，GGResource 另跑 Play Mode，均须单独补测受影响的 Windows Player 路径。

**逐批放行。** 每个处理单元单独提交，先保存现有构建与测试基线，在无旧 Library、无外部插件缓存的独立克隆执行该仓的 `ci/unity-regression.json`。Demo 还要覆盖有包与协程回退、ToLua 重生成、旧场景与热更缓存。涉及 Android 时补 APK 与真机记录。逐项记录已授权、已替代或已隔离的证据、测试链接和未覆盖项。发生回归时回退本批消费代码、配置、资源和锁文件，在受控环境复现，避免将未确认授权的副本重新公开。
