# GameView 绘制前等待与构建机提交余量

Windows x64 · Unity 6000.7.0f1 · [验收清单](release-acceptance-checklist.md) · [剩余任务](project-milestone-backlog.md) · [上轮现场](gameview-recheck.md) · [采样摘要和产物摘要](evidence/gameview-9dbadb0.json)

## 主线程在等什么

在[原宿主 571144d](https://github.com/gonglei007/GGFramework-Demo/commit/571144d7d55d2a6152dedb4507707dae0334a422)上定位到两段等待。一次发生在首次绘制的上一帧，有 Editor 菜单注册同步读文件的调用栈。另一次在 GameView.Paint 入口与首个子标记之间，这段仍缺原生栈。历史 8,285 ms 更新间隔与上轮 Paint 到 Repaint 的 3,396.7 ms 没有足够证据追溯到同一原因。

临时探针使用冷 ShaderCache，在进入 Play Mode 后运行 16 个只读线程，每次读取 D 盘隔离副本 4 MiB，前两次更新后停止，最多 20 秒。保留前几帧二进制 Profiler 数据，离线核对主线程节点。表中均为毫秒，子项嵌套，不能相加。

| 观测点 | 直接进入（04） | 先处理启动回调（05） |
| --- | ---: | ---: |
| 首次 / 第二次更新 | 22,328 / 4,064 | 4,872 / 28 |
| Core 最大间隔 | 25,956 | 4,801 |
| 菜单注册 | 21,682.5 | 29.3 |
| 其中 ≥ 4 ms 的 File.Read 叶节点 | 85 个，共 21,610.3，最长 1,018.6 | 0 个 |
| GameView.Paint 总长 | 3,467.7 | 2,429.9 |
| Paint 至首个子标记 GUIView.SetActiveWindowAsPresented | 23.3 | 454.8 |
| Paint 至 Repaint | 79.8 | 460.4 |
| 异步检查最大间隔 | 122 | 2,045 |

04 的第 0 帧共 22,748.7 ms。调用链为 `Inspector.Tick → EditorApplication.Internal_CallDelayFunctions → Unity.UIToolkit.Editor.MenuItemGenerator.RegisterMenuItems → EditorResources.Load → Loading.ReadObject → Serialization.Read → AsyncReadManager.SyncRequest → File.Read`。GameView 在下一帧开始后 22.1 ms 才进入 Paint。05 的 460.4 ms 中已有 454.8 ms 发生在第一个子标记前，即使保留短节点也不能区分原生等待、线程未获调度或 I/O。后续同量级长帧需要同一时间轴的线程切换、文件和绘制事件。

两次各通过 272 项，后台与协程各回调一次。05 将启动推迟一次 Editor delayCall，旧计时器外先等了 565.1 ms，未再见启动索引异常。回读 Profiler 会干扰后续帧，冷缓存与并发负载也有波动，单组数据仅用于定位。早期探针一次虽报 272 项但进程异常退出，另一次缺原始帧，两者均未计入。探针没有随 Demo 分发。

[Demo 修复](https://github.com/gonglei007/GGFramework-Demo/commit/1b72935)仅对批处理冒烟调整顺序。先启动看门狗，再用 delayCall 打开场景并进入 Play Mode。日志 `[SmokeEditorReady] pendingMs` 已计入 `playModeMs`，沿用 600 秒入场和入场后 100 秒总时限。入场前抛错也以失败退出。保留交互路径、GameView 绘制和原断言。

## 835 MiB 低点如何形成

[原始采样](evidence/gameview-2be450e.json)最低点在 2027-01-01 01:22:22（UTC+8），指定 ARM64 编译与[另一任务的 Win64 导入](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53002909247)重叠。该导入约在 01:20:45 至 01:32:26 运行。下表按系统计数器采样，进程扫描存在时间差。单位为 MiB。

| 本地时间 | 提交上限 | 可提交余量 | 可用物理内存 | Editor、Worker、原生编译和辅助进程私有量之和 |
| --- | ---: | ---: | ---: | ---: |
| 01:22:02 | 54,790 | 4,864 | 4,756 | 4,559 |
| 01:22:20 | 54,790 | 2,881 | 4,047 | 5,175 |
| 01:22:22 | 54,790 | 835 | 3,898 | 5,203 |
| 01:22:24 | 55,825 | 2,471 | 3,842 | 5,307 |

20 秒内系统提交余量下降 4,029，原四组私有量只增长 644。最后两秒余量下降 2,046，四组只增长 28。约 3,385 的差额包含未覆盖的进程、系统提交及采样偏差，旧数据无法按进程拆分。随后提交上限增加 1,035。另一次 08:32:30 被动采样时余量仅 97，物理内存仍有 3,873，4 个 Unity 进程（含 2 个 Worker）并存，未采到 Runner、Git HTTP 或 clang。那时本轮 04 探针尚未启动。

确定可削减的一项来自本机 Git 的 `http.postBuffer`。对同一 Demo main 执行四次 HTTPS 只读 ls-remote，均返回 0663690。依次采用 500、1、1、500 MiB 缓冲，git-remote-https 子进程私有峰值依次为 548、35、35、548 MiB。每个子进程相差约 513 MiB。旧采样未单列 Git，无法推断当时有几个实例或将全部差额归因于它。

- 只给 Win64 和 Android 的包预导入子进程追加 1 MiB 设置。启动后恢复调用方环境，失败路径也恢复，保留全局设置。
- 同一 Windows 用户下，更新后的 Demo 单次 Runner 共享持锁，Docs 指定 Android 负载独占持锁，覆盖整组构建间隙。旧入口、其他用户和直接启动的进程仍可能并发，保留逐轮预检。
- [采样器](../tools/first-wave/sample_machine.py)另记 Git HTTP、检出工具、Runner、Android、内核池及扫描前后余量。准入先核对编译进程归属，再按未舍入的系统余量判定。8,191 MiB 即使显示为 8.00 GiB 仍拒绝启动。


## 中间版实测与第五包故障

[9dbadb0](https://github.com/gonglei007/GGFramework-Demo/commit/9dbadb0a7b013a9c0f567ed37c783d8a522ba91f) 使用 preview.15 锁。冷导入前，另一个任务运行时余量曾低至 44 MiB，查询进程失败，当时隔离宿主尚未启动。修复预检后，CIM 异常会清空连续计数，在原时限内重新采样。空 Library 首次导入 583 秒，27 个 Git 依赖齐全。导入前段最多同时采到 6 个 Git HTTP 进程，合计峰值 212 MiB。整个窗口还有其他 Unity 启动，系统范围 Git HTTP 合计最高 2,193 MiB，进程归属未逐个确认。

桌面 11 阶段和协程 6 阶段通过。Editor 冒烟 302 项，Player 冒烟 301 项，Player UGUI 14 项。性能、启动、候选、导入恢复、交付、重命名、空港 D3D11 20 张图和星航诊断开关两种配置 12 个场景通过。以下均为毫秒。

| 路径 | 启动排队 / 入场总计 | 首次 / 第二次更新 | Core 最大间隔 | 异步检查最大间隔 |
| --- | ---: | ---: | ---: | ---: |
| 桌面 | 466 / 6,195 | 15,347 / 94 | 15,256 | 5 |
| 协程 | 3,712 / 7,197 | 2,854 / 38 | 2,793 | 9 |

两条路径均未见原启动索引异常，后台和协程回调各一次。协程版从观察到入场日志到首次 CoreFrame 的 2,919 ms 内，对该 Unity 最早创建线程采了 18 次，CPU 时间增加 1,047 ms。10 次为 Wait.PageIn、7 次运行、1 次 Wait.UserRequest，支持调页等待参与长帧。日志缓冲和采样间隔影响时间对齐，无法反推桌面 15,347 ms 中各项占比。

[本轮原始摘要](evidence/gameview-9dbadb0.json)保留第五包失败。前四个 ARM64 IL2CPP APK 的签名标志、哈希、编译峰值已回读。第五包在 11,585 MiB 附近启动导入，导入后只剩约 5 GiB。编译期间可见两个 Editor 和两个 Worker，日志出现 `LLVM ERROR: out of memory`。高频采样在 58 MiB 后遇到 WinError 1455 中断，独立预检仍持续记录，最低 12 MiB 时另一 Runner 已在运行。两项低点时间不同，不能据此判定 LLVM 报错瞬间的确切余量。

90 分钟内 407 次预检，166 次匹配原生编译。仅一次达到 8,369 MiB，未连续达标，0/10，未启动耐久冒烟。为此给指定负载新增了导入后复查，启动编译前连续两次至少 9 GiB 且排除交互 Editor。采样器遇到提交不足时记录缺测并继续，汇总拒绝有缺测的完整组。以上措施无法阻止无关进程在开跑后增加系统负载。

## preview.16 全套复验

[本地候选 2d4e58b](https://github.com/gonglei007/GGFramework-Demo/commit/2d4e58babbe475e4251466130820759764a61a30) · [验收数据](evidence/gameview-2d4e58b.json) · 2027-01-01 至 01-02（UTC+8）

上一步 [c3fcc5a](https://github.com/gonglei007/GGFramework-Demo/commit/c3fcc5a1b6e3526ab490d8b831150c511d529e99) 的首次导入因 Git 连接重置缺 1 个包，重试后齐全。桌面 11 阶段通过，随后候选专项出现 `bee_backend: error: out of memory allocating 1048688 bytes`。这组没有完成全套验证。D38 复验在性能、候选、启动、导入恢复、交付和重命名等独立专项开始前分别检查机器空闲和容量，所有专项通过。协程预检因其他作业占用到期一次，未启动测试，空闲后以同一提交和门槛重新排队。

D38 的空 Library 冷导入首试 3,275 秒，27 个 Git 依赖齐全，距 55 分钟上限只剩 25 秒。Windows 检出的锁文件 SHA-256 为 `56c6d894d5a937d961bc53f103800b51fc4b296a50b82965e144c7475aa47909`。把 807 处 CRLF 还原为 LF 后，与 2d4e58b 和 39b91e4 提交中的文件逐字节一致，SHA-256 为 `82549ed47202b2f0cae89b8705697bc8cc3bbb118984c33434c690bafc139298`，与[架构依赖数据](../architecture/demo-dependencies.json)一致。以下时长单位为毫秒。

| 路径 | 通过阶段 | Editor / Player 冒烟断言 | 排队 / 入场总计 | 首次 / 第二次更新 | Core 最大间隔 | 异步检查最大间隔 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 桌面 | 11/11 | 305 / 304 | 495 / 18,306 | 1,255 / 37 | 1,187 | 6 |
| 去除可选 CsAsync 的协程版 | 6/6 | 305 / 304 | 479 / 4,288 | 3,014 / 44 | 2,936 | 5 |

两份 Editor 日志各有 23 条阶段计时，后台和协程回调各一次，未见启动索引异常。D3D11 空港交接通过，回读 20 张 PNG 摘要。星航在 Editor 和 Player 分别验证写入、重读和在线流程，诊断开关两种配置合计 12/12，临时编译设置无残留。Player UGUI 的 14 项自动断言不替代实体键鼠。

### 冷导入时再次观察到系统提交急降

11,456 次有效采样，另有 4 次 WinError 1455 缺测，均恢复。这里列出两组系统范围的快照。列中内存单位为 MiB，采样时均有两个 Runner。

| 本地时间 | 提交上限 | 可提交余量 | Git HTTP 数量 | Git HTTP 私有量 |
| --- | ---: | ---: | ---: | ---: |
| 18:41:00.2 | 55,188 | 1,599 | 0 | 0 |
| 18:41:04.4 | 55,188 | 10 | 6 | 1,749 |
| 18:47:25.1 | 57,581 | 31 | 3 | 1,645 |
| 18:47:29.5 | 60,897 | 608 | 8 | 4,387 |

第一组同一提交上限下，Git HTTP 私有量增幅与系统余量下降同量级。第二组显示提交上限也在变化，8 个进程的私有量与 500 MiB 设置的对照峰值相符。这里没有逐个进程的父链，不能全部算给 D38。启动前的容量检查、单个子进程配置和自愿配合的文件锁均无法限制其他入口的运行时峰值。

### ARM64 负载和耐久门槛

三个独立冷构建的签名验证标志、arm64-v8a、IL2CPP、实际 APK SHA-256 及编译事件已回读。每包 504 个事件，峰值 2，未复现第五包 LLVM 内存错误。第二包预导入结束时仍有一个 Unity 进程，余量 8,708 MiB。新增检查拦住启动，约 91 秒后才连续达标。

| APK | 编译前连续两次余量（MiB） | 预检匹配到的指定编译样本 | 匹配样本最高余量 |
| --- | --- | ---: | ---: |
| 1 | 9,876 / 10,029 | 0 | 无匹配 |
| 2 | 10,572 / 10,415 | 40 | 7.89 GiB |
| 3 | 10,384 / 10,289 | 20 | 5.13 GiB |

**十轮仍为 0/10**。90 分钟 410 次预检，匹配 60 次，最高 8,083 MiB，低于 8,192 MiB。10,363 次高频采样中最低余量 249 MiB，低点未见 clang。第三包在预检截止后才完成，采样未覆盖其尾段。整包结果不能计为耐久轮次。

后续使用独占构建机或更大提交容量，核对导入前后 9 GiB 门槛。每轮只允许指定的一个 Android Editor，连续两次命中该构建派生的 clang、至少 8 GiB、磁盘队列 ≤ 5、无 Runner。连续十轮全部比对同版断言、23 项计时、登录、锁、退出及编译实际重叠。保留长帧原生栈、低内存突发和冷导入时限三项风险。

## 最终合并版

[39b91e4](https://github.com/gonglei007/GGFramework-Demo/commit/39b91e4ea83134ad473638748e47119bac0cbc1c) 合入主线至 dab43dd，包含其间的下载探针、启动计时、导入重试和失败归档变更。与本地 2d4e58b 的 Packages 目录一致。合并版 121 项工具测试、[README](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596572) 和 [Unity Regression](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567) 通过。

回读 [GitHub 产物 18421997354](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567/artifacts/18421997354)，核对 ZIP 完整性、SHA-256、提交及逐阶段报告。桌面 11 阶段与协程 6 阶段全部通过，断言数量与本地一致。Android 报告确认签名验证、ARM64 和 IL2CPP。ZIP 和 APK 的完整摘要见[验收数据的 runner 字段](evidence/gameview-2d4e58b.json)。

本地计时和三包压力窗口属于 2d4e58b。远端没有重跑十轮配对，可选 runtime matrix 也未启用。Android 真机和 GGUI 实体键鼠仍待验，许可、授权、签署及正式分发仍待确认。
