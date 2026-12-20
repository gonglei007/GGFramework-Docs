# ADR-0005 · GGData 双包与发布边界

已接受，2026-12-20

## 背景

Persistence 提供文本比较交换、账号路径、存档认领与待处理操作。SecureStorage 通过 ITextStore 和 CompareExchangeTextFile 复用这些机制。两个运行时均无 Core 主包引用。移动平台密钥与旧档迁移需要单独验证。

## 决策

[GGData](https://github.com/gonglei007/GGFramework-GGData) 统一维护两个 UPM 包，按包名前缀分别打标签。Demo 仅安装 [Persistence](https://github.com/gonglei007/GGFramework-GGData/releases/tag/persistence-v0.1.0-preview.2)。SecureStorage 保持实验性，仅双包回归宿主显式安装它和 Persistence。

保留原 Core 包 ID、命名空间、程序集、25 个 GUID、原生插件配置和文件格式。旧提交仍可回退。恢复锁文件不会自动撤销加密迁移，启用前请备份整个存档目录。[安装与回退](https://github.com/gonglei007/GGFramework-GGData#安装与迁移)

## 取舍

分仓维护两个包会增加存储契约变更的协调成本。合成一个包又会把平台依赖带入普通存档项目。双包共仓允许独立选装和联合回归。访问路径选择仍归 Core 和宿主，账号授权归 GGUser，网络确认与重试归 GGNetwork，启动与退出时机归 GGClient。

## 验收与后续

[双包回归](https://github.com/gonglei007/GGFramework-GGData/actions/runs/50602025785)覆盖 Windows Edit Mode 和 Player 的恢复与冲突。[Demo 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/aaf2e45b09cf3832322e4a8f4f13c50d6a9b0fd3/documents/showcase-verification.md#ggdata-persistence-独立包回归)验证普通存档接入。Android 和 iOS 需分别完成设备验收。配置读取和类型化存档按[迭代计划](../roadmap/feature-iterations.md)推进，当前未提供这些包。
