# GGFramework 正式版发布路线图

核对日期 **2026-12-09**。首批范围为 **Core 基础包、GGNetwork Transport、GGUI UGUI/TMP**。三个包分别批准、分别定版。候选版本建议使用 `1.0.0-rc.1`，实际版本由各维护仓根据承诺的公共契约确定。完整工程和其他独立包按自己的支持范围发布。 [首发验收清单](release-acceptance-checklist.md) · [包版本与兼容规则](https://semver.org/)

## 首批证据核对

**已有**表示查到了相应范围的记录。**部分**表示已有旧版本、源码或 Demo 集成证据。**待补**表示本次核对未找到能关闭该项的候选证据。下表的结论适用于所列版本和提交。

| 包与当前可取得的基线 | 已有证据 | 正式版仍缺的证据 |
| --- | --- | --- |
| **Core 主包**。稳定基线 `v0.3.0`，最新预览 `v0.4.0-preview.3`（`7bb636f`），包声明 Unity 2021.3。 | 基础接口已有接入说明和变更记录。早期资源缓存／请求准入预览在两个空宿主以本地 UPM 路径通过 Unity 2021.3.45f1、6000.3.13f1 各 104 项 Edit Mode，另有 38 项纯托管契约。Demo 的历史 Windows Player 基线用的是 Core `v0.4.0-preview.2`。 | 确定 `1.0` API 清单，明确 GZip、资源缓存和请求准入的纳入范围。用同一候选重跑所承诺的 Unity 最低版本和 6000.3，完成上一支持版本升级、Player 回归与独立宿主接入。若纳入 GZip，补候选的旧数据读回、坏数据和 Lua/C# 兼容记录。 |
| **GGNetwork Transport**。独立标签 `transport-v0.1.0-preview.5`（`c988306`），Unity 6000.3。 | 发布包可固定安装。文档定义了原始响应、主线程与取消、文件下载暂存和原子提交。历史 Demo 独立克隆实际锁定这一提交，并通过 Windows Editor 与 x64 Mono Player 的九阶段回归，含 HTTP、下载和取消。 | 在同一候选作独立宿主安装与旧包升级，检查并发、销毁和各阶段取消。用 Player 补实际 HTTPS、超时、HTTP 错误与重定向验证，并覆盖临时文件清理、同路径互斥及原文件保全。归档发布包和回退结果。 |
| **GGUI UGUI/TMP**。独立标签 `ugui-v0.1.0-preview.4`（`e9fd344`），Unity 6000.3。 | 公开了 Git 与 tarball 的安装方式、程序集引用、`UIHost` 挂接和窗口租约示例。历史 Demo 独立克隆锁定该包，并执行了 Windows Player 的 UGUI 阶段。 | 冻结导出包实际暴露的 API、程序集名与 Prefab 序列化兼容合同。用正式候选在独立 Canvas/EventSystem 宿主验证叠层、焦点归还、多宿主隔离、场景切换和窗口租约清理。提供旧 Prefab 升级与回退证据。完整版 GGUI 的 Prefab 来源契约单独按导出范围验收。 |

**固定证据来源**

- Core 的 [稳定标签](https://github.com/gonglei007/GGFramework-Core/blob/c0567a89ebf3837754eaf504ae10e93a184ea146/package.json)、[最新预览包清单](https://github.com/gonglei007/GGFramework-Core/blob/7bb636fafc54521676da4e7ac08a7d98e4ad9876/package.json) 和 [早期双 Unity 版本验证](https://github.com/gonglei007/GGFramework-Core/blob/965aa5c59412091762576212c1e79341aaefbb77/Documentation~/preview-0.4.0-validation.md) 对应不同版本。早期双版本验证可作为复测基准。
- [Transport 包与契约](https://github.com/gonglei007/GGFramework-GGNetwork/tree/c9883069717586a478aa5c21b57b15553da566f1/Transport) · [UGUI/TMP 包与接入说明](https://github.com/gonglei007/GGFramework-GGUI/tree/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI)
- [历史 Demo 验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/058f391925527b27ff0af94cbd1771358afa7afb/documents/showcase-verification.md#旧-http-与文件下载迁移回归)对应 `7fd311a` 的独立克隆，Editor 冒烟 97 项，Windows Player 冒烟 96 项，九阶段均通过。 [当时的锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/7fd311a7c925e8ee61a37e5a604a5549cc4395e3/unity_project/Packages/packages-lock.json) · [当时的验收阶段](https://github.com/gonglei007/GGFramework-Demo/blob/7fd311a7c925e8ee61a37e5a604a5549cc4395e3/ci/unity-regression.json)
- 本次查看的 [Demo 远端快照](https://github.com/gonglei007/GGFramework-Demo/blob/0571bf087583681a9749ebbf477a02a3c680ab11/unity_project/Packages/packages-lock.json)仍使用 Core `v0.4.0-preview.2`。工作区后续升级单独随候选验证；早期源码回归和本地候选包报告列作补充证据。

GitHub Actions 的 push 记录显示，Core 最新预览提交与本次核对的 Demo 提交对应的 Unity Regression 均已取消。本次以历史报告和锁文件确认已有覆盖，正式候选仍需新报告。对 Transport 和 UGUI/TMP 的上述包提交，按 push 事件查询未返回运行记录；两者的 Player 证据来自锁定该包的历史 Demo。 [Core 回归运行](https://github.com/gonglei007/GGFramework-Core/actions/runs/48209050140) · [Demo 回归运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/48208030164)

核对的三个包目录中未找到随包提供的 LICENSE 或 NOTICE 文件。对外分发前，维护人需要核对项目授权及第三方组件的再分发范围，并把所需文件随候选包归档。

## 分阶段路线

### 1. 冻结范围和候选包

各维护仓确定首发 API、版本底线、平台和脚本后端。建议先把 **Unity 6000.3.13f1 + Windows x64 Mono Player**列为三个包的共用基线。Core 若保留 Unity 2021.3 声明，增加该版本的兼容验证。每仓以固定 SHA 产出候选标签、可安装包、依赖清单和发布说明。维护人确认许可证和第三方再分发范围。

### 2. 完成独立接入、升级和故障回归

用候选标签分别执行干净安装、从上一支持版本升级、必跑 Edit Mode／Play Mode 和 Player 验收。每包至少有 Demo 与一个独立宿主的结果。三个包可并行推进。通用主线完成后，按清单补齐各包特有的失败路径和资源清理证据。

### 3. 验证发布组合与回退

Demo 将三包固定到准备发版的候选组合，复跑 Bundle、Editor、Player、UI 与退出清理。维护人演练从候选回退到上一支持组合，验证包锁、序列化资产和本地数据的恢复结果。按包签署清单，通过的包可以独立定版。正式版本的包字节如发生变化，重新核对最终标签和依赖锁。

### 4. 更新统一入口并推进后续包

Docs 汇总正式标签、最低版本、支持矩阵、迁移指南和可访问的验收证据。交互架构图更新为对应的发布快照。GGResource 的 Groups、Native AssetBundles、Version Store，以及 GGNetwork 的 WebSocket、HttpDNS 按同一清单分别进入候选。GGUser 的游戏服认证和渠道生命周期分批验收，原生登录与支付按明确支持的渠道积累真机与渠道沙箱证据。

[依赖与版本矩阵](../architecture/dependency-graph.md) · [交互式架构图](../architecture/ggframework-architecture.html)

## 后续发布单元 · GGClient ClientStartup

**2026-12-13 补录。** ClientStartup 以已发布的预览标签 `v0.1.0-preview.1` 为迁移和回退基线，当前计入 R1。包依赖 Core `0.4.0-preview.3`，声明 Unity 6000.7。宿主负责选择网络、更新、资源加载和场景切换策略。公开预览版有 Unity 6000.7.0f1 空宿主包测试及 Demo 组合回归。开发快照 `0.1.0-preview.2` 另有本地独立克隆的启动资源交接验收。

正式候选按独立包推进。先确认 `StartupFlow`、阶段、尝试上下文及一次性交接的稳定接口、所有权和主线程约束，再用同一候选完成干净安装、预览升级回退、独立宿主接入和 Windows Player 复验。真实产品宿主补验更新失败、回退政策、重试时的临时资源清理和场景归属。候选通过后归档构件、SHA-256、锁和测试报告，再办理授权、支持范围签署和正式入口回读。 [GGClient 验收项](release-acceptance-checklist.md#后续包-ggclient-clientstartup) · [预览包发布](https://github.com/gonglei007/GGFramework-GGClient/releases/tag/v0.1.0-preview.1)
