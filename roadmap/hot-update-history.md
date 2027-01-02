# 热更新发布与回退记录

[返回 Docs 首页](../README.md) · [快速开始](../README.md#快速开始)

## 热更新版本

[preview.17 接入与事故演练](../guides/hot-update/17-production.md)说明如何处置首屏失败、重复回退和清理中断。

[preview.16 发布验收手册](../guides/hot-update/16-production.md)覆盖停发后断网重启、独立续签、启动记账和整体回退。

[preview.15 发布与回退手册](../guides/hot-update/15-production.md)列出队列恢复、切版复核、CDN 切换前后检查和岗位验收条件。

[preview.14 回退预检与放量演练](../guides/hot-update/14-production.md)涵盖回退预检、候选修复、确认超时和 CDN 深度检查。

[preview.17 可选运行时](../architecture/architecture-diagram.md#preview17-可选代码运行时)介绍 ToLua、HybridCLR 和纯资源三种模式。发布隔离、稳定版续签和故障恢复见[处置手册](../guides/hot-update/13-production.md)。

**[统一热更新与整体回滚](../architecture/architecture-diagram.md#热更新与-lua-补丁)**　[preview.10 预发布版](../architecture/architecture-diagram.md#preview10-启动救援与续签)增加可信基线救援、稳定版续签、选择记录修复与 Lua 执行预算。[preview.9 预发布版](../architecture/architecture-diagram.md#preview9-稳定版与故障恢复)演示新用户分流、临时读取失败和 Lua 业务预检。[preview.8 预发布版](../architecture/architecture-diagram.md#preview8-撤回与启动确认)增加发布检查点、健康确认与撤回双路径。　[preview.7 启动恢复](../architecture/architecture-diagram.md#preview7-启动恢复)展示按版本隔离、撤回重放与健康回退目标。[preview.6 生产保护流程](../architecture/architecture-diagram.md#preview6-受保护发布撤回与启动确认)说明签名验证、紧急撤回和连续启动失败隔离。GGHotUpdate preview.5 的[统一热更新架构图](../architecture/architecture-diagram.md#统一热更新架构图)展示分组发布、候选目录清理和跨组提交。[热更新原理图](../architecture/architecture-diagram.md#热更新原理图)以 v1 → v2 升级为例，解释[临时回退](../architecture/architecture-diagram.md#preview5-候选安装与回滚持久化)后，为什么业务运行 v1，重启却可能回到 v2。

## 关联模块与回归

Demo 使用 ClientRuntime `0.1.3` 和 Flow、Recovery `0.1.0-preview.3`。GameClient 释放模块、根与会话，ClientFlow 释放场景。收回资源时按实例释放，断线后停止旧推送。[所有权验收](../roadmap/ownership-verification.md) · [P1 请求、资源、界面、兼容性与持久化验收](../roadmap/p1-verification.md) · 渠道 SDK 与游戏服认证分开接入。[模块边界与回归记录](../roadmap/module-boundaries-verification.md) · [上一轮四项修复](../roadmap/p0-lifecycle-verification.md)

## 知识库配套版本

复现这组文章请按[固定版本运行步骤](https://github.com/gonglei007/GameDevMind/blob/main/docs/工程实践/GGFramework.md#运行一次完整体验)检出 Demo [`e2a7586`](https://github.com/gonglei007/GGFramework-Demo/tree/e2a7586a1325fc8dd762b55d1105de81b9825154)，使用 Unity 6000.3.13f1 和 Core v0.3.0。接入当前模块请查各仓库的安装说明。
