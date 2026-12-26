# 场景、资源和推送所有权验收

2026-12-26 · [验收清单](release-acceptance-checklist.md) · [架构快照](../architecture/framework-inventory.md) · [运行时调用图](../architecture/runtime-paths.md) · [机器可读报告](evidence/ownership/verification.json)

本次在 Windows 上使用 Unity 6000.7.0f1。框架以各仓固定源码和独立包导出为准。Demo 验证五个包同时升级，Loading 另用最小宿主验证。以下为本机执行仓库 CI 脚本的结果。

## 四项 P0

| 调整 | 调用证据与边界 | 实测结果 |
| --- | --- | --- |
| 依赖基线 | [框架源](../architecture/framework-sources.json)与 [Demo 锁快照](../architecture/demo-dependencies.json)分别追踪。四阶段验收时 HotUpdate 运行时为 `91a73f2`，Editor 固定到带 JSON 发布配置的 `d869c8f`。两者均为 preview.8。当前架构图展示后续合入的 preview.9。 | 9 仓、27 包、6 个 Unity 宿主、18 条框架内部包依赖和 18 条跨包程序集引用检查通过。Demo 24 包、15 条内部依赖一致。故意写错包版本、依赖边、同版本 Editor 提交时，检查均失败。 |
| GGClient | [Runtime 0.1.3、Flow 与 Recovery preview.3](https://github.com/gonglei007/GGFramework-GGClient/commit/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0) 同步升级。ClientFlow 控制场景退出，借用方只能释放自己创建的子作用域。旧 Scope 保留，主动结束活动场景会抛出 InvalidOperationException。 | 独立宿主 50 项通过，Editor 和 Windows Player 各 15 项行为检查。覆盖旧入口、强制转换、取消、换号、失败清理和重入。 |
| GGResource | [Groups preview.4 与 Loading 0.1.2](https://github.com/gonglei007/GGFramework-GGResource/commit/23666d35260333ef1fb18737ce052e4328cac673) 按实例释放。旧 Retain/Release 只按同键先后顺序配对。Clear 结束全部持有，跨 Clear 或需要乱序释放时用 AcquireAsset 的句柄。没有待配对持有时仍允许按名移除无引用缓存。 | 资源工程 55 项 EditMode、3 项 PlayMode。最小宿主 22 → 24 → 22 → 24 项通过。两次相同版本的 3 包、58 个文件及锁快照一致。 |
| GGNetwork | [WebSocket preview.3](https://github.com/gonglei007/GGFramework-GGNetwork/commit/66fe494ebebf26177af9da286a8ec76da3b13292) 新增 Subscribe 和 SubscribeJson。断线、销毁、重连均中止旧推送的剩余分发。独立退订只影响本订阅，仍有效的订阅继续接收新连接推送。 | 网络工程 189 项通过，含 4 个真实协议帧驱动的重入测试。Demo 另用本机回环服务器验证第一个回调 Dispose 后，第二个回调未收到该推送。 |

[GGResource 整合提交](https://github.com/gonglei007/GGFramework-GGResource/commit/3c2baf7d9d39110a008a3a615db5d29a36a9990a) 保留发布配置和独立的 [HotUpdate preview.9](https://github.com/gonglei007/GGFramework-GGResource/commit/79dbcf79ed9ba4ed2408f26563937f18264c497d)。独立资源工程实测对象是 `23666d3`，与整合提交的 `GGResource/` 工程目录无差异。Demo 的两份锁都保留 Editor 新提交及 Newtonsoft.Json 依赖。Demo CI 工具测试 35 项、文档锁测试 2 项通过。

## 同一工程升级、回退和恢复

[A · cf9151e](https://github.com/gonglei007/GGFramework-Demo/blob/cf9151e6cb5761037f717d3224b36649a8970a26/unity_project/Packages/packages-lock.json) 与 [B · 5a9d83a](https://github.com/gonglei007/GGFramework-Demo/blob/5a9d83aa5654d0bc0da3f8dcfacd8d9a9db61ccd/unity_project/Packages/packages-lock.json) 同时切换宿主源码、manifest 和锁文件，复用同一 Library。每阶段重新构建 Windows x64 Mono Player，运行启动、生命周期、UGUI、音频、冒烟和 D3D11 性能检查。下表使用验收器汇总的测试和断言数。

| 版本 | EditMode | PlayMode | Editor 冒烟 | Player 冒烟 | 回归阶段 | D3D11 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 基线 A | 309 | 15 | 230 | 229 | 11/11 | 通过 |
| 升级 B | 312 | 15 | 233 | 232 | 11/11 | 通过 |
| 回退 A | 309 | 15 | 230 | 229 | 11/11 | 通过 |
| 再升级 B | 312 | 15 | 233 | 232 | 11/11 | 通过 |

两次 B 的 [Editor 与 Player 必测场景](https://github.com/gonglei007/GGFramework-Demo/blob/5a9d83aa5654d0bc0da3f8dcfacd8d9a9db61ccd/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.OwnershipVerification.cs) 均通过。第一项尝试释放借用上下文，第二项用真实 Texture2D 和 ShowcaseHit Prefab 实例做同名替换，第三项在回环 WebSocket 推送里销毁客户端。两次 A 均不含这三个新断言。

| 缓存回读 | Git 包 | 内部依赖 | 源码与清单文件 | 锁文件 SHA-256（LF） |
| --- | ---: | ---: | ---: | --- |
| [A 安装快照](evidence/ownership/installed-A.json) | 24 | 15 | 232 | `abb7d1b15722bb6f0c50a3e76a3f61cec4476cc70e8e779f27f9fc5fa41d7b81` |
| [B 安装快照](evidence/ownership/installed-B.json) | 24 | 15 | 232 | `31834d1f3acf349a878af723d869f4a34fe3d675d1f5ffe21d481d0d07de95aa` |

本次进程将 Git 地址解析到本机隔离仓库，用标签或完整提交核对 PackageCache 中的 package.json、C#、asmdef 与 asmref。每阶段均无内部版本差异。回退后 A 的安装快照逐字节恢复，再升级后 B 的快照与第一次升级一致。报告保留阶段起止时间、结果摘要与原始报告散列。

## 失败记录及范围

早期 `0bd0476` 基线曾触发 100 秒冒烟看门狗，回退时出现 Async completion 超时。远端增加发布配置后，重新以 `cf9151e` 为基线，该版在共享机械盘上也触发过 100 秒看门狗。最终将隔离工程、临时目录和日志放到 SSD，从基线连续重跑四阶段，未更改用例或时间阈值。上表只统计最终连续通过的一轮。

本次验证的是 Unity 工程和包的向前、向后切换。生产数据降级、线上服务回滚、Android 真机、GGUI 实体键鼠及 R4 签核另行验收。未发布正式版。

## 合并后版本与远端复核

本图的 Demo 快照为 [695c62e](https://github.com/gonglei007/GGFramework-Demo/commit/695c62ea921f2a618f9636416bdd3b90eace88d0)，已保留本次五个包的锁定提交，并将两项 HotUpdate 依赖升到 preview.9。该版本的复验与上表分开计数。

[合并版报告与 Actions 产物摘要](evidence/ownership/merged.json)记录了 24 个包的实装版本和提交、15 条内部依赖及 232 个文件的核对结果。安装锁 SHA-256 为 `124ebb49dba2f5b082c54460bf599359893c4d3dd4f4b439e5fd8d77ba025b74`，与架构数据一致。

- 本机和 GitHub Actions 各自通过 11/11 阶段及 D3D11 检查。两份报告均为 EditMode 312、PlayMode 15、Editor 冒烟 239、Player 冒烟 238。本机的两份冒烟报告均含本轮新增的三项断言。
- Demo 远端还通过 Windows Player 跨服务重启结算和 Android ARM64 IL2CPP 开发包构建及 APK 检查。Android 真机仍待验。
- GGResource 在整合提交 `3c2baf7` 上通过。GGNetwork 首次执行 `network-editmode` 超时，在 SSD 上对相同提交 `66fe494` 沿用原脚本和超时阈值复跑通过。GGClient 的依据为独立宿主和 Demo 集成结果。

工作流可按运行号核对。[GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/51917418866) · [GGResource](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/51917393478) · [合并后的 Demo](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51917712231)。[5a9d83a 的远端排队记录](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51917438409)在合并版入队后取消，表中的结果来自本机。
