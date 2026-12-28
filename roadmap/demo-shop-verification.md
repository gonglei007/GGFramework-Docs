# Demo 商城图标批次与取消清理验收

2026-12-28 · [Demo 41fa7ff](https://github.com/gonglei007/GGFramework-Demo/commit/41fa7ffe3a9de27b4f7af95ea73a144423e45221) · [Unity CI 第 2 次尝试](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52310390281/attempts/2) · [两轮证据与报告摘要](evidence/demo-shop-ci.json) · [正式版验收清单](release-acceptance-checklist.md)

**远端完整通过。** CI 合约和 [Unity 回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52310390281/job/161810475754) 均成功。Unity 回归用时 26 分 14 秒。Editor 通过 269 项，Windows Player 通过 268 项。商城在每端各通过 19 项，较[上一轮下载回归](demo-download-import-verification.md)各新增 8 项。

从大厅的 **配置 / 商店 → 8 件集市** 复现。[操作步骤](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/config-shop.md#图标批次) · [可选依赖与协程回退](../architecture/dependency-graph.md#配置商店图标批次) · [Demo 双端报告序号](https://github.com/gonglei007/GGFramework-Demo/blob/dc030ae60b300d5a7f20805f9f9563d1820c2ea5/documents/showcase-verification.md#41fa7ff-远端验收)

## 首轮中断与复验

后续的[计时修复与并发复验](demo-smoke-watchdog-verification.md)记录了新旧判定的对照结果。以下为 41fa7ff 当时的行为。

[首次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52310390281/attempts/1)完成资源包、Core 与音频阶段。Editor 日志已记录 105 条通过信息，其中含全部 8 条新增商城检查。旧版 PackageSystem 取消下载的断言通过后，第 3501 行记录了预期的 HTTP 404 重试，第 3514 行触发 [Editor 冒烟看门狗](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/unity_project/Assets/FrameworkShowcase/Editor/ShowcaseTools.cs#L196)。阶段退出码为 1，外层 CI 进程未超时。

看门狗给普通流程 100 秒，按已观察到的热更新进度另计时间。触发时尚未完成[旧版包下载失败检查](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/unity_project/Assets/FrameworkShowcase/HotUpdate/ShowcaseSmoke.LegacyPackageDownloads.cs#L77)。首轮同机有另一项 Android 构建。第二轮执行 Editor 冒烟时该构建已退出。两轮均有 UnityEditor.Search.SearchDatabase 索引越界日志，第二轮仍执行完全部断言。现有证据可定位到总时限耗尽，无法单独归因于并发、索引异常或下载回调丢失。

同一提交在新工作目录从头复验，保留原始超时和断言。Editor 与 Windows Player 均记录 3 次 404 重试和 1 次重试耗尽。两端随后确认失败回调恰好一次、未同步失败内容、暂存与已安装文件保持原样、无残留分片。建议同机回归错开重负载构建。并发负载下的超时风险仍需跟踪。

## 商城逐项核验

Unity 6000.7.0f1，保持 [85 条依赖锁](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/unity_project/Packages/packages-lock.json)（含 26 条 Git 依赖）。商城使用 CsAsync unity-v0.1.0-preview.1、GGResource Groups groups-v0.1.0-preview.5 和 GGData Config config-v0.1.0-preview.1。两端对照[回归合约](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/ci/unity-regression.json)和[商城用例](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/unity_project/Assets/FrameworkShowcase/ShowcaseSmoke.Shop.cs)逐条核验，19 条断言在每份报告均恰好出现一次。

原有 11 项覆盖等待与持有、商品表读取与替换、三种无效表回退、快速换表、关闭及重开。新增 8 项使用 [Market 的 8 件商品](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/unity_project/Assets/FrameworkShowcase/Resources/FrameworkShowcase/Shop/Market.json)。

| 场景 | Editor 和 Windows Player 共同通过的条件 |
| --- | --- |
| 首批暂留 | 2 项在途、6 项排队，尚未持有图标 |
| 放行 | 走 CsAsync 调度，峰值 2，8 项完成且持有 8 份 |
| 首图缺失 | 其余 7 项成功，缺图项无持有，等待清零 |
| 重试 | 旧副本销毁，新批次持有 8 份图标 |
| 串行 | 并发峰值 1 |
| 四路并发 | 并发峰值 4，共用源图的两件商品各持有独立副本 |
| 中途取消 | 完成 2 项、在途 2 项时取消。释放副本与句柄，丢弃 2 个迟到结果，余下 4 项未启动 |
| 退出后立即重开 | 旧批次释放句柄，2 个迟到结果未覆盖新批次，新批次持有 8 份 |

## 组合回归与边界

- 桌面 11/11。Core 326、可选音频 15、Editor 生命周期 3 轮各 44、Player 生命周期 44、启动各 97、Player UGUI 14，全部通过。
- D3D11 性能检查与结算、移动、追逐、音频、生命周期、资源租约、渠道 7 项 Player 专项通过。两次 Editor 会话完成导入恢复 6 个检查点。
- Android 首次导入 GGClient Recovery 时 Git 连接被重置。[导入脚本](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/tools/ci/Initialize-DemoPackages.ps1)自动重试后退出码从 1 变为 0。依赖锁未变，26 个 Git 包描述均匹配，Recovery 0.1.0-preview.3 的 19 个受版本控制的文件与[锁定提交](https://github.com/gonglei007/GGFramework-GGClient/tree/284b9b17d03226c0cd9bedf2b5a51b06eb379ca0/ClientRecovery)逐一匹配（文本统一换行后比对）。
- Android ARM64 IL2CPP 开发包 44,232,037 字节，96 项资源、签名和原生库检查通过。APK SHA-256 为 `acbea98d1bd22b62938a2647e423ed0677082be6a96e3e02846bd4a42e78e5a1`。
- 回读[成功轮次报告归档](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52310390281/artifacts/18062655833)，核对 ZIP 的 SHA-256、提交号与 11 份 JSON。归档保留 14 天。证据文件保留摘要与运行器原始日志行号，原始日志不随归档发布。

本轮仅验证随依赖锁安装的 CsAsync。移除 CsAsync 后的协程路径见 [Demo 先前的本地对照](https://github.com/gonglei007/GGFramework-Demo/blob/41fa7ffe3a9de27b4f7af95ea73a144423e45221/documents/showcase-verification.md#商店图标批次验收)。Android 真机运行和 GGUI 实体键鼠仍待验，正式发布签核状态不变。
