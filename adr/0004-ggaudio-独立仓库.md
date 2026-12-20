# ADR-0004 GGAudio 独立发布与兼容迁移

- 状态为已接受，日期为 2026-12-20。
- 相关决策见 [ADR-0001](0001-core-独立仓库.md) 与 [ADR-0002](0002-vendoring-转-upm-迁移路线.md)。

## 背景

[Core 的 Audio 子包](https://github.com/gonglei007/GGFramework-Core/tree/10dcb4e05dfaed3fdb683028c5400360c44bd49d/Optional~/Audio)有独立的运行时程序集、测试和音频设备要求，仅依赖 Unity Audio。音频的发布与验证可以独立于 Core 主包。

## 决策

由 [GGAudio](https://github.com/gonglei007/GGFramework-GGAudio) 在仓库根目录维护音频包。Demo 通过公开 Git 标签安装，锁文件记录解析提交。Core 旧目录仅提供迁移说明。

## 理由与取舍

保留 `com.gonglei.ggframework.core.audio`、`GGFramework.Core.Audio` 命名空间、程序集与已有 GUID，减少场景、脚本及程序集引用迁移。包名中的 `core` 是兼容标识，仓库归属以依赖 URL 为准。独立仓库需要单独维护发布、CI 和验收记录。

## 被拒方案

双仓维护源码会引入版本漂移。更换包 ID 会要求所有使用方修改依赖和测试清单，也可能造成新旧同名程序集并存。

## 影响

1. 将原依赖值替换为 `https://github.com/gonglei007/GGFramework-GGAudio.git#v0.1.0-preview.2`，保留原 `testables` 项并提交 Unity 生成的锁文件。
2. 从旧路径跟随 Core 的 `main` 安装的项目需切换来源。回退时同时恢复[原清单](https://github.com/gonglei007/GGFramework-Demo/blob/4fcb6865db452940849c800cedc7117db48ed819/unity_project/Packages/manifest.json)与[原锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/4fcb6865db452940849c800cedc7117db48ed819/unity_project/Packages/packages-lock.json)。
3. 独立包的 [Play Mode 回归](https://github.com/gonglei007/GGFramework-GGAudio/actions/runs/50596344044) 与 [Demo 验收](https://github.com/gonglei007/GGFramework-Demo/blob/d7df814badcafa1297f0e7b5679bde265845ff37/documents/showcase-verification.md#ggaudio-独立包回归)分别记录。移动端沿用历史记录的验证范围。
