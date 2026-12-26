# 整体架构概览

> 本文是 GGFramework 跨模块架构的顶层视图。模块自身的 API/接入细节见各仓库 README。

## 1. 定位

GGFramework 是面向 Unity 游戏客户端的一组**可插拔框架模块**，涵盖资源、网络、UI、用户系统、渲染特效、音频、数据管理和客户端启动。Demo 提供集成体验，项目可按需安装独立包。

通过[竖版总体架构图](architecture-diagram.md#1-分层架构总览目标态)了解各层职责，或打开[交互式架构图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html)查看包依赖与 Demo 接入关系。

## 2. 仓库拓扑（关键前提）

- 工作区根 `d:\Works\GGFramework` **不是 Git 仓库**，也**没有 `.gitmodules`**。
- 其下每个模块是**彼此完全独立的 Git 仓库**，需分别执行 Git 命令（推荐 `git -C <仓库绝对路径> <命令>`）。
- 各工程独立检出。开发者可以单独克隆 Demo，由 Unity 解析固定的公开 UPM 包；旧场景仍保留必要的兼容源码。

## 3. 模块职责

接入独立包时，按[包名、程序集与命名空间对照](package-names.md)填写 UPM、`.asmdef` 和 `using`。各包的依赖声明、固定源码和 Unity 宿主见[框架快照](framework-inventory.md)。

| 维护仓库 | 提供的能力 | 独立包与宿主的职责划分 |
| --- | --- | --- |
| **Core** | 单例、协程、任务、通用运行时工具 | `GGFramework.Core.Runtime` 保留全局类型及 `GGFramework.Core`、`GGFramework.GGTask`。音频与存档由独立仓库维护。 |
| **GGResource** | 资源组、加载、AssetBundle、版本管理、热更新和 Lua 补丁 | 独立包有各自程序集。完整工程还包含 `GGFramework.GGResource` 和旧资源系统的接入代码。 |
| **GGNetwork** | HTTP、下载、WebSocket、HttpDNS、待发送队列 | Transport、WebSocket、HttpDNS 和 Outbox 独立接入。宿主选择持久化方式与重试策略，业务定义消息语义。 |
| **GGUI** | 窗口、层级、焦点和对话框 | UGUI/TMP 导出包提供 `GGFramework.GGUI.Runtime`，宿主提供 Canvas 和 EventSystem。 |
| **GGUser** | 认证、渠道、会话生命周期和启动适配 | Session 提供 Hosting 程序集。Channels 保留旧 DLL 类型转发，游戏服认证按需接入 GGNetwork 适配器。 |
| **GGRendering** | 特效播放、实例复用、摄像机与全屏动效 | Effects 独立包提供播放能力，宿主提供资源。 |
| **[GGAudio](https://github.com/gonglei007/GGFramework-GGAudio)** | 音效声部、音乐、临时片段与 WAV | 保留 `GGFramework.Core.Audio` 命名空间，依赖 Unity Audio。 |
| **[GGData](https://github.com/gonglei007/GGFramework-GGData)** | 配置表、存档和可选安全存储 | Config 依赖 Newtonsoft JSON。Persistence 可单装，SecureStorage 依赖 Persistence 和 Android JNI。 |
| **GGClient** | 启动与交接、运行期模块、会话、流程切换和恢复 | Startup 与 Runtime 各自依赖 Core，Flow 与 Recovery 依赖 Runtime。 |
| **Demo** | 组合验证、示例业务和旧场景兼容 | 新示例使用 `GGFramework.Demo` 等命名空间。旧 Prefab 和 Lua 仍保留部分全局类型。 |

## 4. 集成方式：接线前 vs 当前

### 接线前——源码拷贝（vendoring，历史）

接线前模块之间**没有任何工程级依赖声明**：

- `manifest.json` 无跨模块 UPM 引用（除 GGNetwork 依赖 `com.ourpalm.ilruntime` 外全是 `com.unity.*`）。
- 无跨模块 asmdef 引用；四个库模块此前都**没有 `package.json`**（Core 是第一个）。
- 实际"依赖"靠拷贝：每个模块在 `Scripts/Dependency/Utils` 各存一份基础类（`Singleton`/`CoroutineUtil`/`GameDebugger`/`TaskSystem`/`ZipUtil`）；GGResource 被整包拷进 GGUI 与 Demo；GGNetwork 与 GGUser 各自拷贝 `UIAdaptor`/`LogAdaptor`；Demo 在 `ggsource/Scripts` 下扁平拷贝了全部模块。

详见 [源码拷贝集成与副本漂移](vendoring-drift.md)。

### 当前——UPM 独立包与旧场景兼容

GGResource、GGUI、GGNetwork、GGUser 和 Demo 五个完整工程通过 UPM Git URL 引用 Core，实际版本见[版本矩阵](dependency-graph.md#3-unity-版本矩阵)，并**删除本地 `Singleton`/`CoroutineUtil`/`TaskSystem` 副本**，基础三类漂移已根除。Core 也提供 `GZipText`，供完整 GGNetwork 和 Demo 的旧网络入口复用。GGNetwork 与 GGUI 的普通日志走 Unity，Demo 的旧日志与 ZIP 入口继续兼容原 Prefab 和 ToLua。[当前工具归属](vendoring-drift.md#2-拷贝范围)

Demo 也直接使用 GGResource、GGNetwork、GGUI、GGUser、GGRendering、GGAudio、GGData Config、GGData Persistence 和 GGClient 的独立包。各包职责、固定提交和遗留兼容范围见 [Demo 独立包与兼容代码](dependency-graph.md#demo-独立包与兼容代码)。

## 5. 关键结构性问题（治理清单）

1. **副本漂移**：接线前 68 组同名文件中 41 组内容不一致；源头修复不传播（曾出现 GGResource 的 bug 在 GGUI 副本已修、源头未修的反向漂移）。**Phase 2 后 `Singleton`/`CoroutineUtil`/`TaskSystem` 已单一源化、漂移根除**；Phase 3 按当时的第三方依赖做了副本对齐，后续的日志移除与 GZip 收敛见[当前工具归属](vendoring-drift.md#2-拷贝范围)。
2. **兼容命名**。Audio、Persistence 和 SecureStorage 延续 Core 历史标识。迁移时保留包 ID 和程序集引用，按[独立包对照](package-names.md)替换来源并验证锁文件。
3. **程序集边界**。分别核对独立包的 `.asmdef` 引用和宿主的依赖清单。旧场景仍有默认程序集和兼容脚本，不能从宿主目录推断独立包依赖。
4. ~~**Unity 版本三分裂**~~（已解决）：5 个完整工程现使用 6000.7.0f1，跨仓库可在同一环境编译和测试。见 [依赖图与版本矩阵](dependency-graph.md)。
5. **CI**：早期接线前没有自动化。目前各 Unity 仓由独立契约定义回归，范围与运行条件见[测试与 CI 现状](dependency-graph.md#4-测试与-ci-现状)。
6. **测试覆盖按模块维护**。GGClient 在包内维护启动流程测试，Demo 契约提供启动阶段的 Editor 和 Windows Player 回归。各模块的覆盖范围与运行入口见[测试与 CI 现状](dependency-graph.md#4-测试与-ci-现状)。

## 6. 工程卫生约定

- `.gitignore` 位于各**仓库根**（非 Unity 工程子目录），统一忽略：`*.csproj`、`*.sln`、`UserSettings/`、`.qoder/`。
- 由于这些生成物**早于忽略规则被提交**，补规则后必须再 `git rm --cached <精确路径>`（保留磁盘文件、可逆）才能真正解除跟踪。
