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
# 确认 compiles.jsonl 开始写入后，从另一终端运行
./Invoke-EditorEndurance.ps1 -RepositoryRoot $hostRepo -OutputRoot $runs -CheckCapacity
```

$dag 指向首个工程 Library/Bee/artifacts 下对应的 PDev.dag 目录，$sdk 指向 Unity Editor/Data/DotNetSdk。编译器循环使用三包原始 Player 参数，仅重定向 DLL 和引用程序集。每次要求退出码为零、程序集摘要稳定且原锁未变。取完整落在每轮 Editor 起止时间内的各包编译次数，任一包为零均不计为重叠。执行的是程序集编译，未包含链接或 APK 打包。省略 --runs 仅试编一组。

## Android 整包并发专项

使用 PowerShell 7.2 或以上。预先设置 GGFRAMEWORK_UNITY_EDITOR 和 GGFRAMEWORK_PYTHON，准备两个同提交的独立 Demo，分别为慢盘候选宿主和构建源。慢盘工程从空 Library 导入并运行 ShowcaseTools.BuildSampleBundles，确认安装缓存与三份归档一致。先执行可选预检，再用两个独立 PowerShell 进程分别运行构建和耐久。示例中的路径变量由操作者提供。

```powershell
./Wait-UnityCapacity.ps1 -Log $admission -Drive D
./Invoke-AndroidLoad.ps1 -RepositoryRoot $builder -OutputRoot $builds -SmokeRoot $runs -Revision $sha
# 在另一个终端中，看到首轮 Android 导入日志后启动
./Invoke-EditorEndurance.ps1 -RepositoryRoot $hostRepo -OutputRoot $runs
```

预检默认连续三次检查其他 Unity 批处理、物理盘队列不超过 5 和至少 9 GiB 可提交内存。三包程序集并发耐久复验使用 `-CheckCapacity`，逐轮启动前额外连续检查两次，要求无其他批处理、余量至少 9 GiB、磁盘队列不超过 5。通过后不暂停 Editor 计时。每次启动 csc 前另查余量，低于 2048 MiB 等待，每组三包编译后间隔 2 秒。若任一轮缺少任一包的完整编译，不能算该轮并发通过。数值是本机调度参数，不属于框架支持条件。构建脚本临时限制自身处理器掩码，并向子进程传递四处理器设置。每次从指定 Git 提交新建 Android 检出，核对 ARM64 IL2CPP 构件。该负载走提交内预览依赖，只有慢盘工程覆盖三份候选。构建次数默认最多四次，第十轮冒烟开始后不再追加。没有安装或运行真机。该限核方案的第二轮冒烟曾超出硬限，随后构建遇到 LLVM 内存不足。限核不限制内存，预检也只反映启动前的样本，不能保证构建峰值容量。

每轮要求同一工程的前一进程退出、结果新鲜、锁未漂移、断言数量与已验收提交一致，阶段记录共 23 条。脚本从 wave-rehearsal.json 读取提交与断言数（8dfdd6f 为 269，88323bb 为 272）。其他提交需先建立完整回归基线。该脚本兼容合入版，十轮实绩仅对应 8dfdd6f。每轮等编译器关闭请求结束，再复查工程进程。慢退出时观察 30 秒，正常时 5 秒。仅在安装路径及日志中的连接 PID 均吻合且无工程目录参数时，把用户级许可服务单独记为 sharedLicensing。不得结束共享服务。用 runs.jsonl 与 endload.jsonl 的 UTC 起止时间逐轮取交集。重叠表示该轮期间存在独立构建，不保证每一帧都与编译器重叠。出现失败先定位并在新目录从第一轮复验，不能拼接不同组的成功次数。
