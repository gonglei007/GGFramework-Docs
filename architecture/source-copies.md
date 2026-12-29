# C# 源码副本与维护归属

[P2-04 扫描规则](../tools/check-source-copies.mjs) · [逐文件登记表及摘要](source-copies.json) · [框架版本](framework-inventory.md) · [历史迁移记录](vendoring-drift.md)

## 哪个仓库负责修复

共享行为在下表的维护仓修复并补测试。新业务从 UPM 引用对应能力。旧宿主只接收经过审查的兼容补丁，涉及类型名、Lua 导出、场景或 Prefab 引用时，先验证旧入口再删除副本。登记表的 `source` 是维护源，`consumers` 是兼容文件。路径首段 `GGResource` 等代表仓库名去掉 `GGFramework-`。

| 维护仓 | 维护范围 | 保留位置 | 源文件组 | 兼容文件 | 与维护源相同 / 不同 |
| --- | --- | --- | ---: | ---: | ---: |
| GGResource | 映射器、资源条目与 ResourceSystem | GGUI 完整工程的 `Dependency`、Demo 的 `ggsource` | 6 | 12 | 6 / 6 |
| GGNetwork | 旧请求、下载、记录与网络工具 | Demo 的 `ggsource` | 8 | 8 | 0 / 8 |
| GGUI | NGUI 扩展、窗口及系统接口 | Demo 的 `ggsource` | 32 | 32 | 18 / 14 |
| GGUser | 平台桥接、账号与旧 SDK 适配 | Demo 的 `ggsource` | 13 | 13 | 1 / 12 |
| **合计** | | | **59** | **65** | **25 / 40** |

