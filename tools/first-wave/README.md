# 首批签前测试工具

配合[三包组合复验](../../roadmap/wave-rehearsal.md)使用。所有 Unity 命令在独立目录执行。输出目录每次新建，失败保留日志。许可、签署和实体输入由验收清单另行确认。

## 逐包检查

在 Docs 根目录执行 `python tools/check_wave_candidate.py --package Core --sources <父目录> --archives <归档目录>`。把 Core 换成 GGNetwork 或 GGUI 可单独核对。省略 --package 同时检查三包与跨包 GUID。给定 --rebuild 和源目录可从 Git 重建归档。无参数仅校验快照。输出中的 Pending 列出正式版本号和随包许可字段缺口，不能据此判定实际授权。

## 网络与文件

- Raw 复用 [TransportAcceptance](https://github.com/gonglei007/GGFramework-GGNetwork/tree/371b97c1e6424718094c40deba0c3d35e99fce04/Tests~/TransportAcceptance) 的构建脚本、回环服务和观察器。对照同一归档和运行时 DLL 摘要。每轮记录原生请求、curl、主线程间隔与在途计数，保留全部样本。
- 将 RangeCases.cs 和 RangeHttpsMatrix.cs 放入独立下游宿主的 Assets/Editor。启动 `python range_server.py`，把输出地址设为随后启动的 Unity 进程的 R4_HTTP，保持服务运行到 EditMode 退出。公网矩阵会主动访问 example.com 和 example.org，各 10 次。重新核对锁和 NUnit XML，断网不能算通过。
- 在 Windows 用 `python file-commit/file_commit.py <TransportAcceptance目录> <Unity.exe> <Transport归档> <新输出目录>`。需要 Node。脚本在写完临时文件后结束自己启动的测试 Player，独占测试目录，随后用同一 Player 重启。不得把隔离遗留文件的测试逻辑作为共享目录清理策略。

## 慢盘与程序集编译并发

先用一个隔离宿主构建 Windows Development Player，保留 Library 和 Unity Bee 生成的 *.rsp 与 *.rsp2。仅使用自己信任并已核验的工程，响应文件可引用本机编译器扩展。对该宿主执行候选安装检查。在另一块盘的同一版本宿主运行冒烟。两个进程共享新建的日志路径 $runs。

```powershell
python compile_wave.py $project $dag $sdk $fresh --runs $runs
# 从另一终端启动 Editor，编译器等待每轮新日志出现后才开始编译
./Invoke-EditorEndurance.ps1 -RepositoryRoot $hostRepo -OutputRoot $runs -CheckCapacity
```

$dag 指向首个工程 Library/Bee/artifacts 下对应的 PDev.dag 目录，$sdk 指向 Unity Editor/Data/DotNetSdk。编译器循环使用三包原始 Player 参数，仅重定向 DLL 和引用程序集。每次要求退出码为零、程序集摘要稳定且原锁未变。取完整落在每轮 Editor 起止时间内的各包编译次数，任一包为零均不计为重叠。执行的是程序集编译，未包含链接或 APK 打包。省略 --runs 仅试编一组。

## Android 整包并发专项

使用 PowerShell 7.2 或以上。预先设置 GGFRAMEWORK_UNITY_EDITOR 和 GGFRAMEWORK_PYTHON，准备两个同提交的独立 Demo，分别为慢盘候选宿主和构建源。慢盘工程从空 Library 导入并运行 ShowcaseTools.BuildSampleBundles，确认安装缓存与三份归档一致。先执行可选预检，再用两个独立 PowerShell 进程分别运行构建和耐久。示例中的路径变量由操作者提供。

```powershell
./Wait-UnityCapacity.ps1 -Log $admission -Drive D -ExcludeRunner
./Invoke-AndroidLoad.ps1 -RepositoryRoot $builder -OutputRoot $builds -SmokeRoot $runs -Revision $sha -BuildThreads 2 -MaxBuilds 6
# 在另一个终端中，看到首轮 Android 导入日志后启动
./Invoke-EditorEndurance.ps1 -RepositoryRoot $hostRepo -OutputRoot $runs -PairedLoad -AndroidLoadRoot $builds -DesktopReport "$root/full/public/results.json"
```

预检默认连续三次要求无其他 Unity 批处理、可提交内存至少 9 GiB、磁盘队列不超过 5。程序集组使用 -CheckCapacity，每轮启动前再连续采样两次。每次启动 csc 前另查余量，低于 2048 MiB 等待，每组三包编译后间隔 2 秒。若启动失败或手工中断，在 $runs 下创建空文件 stop 可停止编译循环。编译器未成功完成十轮时不可作为验收证据。

整包组在独立 PowerShell 终端运行。总预检与每次整包重建都排除本机运行中的 Runner.Worker，防止跨 CI 阶段短暂没有 Editor 时误启动。每轮 -PairedLoad 要求连续两次仅有一个批处理 Editor，系统可提交余量至少 8 GiB、磁盘队列不超过 5、没有本机 Actions 作业。两次采样都要命中同一编号的 Android 构建、指定日志目录及该 Editor 派生的 Clang 进程。不要在本机 Actions 作业内部调用这套独立压力脚本。预检不暂停运行计时，不保证峰值容量。$builder 和 $hostRepo 必须在同一提交。Android 构建源按该提交的预览锁另建独立检出，慢盘宿主覆盖三包演练归档。关键信息见[复验记录](../../roadmap/p0-endurance.md)。

- 旧版限核仍曾出现 16 路原生编译和 LLVM 内存不足。新版除了构建子进程的处理器掩码，还在 Android 脚本里明确设置 BEE_BUILD_THREADS，默认 3，本次并发组使用 2。检查每次 private/compiler.json 中原生编译事件总数和峰值。无编译事件、超限或缺 APK 不能计作整包负载。旧脚本未采集轨迹时只能用作历史对照。
- 使用含 `tools/ci/UnityBuildSlot.ps1` 的 Demo 时，整包脚本在首轮预检前独占同一 Windows 用户的构建锁，跨越包间空档，退出时释放。更新后的一次性 Runner 在核对排队作业前等待该锁，最长两小时。其他用户、旧脚本和直接运行的 Unity 不受保护，原有内存、磁盘和编译归属检查仍须全部满足。
- 容量预检同时给出向下取整的 `freeCommitMiB` 和便于阅读的 `freeCommitGiB`。准入比较原始值，8,191 MiB 即使显示为 8.00 GiB 也不达标。机器采样可加 `--interval-ms 250` 检查短时导入，默认仍为两秒。新增 Git HTTP 数量与私有内存、检出、Runner 和 Android 工具分组，以及内核池、采样起止提交余量。各组是同机总计，跨进程采集并非原子快照，不能把剩余差额直接归给单个进程。
- 另开终端运行 `python sample_machine.py <新建的日志文件.jsonl> --seconds 14400`，以同名 .stop 文件结束采样。每两秒读取 Windows 系统提交上限、余量、物理可用量、进程数量及分组私有提交量。分组按同机进程名称和父进程统计，含其他作业，不保存命令行或 PID。按时间窗核对整机与独立编译轨迹，区分同机其他作业。本机调度参数不属于框架支持承诺。
- `-DesktopReport` 指向本次提交通过的完整桌面报告。工具先核对提交、仓库、Unity 版本、11 个阶段与必选断言，再逐轮核对 Editor 冒烟的全部通过项，至少 272 条，不能重复或等量替换。汇总也会回读每轮文本。用 `./Test-SmokeEvidence.ps1` 验证错误提交、阶段缺失和断言变化会被拦截。
- 历史模式 `-Baseline` 与 `-DesktopReport` 互斥。前者需给出已验收的祖先提交，只对比工程标识等顶层配置和完整 editor-smoke 阶段，允许其他阶段独立演进。88323bb 要求每轮 272 条断言和 23 条阶段记录。每轮等编译器关闭进程退出，复查工程进程，出现实际关闭超时或未确认的会话时观察 30 秒，正常或已确认关闭时观察 5 秒，发现迟到的进程则重新计时。仅在许可服务路径、连接 PID 及工程参数均吻合时另行记录为共享进程。不得结束共享服务。
- 每次保留原始日志与锁。对 runs.jsonl 和 endload.jsonl 的 UTC 区间求交，要求每一轮有真实整包构建重叠，且构建均成功。重叠不保证每一帧都有 Clang 活动。失败后在新目录从头复验，不拼接不同批次的轮数。

在输出目录内创建空文件 `stop` 可阻止下一轮启动。每轮使用独立输出路径，整组共享一个根目录。运行 `./Test-UnityCapacity.ps1` 可离线检查误匹配、余量下降与 CI 插入等场景。运行 `python summarize_pressure.py <整组根目录> <完整提交> <新建结果.json>` 汇总复验。根目录应包含 `memory.jsonl`、`paired/`（冒烟）、`builds/`（整包及本地 APK）和 `full/public/`（两套桌面报告）。摘要同时核对原生负载、APK 字节摘要、十轮起止时间、登录响应和后台任务返回线程。请保留原始日志供本地复核。

若 CIM 查询因低内存等原因抛出异常，预检写入 `sampleError` 并清空连续计数，在原定截止时间内重新采样。这不会重跑任何已开始的测试。新配对摘要要求每次都有按 MiB 向下取整的 `freeCommitMiB`，缺少该字段的历史记录只作原版对照。

Android 配对负载在每次冷导入前及导入后、编译前各检查两次，要求没有其他 Unity 实例（含交互窗口）、没有 Runner、队列不高于 5、余量至少 9 GiB。使用支持 `-BeforeBuild` 的 Demo，旧版在专机上复验。编译中启动冒烟仍按上述 8 GiB 条件。采样器遇到系统提交不足时保留错误行并继续，存在缺测的组不能通过完整验收。
