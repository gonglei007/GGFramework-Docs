# 源码拷贝集成与副本漂移

下文保留拆分过程中的历史对照。当前维护来源、逐文件摘要和新增副本检查见[源码副本与维护归属](source-copies.md)。

## 1. 什么是 vendoring（源码拷贝集成）

在接线前的历史快照中，各模块的"复用"靠**把源码文件直接拷进另一个仓库**。拷贝进来的副本与被拷贝的源头**各自独立演进**，久而久之内容不再一致——这就是**副本漂移（drift）**。

## 2. 拷贝范围

| 被拷贝内容 | 拷入位置 | 现状 |
|---|---|---|
| 基础类 `Singleton` / `CoroutineUtil` / `TaskSystem` | 曾每模块各一份于 `Scripts/Dependency/Utils` | **已收敛到 Core 单一源（Phase 2），副本全删** |
| `GameDebugger` | GGNetwork/GGUI/Demo 各一份于 `Scripts/Dependency/Utils` | GGNetwork 与 GGUI 已移除副本并使用 Unity 日志。Demo 在 `ggsource/Scripts/Utils` 保留旧 Prefab 与 Lua 入口。 |
| `ZipUtil` | Demo、GGNetwork 各一份 | UTF-8 GZip 文本由 Core `GZipText` 提供。Demo 保留 `ZipUtil` 的 C#／Lua 接口和 SharpZipLib ZIP 归档适配。 |
| GGResource 文件 | GGUI 完整工程、Demo 旧场景 | 旧集成保留兼容源码，Demo 大厅使用独立资源包 |
| `UIAdaptor` / `LogAdaptor` | GGNetwork、GGUser 各一份 | 仍拷贝；**Phase 3 已处置**——`UIAdaptor` P0 回填 GGNetwork、`LogAdaptor` 除命名空间外已一致 |
| Demo 模块集成 | `ggsource/Scripts`（旧业务）与 `Packages`（独立包） | 见[当前依赖与兼容边界](dependency-graph.md#demo-独立包与兼容代码) |

## 3. 漂移清单

- **接线前：68 组同名文件中，41 组内容已漂移。**
- 典型多版本（接线前）：
  - `Singleton` ×5，存在 2 个版本（GGUser 版含非泛型 `SingletonLifetime.IsQuitting` 修复；其余为旧版）。**Phase 2 后统一到 Core 单一源（含 `IsQuitting` + `Application.isPlaying` 守卫），5 份副本全删。**
  - `CoroutineUtil` / `TaskSystem`：同样已收敛到 Core，副本全删。
  - `ResourceSystem` ×3，存在 3 个版本（仍待治理）。
  - `GameDebugger` ×3：Phase 3 曾对齐副本，现仅 Demo 保留旧兼容组件。

## 4. 漂移的危害（真实案例）

审查中发现的 **P0 缺陷**正是漂移的直接证据：

- canonical 模块 **GGResource** 的 `ResourceSystem.GetAssets<T>` 写着 `resourceObject.assetObject.GetType() is T`——`GetType()` 返回 `Type`，`Type is T` **恒为真**，泛型过滤形同虚设。
- 而 **GGUI 里的拷贝副本**早已被修成正确的 `assetObject is T`。
- 即：**下游副本修好了，源头反而是错的**，且修复没有回流。这类"反向漂移"在纯拷贝模式下无法被任何机制发现。

其它同源问题：任一模块修 bug / 重构 / 加特性，都不会传播到其它副本；要同步只能人工逐个 diff，成本极高且易漏。

## 5. 治理方向

1. **抽单一源**：把零第三方依赖的共享基础类（`Singleton`/`CoroutineUtil`/`TaskSystem`）收敛进 `GGFramework-Core`（已落地，见 [ADR-0001](../adr/0001-core-独立仓库.md)）；**Phase 2 已完成全部 5 消费方接线**。
2. **UPM 引用替代拷贝**：消费方经 UPM git URL 引用 Core，锁定 tag 版本（见 [ADR-0002](../adr/0002-vendoring-转-upm-迁移路线.md)）。
3. **引用与删副本同批**：因 `Singleton`/`CoroutineUtil` 在全局命名空间，接线时必须"引用 Core + 删除本地同名副本"一次完成，否则类型二义性编译错误。
4. **按用途确定归属**：当前共享的 GZip 文本实现由 Core 维护，项目日志、第三方 ZIP 归档及旧 Prefab／Lua 适配由各宿主维护。阶段性副本对齐见 [ADR-0003](../adr/0003-phase3-改为副本对齐.md)。

## 6. 如何自检漂移

对任意同名文件跨仓库比对（示例）：

```powershell
# 比较两个仓库里同名基础类是否一致
$a = "d:\Works\GGFramework\GGFramework-GGResource\...\Singleton.cs"
$b = "d:\Works\GGFramework\GGFramework-GGUser\...\Singleton.cs"
if ((Get-FileHash $a).Hash -ne (Get-FileHash $b).Hash) { "DRIFT: $a vs $b" }
```

批量普查思路：按文件名分组统计出现次数 >1 的文件，再对每组做哈希/diff，哈希不一致即为漂移。
