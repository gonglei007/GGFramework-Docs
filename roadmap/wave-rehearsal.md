# 首批三包组合复验

2026-12-29 · [验收清单](release-acceptance-checklist.md#首批剩余放行项) · [R4 决策单](first-wave-r4-signoff.md) · [原始报告摘要与测量值](evidence/wave-rehearsal.json)

**三包维持 R3（60%）。** 以 Demo [8dfdd6f](https://github.com/gonglei007/GGFramework-Demo/commit/8dfdd6ffd344dfdc7568cf6e61a57f61d2fbd879) 和合入版 [88323bb](https://github.com/gonglei007/GGFramework-Demo/commit/88323bbb05203fcc1636935c0ed07f1ff7a27f8e) 分别完成预览、升级、回退、再升级，共 88 个阶段。结论只适用于下列未签署字节。授权、第三方声明、维护人、分发决策及签署信息待确认。GGUI 实体键鼠待验。

## 锁定的版本与文件

基线从 [9ca1020](https://github.com/gonglei007/GGFramework-Demo/commit/9ca10209afc5823552e29404c2c4fc3217e913cf) 开始。合入批量改名与大厅预加载后，以 [20627fe](https://github.com/gonglei007/GGFramework-Demo/commit/20627fe603f0b3ea4e7aaec9f2c41bd807a00e57) 为初始四轮的对照。保留 Core `7bb636f`、Transport `87067bb` 和 UGUI `12fa7c7` 的预览标签。仅将 GGHotUpdate.Editor 固定到 [878615d](https://github.com/gonglei007/GGFramework-GGResource/commit/878615dfa5dac363583c5ecae291d73bfec8fd01) 的 `0.1.0-preview.11` 源码，运行时仍是 preview.10。未发布新标签。预览与候选共用此修复。

| 仓库 | 源码 | 本地演练包 | 文件 / GUID / 公开类型 | 归档 SHA-256 |
| --- | --- | --- | --- | --- |
| Core | [f56685f](https://github.com/gonglei007/GGFramework-Core/commit/f56685fcf2b640893acf2e7f18a7168a40e51ead) | 1.0.0-pre.2 | 74 / 36 / 19 | `b298fb7aa3b24833bb7bfd21f40194062ec6401092931a9d1fdc954b125c6c8f` |
| GGNetwork | [371b97c](https://github.com/gonglei007/GGFramework-GGNetwork/commit/371b97c1e6424718094c40deba0c3d35e99fce04) | 1.0.0-pre.2 | 24 / 13 / 8 | `c65b1d9b84dcf17743fec61beacf5c86f09c8a4b31439746a65efea059e26894` |
| GGUI | [74a885e](https://github.com/gonglei007/GGFramework-GGUI/commit/74a885eabe8e0bab270341920151d78f16165253) | 1.0.0-pre.1 | 79 / 44 / 40 | `17d5b52e518a6e7bfefd5a6f736924b77ee91a909319fc86aec075971dff6540` |

- 从 Git 对象重建三份归档，逐文件核对 177 项内容、清单所列依赖、程序集、README、CHANGELOG、配对元数据与跨包 GUID。重新读取安装缓存。与[早期 RC 的反射基线](r4-preparation-verification.md)相比，声明增减为 Core +0/−0、Transport +9/−0、GGUI +0/−1。GGUI 需由 LegacyDefault 迁到显式 UIHost，旧 preview.4 的 43 个元数据路径及 GUID 均保留。
- Transport 使用[完成通知兜底](transport-observer-verification.md)后的 pre.2。Core 与 GGUI 沿用原签前字节。独立宿主与迁移证据按归档摘要交叉核对，本轮未重新运行全部独立平台。三包均缺批准的 LICENSE.md、清单 license 和正式版本号。第三方适用范围仍需权利人确认。

## 双路径与中断恢复

每个版本分别访问 example.com 与 example.org，各 10 次。Raw 为独立 Windows Player 请求，原生 Unity 请求和 curl 各 40/40 成功。HttpClient 为下游 EditMode 中 RangeTransport 的完整 HTTPS 读取，校验响应正文。表内时间单位为毫秒，Raw 记录客户端耗时，HttpClient 记录 NUnit 用例耗时，不能直接比较两条路径的性能。

| Unity | Raw | HttpClient | 下游 EditMode | 受控观察 |
| --- | --- | --- | --- | --- |
| 6000.3.13f1 | 20/20 · 765–1666 | 20/20 · 752–2801 | 83/83 | 18/18 |
| 6000.7.0f1 | 20/20 · 681–898 | 20/20 · 600–2701 | 98/98 | 18/18 |

每条线分别覆盖漏通知 10 次、正常、原生仍在等待、主线程停顿和取消各 2 次。20 次漏通知均恢复，Raw 各样本均核对 29 项回环检查，结束时在途数为 0。下游每线另含 9 项分段与错误边界用例。两条线解析锁未漂移。[历史公网 24/75 及 15 秒超期](transport-observer-verification.md)单列，未把历史超期归因于漏通知。正式目标网络需另测。

Windows 文件提交三组通过。占用目标文件时保留原 11 字节内容。响应写完、替换前中断自有测试进程，留下一个 524288 字节临时文件。重启后由独占测试宿主隔离遗留文件，核对同路径冲突、取消释放、重试提交与内容摘要。该检查只覆盖单文件切换，不承诺产品自动清理崩溃遗留或整套多文件断电恢复。

## 初始四轮完整验收

Unity 6000.7.0f1，Windows x64，隔离工程。每轮移开上一轮 Bundle 输出，重新构建。共 85 条解析记录，含 25 个框架包。差异以 A 为对照，B、D 仅三份本地 tgz 改变，另 82 项保持原值。清单和锁分别按 JSON 键排序后计算规范摘要，A=C、B=D，原始文件摘要另记。

| 轮次 | 锁摘要前 16 位 | 变化项 | Editor 总用时 / 热更新 / 最大帧间隔（ms） | Player 第四次 404（ms） | 回归 · D3D11 |
| --- | --- | --- | --- | --- | --- |
| A · 预览 | `f448d3fc6fb8f3b3` | 0 | 181058 / 133410 / 2325 | 9012 | 11/11 · 通过 |
| B · 候选 | `ab3b420d875f6e8b` | 3 | 95731 / 49435 / 1911 | 9016 | 11/11 · 通过 |
| C · 预览 | `f448d3fc6fb8f3b3` | 0 | 121035 / 69221 / 5300 | 9216 | 11/11 · 通过 |
| D · 候选 | `ab3b420d875f6e8b` | 3 | 99389 / 53472 / 3509 | 9068 | 11/11 · 通过 |

各轮主 EditMode 335 项，另五组各 2 项，音频 PlayMode 15 项，Editor 与 Player 冒烟 269 / 268，启动各 109，Player UGUI 14。生命周期、冷启动和重入结果见 JSON。D 轮加测结算、移动、追逐、音频、场景生命周期、共享资源租约、渠道中间件、作用域隔离及 Editor 导入恢复、批量改名。四轮基线通过 79 项脚本检查。

## 合入版四轮完整验收

主线在验收期间新增 Editor 内容交付专项、场景预加载、九个内存包和 GPU 回收验证。以 [94c6bdf](https://github.com/gonglei007/GGFramework-Demo/commit/94c6bdf4f0f4c517fdfc3a7ef045370ddbae7a6d) 为对照，将热更新编辑器锁定及测试修复合入，补齐 GGResource.Memory 对 Core 的直接依赖，同步 [ac6b065](https://github.com/gonglei007/GGFramework-GGResource/commit/ac6b065f4746fbc1b9dfe71fa31faf0e70828254)。锁定 [88323bb](https://github.com/gonglei007/GGFramework-Demo/commit/88323bbb05203fcc1636935c0ed07f1ff7a27f8e)，不改变初始三份归档。各仓新增的 `Memory~` 目录独立于三个候选包。此处按 94 项重新比对，含 34 个框架包，另 91 项与合入版 A 轮一致。内嵌目录按 Git 目录对象匹配各自源仓，九个程序集单独记录 API。三包签前范围不自动扩展。

| 轮次 | 锁摘要前 16 位 | 变化项 | Editor 总用时 / 热更新 / 最大帧间隔（ms） | Player 第四次 404（ms） | 回归 · D3D11 |
| --- | --- | --- | --- | --- | --- |
| A · 预览 | `3525a362caf809c3` | 0 | 150620 / 90092 / 12776 | 9015 | 11/11 · 通过 |
| B · 候选 | `b7f6d0b4c6f58c5c` | 3 | 113914 / 65172 / 1483 | 9011 | 11/11 · 通过 |
| C · 预览 | `3525a362caf809c3` | 0 | 146307 / 81105 / 19022 | 9012 | 11/11 · 通过 |
| D · 候选 | `b7f6d0b4c6f58c5c` | 3 | 133372 / 83700 / 5141 | 9015 | 11/11 · 通过 |

旧 PackageSystem 两端均收到四个请求。按 A、B、C、D 顺序，第四次请求到达时间分别为 Editor 9088 / 9089 / 9097 / 9101 ms，Player 9019 / 9018 / 9018 / 9214 ms。表中 Player 第四次 404 列对应另一条 DownloadSystem 路径。

C 轮与同机[主线 94c6bdf 的 Android CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52517245508/job/162487587449)有一次可核对的重叠。按 UTC，Android 构建命令在 12:57:55 输出，13:16:03 完成 ARM64 IL2CPP APK 校验。回退版 Editor 冒烟从 13:06:30 到 13:09:31，272 项通过，最大帧间隔 19.022 秒。此为预览回退的单轮观察，不能计为候选包连续十轮整包并发。未跑真机。

合入版的前置试跑首次在空 Library 导入时超出 25 分钟。初始刷新 1486.599 秒，编译 1258.949 秒，已记录退出请求，未在时限内完成退出。保留首次日志摘要。复用已导入缓存重试，刷新 5.741 秒，26 个 Git 包全部解析。冷导入风险待复验，重试不抵销首次超时。

先前在 [d12c4fa](https://github.com/gonglei007/GGFramework-Demo/commit/d12c4fa643026e17d93ad552dcf6c32df3eb7545) 的 B 轮，271 项 Editor 冒烟后有导入进程退出警告。约 10 秒后，生命周期阶段因 UDS 共享状态不可用而崩溃。随后只修改 CI 工具和说明文件，包锁和业务代码保持不变。现在仅等待本次 Editor 启动的编译器关闭请求，复查对应工程和 UDS。慢退出连续观察 30 秒，正常退出观察 5 秒。冷导入仍限 25 分钟，仅新日志出现正常退出请求时最多再等 90 秒，仍检查退出码、锁和安装结果。保留前次记录，四轮从头执行。

在 [43449e9](https://github.com/gonglei007/GGFramework-Demo/commit/43449e9d58ed139f32bdc65f3b4dc5cd39b8c3bb) 首跑 B 轮，UnityEditor.Search.SearchDatabase 曾报告索引越界。核心异步检查的首次帧间隔 43.764 秒，后台与协程均已各完成一次，观察时间仍超过 30 秒。未证明两者因果关系。重新导入 A 轮锁、核对 94 项后，从 B 轮第一阶段重新执行。Editor 通过，但 Player 在旧 PackageSystem 的 25 秒固定窗口内没有观测到最终回调。此时 DownloadSystem 的第四次请求已耗时 22.383 秒，不能据此推断 PackageSystem 的实际次数。两者现分别记录服务端实收次数，只有新请求延长窗口，分别保持 22 / 25 秒无进展限和 40 秒总限。两组固定时钟测试均检查停滞、慢速成功和总限，仍需分别满足 4 次请求、1 次失败回调和旧文件保留。合入后重新执行全部四轮。

合入版脚本 83 项，主 EditMode 337 项，Editor 和 Player 冒烟 272 / 271，启动各 136。再升级附八项 Player、三项 Editor 专项，含内容交付。主线新增按进展计算热更新预算的规则，硬限 600 秒，仍限制无进展等待。不同预算的轮次分列。下面的十轮慢盘及相关失败记录均对应初始四轮及其前置试跑。

本组包含移动端内存计数器、统一回收及异步任务预算。对应的最后一次锁变更在 [89420f8](https://github.com/gonglei007/GGFramework-Demo/commit/89420f8951748efe24b0e1f4fd99c6db1c5f7d93)。其中九个内嵌目录与对应源仓完全匹配。版本矩阵的锁提交可能早于验收提交。移动平台真机数据不在本次 Windows 回归范围内。

[GGResource #52473138474](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52473138474) 已通过，覆盖指针替换修复。后续内存包依赖声明 [ac6b065](https://github.com/gonglei007/GGFramework-GGResource/commit/ac6b065f4746fbc1b9dfe71fa31faf0e70828254) 的[独立作业](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52483048844)已取消，该声明已纳入合入版组合回归。[Demo #52533552491](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52533552491) 的状态以远端记录为准，未计入本地通过数。

## 首次失败与修复

| 观察 | 处理和边界 |
| --- | --- |
| 旧版回退两次均为 329/330，先在 current.json 替换遇到 IOException，再在认证等待超时 | 分别保留失败 XML 的摘要。Windows 真实共享读句柄复现替换失败。仅在写锁内且两文件仍存在时，对限定错误码按 100、200、400、800 ms 重试指针替换。持续占用仍失败并保留旧指针，清理临时文件，允许事后选择快照。独立发布测试 13/13，资源仓 EditMode 56、PlayMode 3。首错没有记录原生错误码。 |
| 认证测试共用固定 12 秒窗口 | 分开记录登录、续期、拒绝、重登、退出。仅服务端新进展重启窗口，总等待受请求数量限制。五步计数及最长忙碌采样间隔按轮留证。旧日志未标记发生超时的具体步骤。 |
| Core 异步用例遇到 15029 ms 采样空档 | 仅此 Editor 检查补偿最大单次长帧，最多补 15 秒，总计不超过 30 秒。Player 保持 15 秒。仍要求后台及协程各完成一次。 |
| 预跑 Player 在已安排三次重试后触发 22 秒超时 | 测试按回环服务实际收到的 404 请求计时，无进展 22 秒、总计 40 秒封顶。固定时钟覆盖停滞、慢速成功和硬限。四轮均核对四次请求、一次错误回调、旧文件保留及取消不再发送。未调整客户端超时或重试次数。 |
| 旧耐久试跑有一次 UDS 启动失败，另见编译器关闭进程等待超过 90 秒 | 分别核对工程所有者、迟退工作进程与共享编译器关闭请求。追加测试中，慢退出等 10 秒仍在第 5 轮出现 UDS 初始化失败。上一轮的编译器关闭请求直到新一轮退出才被观测到结束，两者因果未定。改为逐轮确认关闭请求结束，慢退出后再观察 30 秒，并反复核对工程占用。无强制结束共享服务。 |
| 额外 Android 负载曾在 CoreCLR 创建失败，预跑 Windows Bee 后端缺失完成消息 | 保存失败日志摘要。观察到提交内存紧张及慢盘排队，未断言两者有共同根因。启动前独立采样并限制主动负载，未修改系统服务。 |

D 轮首次执行旧 HTTP 表单时，10 秒内未取得两个回调。保留日志并重新导入和核验 C 锁后完整重做 D 轮，原时限通过。结算首次等待第三轮服务就绪失败，启动器 180 秒后超时。使用相同 Player（可执行文件 SHA-256 为 `729e4487c655a72b64e6c69e5bbacc3b61fc2b672497017d4f0b624d585eb3ab`）与全新账本重跑，3 个服务进程、11 次观察、3 笔回执、余额 21 全部吻合。两项均保留为偶发风险，首个超时点缺少充分时序，不能认定根因已修复。

## 慢盘并发

首组独立 Android 构建通过，但第三轮受保护登录失败。服务在 1471 ms 接受连接，11472 ms 超时退出，未收到请求首行。热更新阶段最大采样空档为 10921 ms。仅凭阶段记录无法断定停顿与请求完全重合。控制构建进程的 CPU 范围后重新从第一轮起算，保留 10 秒请求时限与登录次数断言。仅为独立构建进程配置四个逻辑处理器，第二轮仍记录到 36.199 秒的帧空档，后台及协程计数均为 1，39.625 秒才观察到完成，超出 30 秒硬限。两组均保留失败，未把它们拼入通过组。

另一次三包程序集并发在第四轮遇到编译器内存不足。该组第 10 轮还因用户级许可服务仍在运行而未通过退出检查。整组排除。复验工具用安装路径及 Unity 连接日志的 PID 核对共享许可服务，单独计数。随后每次启动 csc 前读取 Windows 提交余量，低于 2048 MiB 时延迟启动，每组三包编译后间隔 2 秒。未重试失败的编译，也未暂停 Editor 计时。复验期间编译前最小余量 2051 MiB，累计等待 11062 ms。

另一次耐久第 2 轮在 50 个检查后未观察到相机震动与缩放同时发生。震动和缩放时长分别为 0.5 和 0.65 秒，特效阶段最大采样间隔 2099 ms。可能错过动画，缺少逐帧证据，不能确认根因。最终组改为逐轮启动前连续两次采样，无其他 Unity 批处理、可提交内存至少 9 GiB、磁盘队列不超过 5 后再启动。没有放松运行中的 15 秒相机检查。

D 盘空 Library 首次构建耗时 2184.6 秒。连续 10 轮，每轮 269 项和 23 条阶段计时，锁未变化。Editor 内部总计 94058–145101 ms，热更新 48883–97244 ms，最大帧间隔 10122 ms。有 10 轮触发慢退出等待。通过组采用独立的 Player 程序集构建，复用 D 轮 Unity 编译响应文件和源文件，重定向产物目录。累计 978 次 Roslyn 编译，每轮完整包含至少一次各包编译，每个程序集的重复构建摘要一致。

**并发范围有边界。** 以上 10 轮只证明三包程序集编译并发，尚需用合入版 272 项再跑十轮。首组 Android 构建通过 ARM64 IL2CPP 产物检查。第二组在 NDK 编译时记录 LLVM 内存不足，Unity 退出。两组并发冒烟分别止于第 3 / 2 轮。Android 整包并发十轮仍未通过。真机未测。

在前置试跑中，两份热更新并跑分别在 240.479 / 240.269 秒达到硬限，单份也出现 240.232 秒超期。首次接入大厅预加载后，另一次在 241.130 秒、第 82 项超期。负载现场曾采到磁盘队列 31。标准环境下单份带时间戳对照的热更新耗时 73.491 秒。相关性不足以确认唯一原因，继续跟踪。未放宽热更新 240 秒硬限、40 秒无进展限制或普通阶段预算。预检等待与测试执行分开计时，失败轮次不计入连续通过组。

## 如何复验

在 Docs 根目录运行以下命令。$repos 是各 GGFramework Git 仓库的父目录，$archives 指向三份演练归档所在目录。

```powershell
python tools/check_wave_candidate.py
python tools/check_wave_results.py
python -m unittest discover -s tools -p 'test_wave_*.py'
foreach ($id in 'Core','GGNetwork','GGUI') {
    python tools/check_wave_candidate.py --package $id --sources $repos --archives $archives
}
python tools/check_wave_candidate.py --sources $repos --rebuild $fresh
python tools/check_wave_candidate.py --project $project --baseline $originalLock --archives $archives --sources $repos --stage candidate
```

$project 指向导入后的 unity_project，$originalLock 为该提交未覆盖的 packages-lock.json，$fresh 是尚不存在的目录。回退后把 candidate 改成 preview。前两条离线命令只校验记录一致性，实物校验需提供对应文件。预检和十轮脚本见[测试工具](../tools/first-wave/README.md)。

## 仍待放行

**2026-12-30 更新**　[后续 P0 复验](p0-endurance.md)已完成合入版程序集十轮和修复版整包并发十轮。下列第 3 项为当时记录，仍跟踪旧表单与结算服务就绪。

1. L1–L3、A1–A3、D1–D3、P1–P2 的授权、首发契约、消费包升级、分发入口、责任人与签署均待确认。建议顺序仍为 Core → Transport → GGUI。
2. GGUI 实体键鼠 Tab、Shift+Tab、Esc、鼠标 Yes 均待验，自动测试不代签。
3. 在具备足够可提交内存的构建机上复验 Android 整包并发十轮。对旧表单回调、结算服务就绪和热更新登录补齐分段时序，再核对停顿、分派与网络读写。
4. 批准后重新生成正式包，按支持矩阵做独立宿主、安装、迁移和下游，R4 最终归档与 R5 公开下载件分别执行四轮组合，并核对相同字节和真实分发入口。