本轮对照 [Demo eb01038](https://github.com/gonglei007/GGFramework-Demo/commit/eb01038309f4ec10a67b3988ed2b817cf055a0b8) 和 [GGNetwork f7ac625](https://github.com/gonglei007/GGFramework-GGNetwork/commit/f7ac62566815f4c587112c8ec49f2bb1d638445f)，扫描九个框架仓和 Demo 的 2,399 个 Git 受控 C# 文件。1,805 个位于第三方目录，594 个进入框架和宿主的文件名、类型名对照。逐文件摘要使用去除 UTF-8 BOM、统一 LF 后的 SHA-256，保留注释。文件内容有差异时，需结合用途判断是否存在功能偏差。

### 旧入口的实际调用

- Demo [StartUpCommand](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/ggsource/LuaFramework/Controller/Command/StartUpCommand.cs#L31-L36) 注册 ResourceSystem、UISystem、NetworkSystem、UserSystem。[Lua 启动脚本](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/LuaGame/Lua/Common/define.lua#L43-L47) 通过 LuaHelper 获取四个实例。[ToLua 配置](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/ggsource/Scripts/Editor/CustomSettings.cs#L266-L268) 还导出 UIBase 和 UIPage。
- GGUI 旧宿主的 [LegacyUIPrefabSource](https://github.com/gonglei007/GGFramework-GGUI/blob/3f86e93b3a1b776688b35e0e25a3a4f783f2b5a3/GGUI/Assets/Scripts/GGUI/Bridge/LegacyUIPrefabSource.cs#L42-L59) 经 ResourceSystem 获取 UI 条目，释放前检查条目身份。直接覆盖成 GGResource 完整工程的实现可能改变租借和释放行为。
- Core 维护 Singleton、CoroutineUtil、TaskSystem 和 GZipText。Demo [ZipUtil](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/ggsource/Scripts/Utils/ZipUtil.cs#L119-L123) 将 GZip 文本委托给 Core，保留 Lua 接口和 ZIP 归档适配。旧 GameDebugger 留在 Demo。

## 十组同名或独立适配

登记表的 `independent` 只放行审过的路径组合。独立实现演变为同一份代码也会触发检查。

| 组数 | 文件或类型 | 保留理由 |
| ---: | --- | --- |
| 2 | ObjectPool、GameObjectPool | Core 通用池与 Demo 旧 LuaFramework 池有不同生命周期 |
| 2 | BundleVersionStore、ResourceGroups | GGResource 完整工程的 Loxodon 包装、默认资源分组分别使用对应泛型实现 |
| 1 | RangeTransport、TransferFailure | GGNetwork 传输与 GGResource 测试替身 |
| 2 | Demo、UguiDemo | 各宿主负责自己的演示入口和界面 |
| 1 | Message | LuaFramework 消息与 GGNetwork WebSocket 协议消息 |
| 2 | LogAdaptor、UIAdaptor | GGNetwork、GGUser 各自维护回调契约，见 [ADR-0003](../adr/0003-phase3-改为副本对齐.md) |

**未注入弹窗时，确认请求默认拒绝。** [GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork/blob/bba683dbe648c658b215f637be02b1ff15f94732/GGNetwork/Assets/Scripts/GGNetwork/Adaptors/UIAdaptor.cs#L28-L46) 和 [GGUser](https://github.com/gonglei007/GGFramework-GGUser/blob/f5a47b898e46ae9650ec5fdbb16e09705c3389fd/GGUser/Assets/Scripts/GGUser/Adaptors/UIAdaptor.cs) 都返回 false，普通通知返回 true。两个模块保留独立适配器。GGUser 旧版 `11f54c9` 仍会默认确认，回退前需接入宿主弹窗。[两条渠道回调与回退验收](../roadmap/stability-verification.md#gguser-旧宿主)记录了兼容影响。

## 导出包与检查方法

九个内存包由各模块的 `Memory~/` 目录维护。Demo 通过 `tools/Sync-Memory.ps1` 复制到 `unity_project/Packages/<包 ID>/`。修改时先在维护仓提交，再同步 Demo，最后在 [框架源表](framework-sources.json) 更新相应的独立包提交并重新生成清单、API 和依赖快照。

固定版本检查将每个维护仓的内存包提交与 Demo 快照配对。默认分支检查使用两边各自的最新提交。两种检查都要求完整目录的 Git 树相同，覆盖 C#、原生插件、程序集定义、清单、元数据与文件模式。验证通过后只将该目录下的内嵌副本归到对应维护源。维护源仍参与全局重复检测，其他目录中的新增副本仍会报错。

固定版本检查使用 [框架源表](framework-sources.json) 和 [Demo 锁来源](demo-dependencies.json)。对分发提交与维护提交不同的包，本轮另读 67 个标签源码文件。每个已导出的文件须能定位到内容一致的维护源。GGUI 的 `UGUI/Runtime` 对照完整工程的 `Scripts/GGUI`，GGNetwork 的 `Transport/Runtime` 和 `HttpDNS/Runtime` 分别对照 `HTTP` 和 `HTTPDNS/Runtime`。其他导出按原路径比对。导出文件不计入宿主兼容副本。

在 Docs 根目录使用 Node.js 22 和 Git，父目录下准备各个 `GGFramework-*` 仓库及指定提交。无需导入 Unity 或检出工作树。

```sh
node --test tools/test-source-copies.mjs
node tools/check-source-copies.mjs ..
node tools/check-source-copies.mjs --heads ..
```

- 固定模式可用 `--demo <完整提交>` 替换 Demo 来源，检查仅改宿主源码、未改锁文件的组合。
- `--heads` 对比每个仓库当前 HEAD，供定时 CI 检查尚未更新到架构图的提交。它只检查维护树。标签比对单独由固定模式完成。两种模式都不会扫描未提交改动。
- 检查按文件名、顶层类型短名和忽略空白及注释的词元摘要归组。同项目的 partial 分文件可共享类型名。单一类型且至少 80 个词元时另比对替换自身类型名后的结构。第三方范围包括 LocalPackages、Plugins、ToLua 和 WebSocket 内置 SimpleJson，仍与第一方做词元和结构比对。仅第三方之间的重复不由本规则治理。
- 遇到新增路径、未知冲突、旧副本摘要变化、维护源消失或过期登记，检查失败并输出路径。优先删掉意外副本并改用包引用。若确需改动旧文件，应先核对维护源、补宿主回归，再逐路径更新摘要。退役旧入口时一并删除登记。新增同名例外须说明调用边界并列出准确路径。
- 这是文件级 C# 检查。大幅改写、拆分方法或同时修改类型名与结构的实现仍需代码审查。Lua、原生库、打包归档、预编译 DLL 与运行时加载结果不在此扫描范围。
