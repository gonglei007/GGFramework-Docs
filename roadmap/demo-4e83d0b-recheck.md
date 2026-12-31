# Demo 4e83d0b 冷导入与主线程复验

2026-12-31 · Windows x64 · Unity 6000.7.0f1 · [验收清单](release-acceptance-checklist.md) · [剩余任务](project-milestone-backlog.md#p0-可直接推进) · [上轮慢盘记录](pressure-recheck.md)

> 后续[GameView 复验](gameview-recheck.md)已捕获同级长帧，并单列新版修复、配对容量和剩余风险。

## 指定版本的远端验收

[原工作流](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52739360260) 两次在排队时被后续推送替换，均未开始 Unity 测试。用临时分支固定同一个 [4e83d0b](https://github.com/gonglei007/GGFramework-Demo/commit/4e83d0ba0384fd672f6c2279c3085baf70a8babb)，[隔离工作流](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52764510568)合约和 Unity 作业均成功。分支已清理。该提交使用 preview.11，默认不运行需显式开启的运行时矩阵。后续主线已采用 preview.12，两版数据分开记录。

| 验证 | 回读结果 |
| --- | --- |
| 默认桌面 | 11/11 阶段。Editor / Player 冒烟分别 272 / 271 项，启动各 148 项，UGUI 自动化 14 项 |
| 独立检出移除 CsAsync | 6/6 阶段。Editor / Player 冒烟分别 272 / 271 项，启动各 142 项 |
| 专项 | D3D11、结算、运动、寻路、音频、场景、资源租约、渠道、导入恢复、作用域、重命名、交付、候选与启动全部通过 |
| Android | ARM64 IL2CPP 开发包 44,505,516 字节，签名校验通过，APK 报告 SHA-256 为 `21add9b5a491aefb6a95daf1b187ead8560120d11298fa173309d1fe5f2531d7` |

回读 [GitHub 证据包](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52764510568/artifacts/18257324690) 的 17 个 JSON 文件，ZIP SHA-256 为 `8dfd86475d02a905379edbbf8d7e725357e5308ba987d2f636e56f34585e99fc`。两份桌面报告和 Android 报告的完整提交一致，桌面各阶段退出码均为 0。APK 哈希取自构建报告，证据包不含 APK。

## 导入和启动问题

- 隐藏窗口的 PowerShell 使用 GB2312，读取 GitHub 标题末尾的 UTF-8 省略号时连同结束引号一起误解码。相同响应连续 3 次 JSON 解析失败。Runner 只在调用 GitHub API 时使用 UTF-8，并在退出时恢复编码。默认 GB2312 后台进程复测 3/3 均读回正确 SHA。离线测试覆盖非 ASCII 标题、无效 JSON 与编码恢复。
- 上轮 D 盘超时日志最后停在 Bee 编译。另一个提交 `edd5ad3` 的第一次导入在 FBX 分配内存时发生原生崩溃，随后才触发超时。两者不能合并归因。用原始日志回放，新诊断分别识别出 `bee`、`native-crash` 和正常 `shutdown`。未延长 25 分钟导入时限，只有本次进程确已请求退出时才保留原有 90 秒收尾期。
- 指定 CI 在可提交余量 10.21 GiB、无其他批处理 Editor 的窗口启动。使用 3 个 Bee 编译线程和 4 个 .NET 逻辑处理器，Win64 首次导入日志跨度约 300 秒，其中 Bee 报告 33 秒。CI 使用干净检出与本机共享 UPM 缓存。原生编译期间观察到的 162 个含 Clang 样本只有 3,303～5,403 MiB 提交余量。这是同机观测，未配对耐久测试。

## 首次更新的长帧

指定 CI 的前两次更新间隔为 247、3,701 ms，Core 阶段最大间隔 3,880 ms。GPU 压力段 19 ms、下一帧 18 ms，异步检查最大间隔 8 ms，后台和协程回调各一次。7 份历史快慢日志均出现过 Unity 搜索索引异常，暂不能据此解释间隔差异。

在与合并提交 `unity_project` 相同的 `571144d` 三包宿主上临时采集 Unity Editor Profiler 主线程样本。两次均通过 272 项，探针已移出工程。采样开启会增加开销，单独记录。

| 采样 | 第二次更新间隔 | 主线程首个采样帧 | GameView.Paint | 其中 GameView.Render |
| --- | ---: | ---: | ---: | ---: |
| 1 | 1,018 ms | 935.5 ms | 725 ms | 491 ms |
| 2 | 816 ms | 747.0 ms | 576 ms | 414 ms |

两帧的 GameView 绘制占主线程帧时长约 77%，渲染耗时包含在绘制内，不能累加。采样未复现上轮 8,285 ms 间隔，仍需捕获同级长帧。保留实际绘制、GPU 断言及原有看门狗。第二次诊断期间另一个 Runner 开始工作，两次诊断均不计入耐久轮次。


## D 盘空 Library 和候选宿主

隔离检出固定为 `4e83d0b`，沿用 Core `f56685f`、Transport `371b97c` 和 UGUI/TMP `74a885e` 三份未签署归档。候选锁为 95 项，SHA-256 为 `1e1cce3c74a467e514887fd0c706334a7211521641c53219d96aca1486e19fe1`。Android 负载和无 CsAsync 对照使用独立检出，不套用三包宿主锁。

- 入场余量 10.86 GiB。用修订后的导入脚本检查旧提交。第一次在 104 秒后因 Git 连接重置退出，24 项中缺 1 项，记录为 `packages`。只重试导入，第二次耗时 399 秒，Bee 用 185.67 秒评估 1,522 个节点，24 项均已解析。第二次沿用首次下载结果，不能记为首次干净导入成功。期间另一个 Runner 启动，桌面测试等它退出后才放行。
- 默认路径 11/11、无 CsAsync 路径 6/6。两套报告的阶段、退出码及各项通过数与上表远端报告一致。D3D11、候选、启动、导入恢复、交付与重命名重开专项通过。默认路径和无 CsAsync 的第二次更新分别为 986 和 952 ms，Core 最大间隔分别为 1,164 和 1,221 ms，异步检查最大间隔分别为 9 和 8 ms。
- 同版慢盘复验未再次触发 25 分钟时限。尚缺首次无网络重试、导入期间无其他 Runner 的独立冷启动对照，不能把改善单独归因于编译线程限制。

## 整包并发准入

**待验，0/10 轮启动。** 北京时间 12 月 31 日 03:06 至 04:37，入场前余量 11.22 GiB，90 分钟内共预检 408 次，其中 204 次通过日志目录和 Clang 父进程链匹配指定构建，未检测到其他 Runner。匹配时余量最高 6.29 GiB，未达到连续两次至少 8 GiB 的门槛。其余 204 次不在指定原生编译窗口内。

| 构建 | 匹配次数 | 提交余量范围（GiB） |
| --- | ---: | ---: |
| 1 | 34 | 3.84～5.93 |
| 2 | 34 | 5.02～6.25 |
| 3 | 34 | 5.40～6.24 |
| 4 | 34 | 4.42～6.11 |
| 5 | 34 | 5.40～6.11 |
| 6 | 34 | 4.92～6.29 |

6 份 ARM64 IL2CPP 开发包均构建成功，逐个回读 APK 的 SHA-256 与报告一致。每包 501 个原生编译事件，峰值并发 2。独立机器采样 2,681 次，最低提交余量 3,845 MiB。见[版本、报告与采样摘要](evidence/pressure-4e83d0b.json)。

下次在更空闲或容量更高的机器上，按[同一预检和配对规则](../tools/first-wave/README.md)连续执行十轮。每轮要求与指定成功整包的 Clang 真实重叠、272 项通过、23 条时序、6 次登录结果正确、候选锁不变且退出检查通过。不得拼接历史轮次。授权和签署仍待确认，GGUI 实体键鼠、Android 真机继续待验。

## 修复提交的主线复验

[ae015c9](https://github.com/gonglei007/GGFramework-Demo/commit/ae015c90ca445b6c1250308d72f57ea7b7449160) 基于 `996bb5b`，只修改 Runner、导入诊断和脚本测试。11 阶段合约、PowerShell 解析及 103 项脚本测试通过。默认后台编码启动的[主线 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52835328876)通过，README 和依赖同步检查也已通过。

- preview.12 默认桌面 11/11 和无 CsAsync 6/6 阶段全部通过，冒烟、启动与 UGUI 通过数同上表。首次 Win64 导入日志跨度约 278 秒。两套 Editor 第二次更新间隔分别为 3,068 和 921 ms，异步检查最大间隔均为 5 ms。
- [证据包](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52835328876/artifacts/18279122263) SHA-256 为 `3e5015864600bb666ff7e1f0189c470bc6055fc219a148dd4ab3444f98facf6f`。回读三个报告的提交均为 `ae015c9`，Android 签名校验通过。此轮同样未启用可选运行时矩阵，未替代指定候选的十轮耐久。
