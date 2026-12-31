# GameView 首帧停顿与慢盘复验

Windows x64 · Unity 6000.7.0f1 · [验收清单](release-acceptance-checklist.md) · [剩余任务](project-milestone-backlog.md) · [上次复验](demo-4e83d0b-recheck.md)

## 原始宿主上的定位

[原始记录](pressure-recheck.md)来自 [571144d](https://github.com/gonglei007/GGFramework-Demo/commit/571144d7d55d2a6152dedb4507707dae0334a422) 和三包候选归档。第二次更新间隔、Core 全阶段最大间隔、Profiler 单帧跨度是三种不同的量。对齐首两次更新后再看 GPU 压力段与异步检查，单位均为毫秒。

| 样本 | 首次更新 | 第二次更新 | Core 最大间隔 | GPU 压力段 / 后一帧 | 回调检查最大间隔 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 历史记录 | 326 | 8,285 | 8,498 | 41 / 26 | 9 |
| 同宿主冷 ShaderCache，开启 Profiler | 1,467 | 7,134 | 7,906 | 878 / 764 | 107 |

复用原 D 盘宿主，移开生成的 ShaderCache，临时在 Editor 中采集主线程原始帧。进入 Play Mode 重载时启动 16 个只读线程，随机读取 D 盘隔离副本中的 Git 数据，每次 4 MiB，记录到前两次更新后停止，未在游戏线程插入等待。冒烟通过 272 项，后台和协程回调各一次。此项用于复现磁盘竞争，不能计为 Android 并发耐久。

| 首个主线程样本 | 相对开始时间（ms） | 耗时（ms） | 含义 |
| --- | ---: | ---: | --- |
| Main Thread | 0 | 7,760.8 | 单个 Profiler 帧 |
| GameView.Paint | 377.2 | 5,557.9 | 占该帧 71.6% |
| GameView.Repaint | 3,773.9 | 2,161.2 | 距 Paint 开始 3,396.7 ms |
| GameView.Render | 3,923.7 | 2,009.1 | 包含下层 IMGUI 和相机绘制 |
| Profiler.RequestScreenshot | 4,688.2 | 1,239.8 | 嵌套于绘制，属于采样开销 |
| Profiler.IntegrateSessionData | 6,139.1 | 964.8 | Paint 返回后 |
| Profiler.FlushCounters | 7,103.9 | 656.6 | 包含下层刷新，不重复累加 |

这次在首次 GameView 绘制期间复现了同量级长帧。Paint 内两次 `FrameworkShowcase.OnGUI` 仅 48.4 和 13.9 ms。采样只保留至少 4 ms 的节点，Paint 到 Repaint 的间隔不能直接算成脚本 CPU、GPU 等待或磁盘读取。原 8,285 ms 现场没有调用栈。截图及后续 Profiler 工作明显扰动样本，不能从新帧精确反推历史耗时。

## 后续空港界面的独立问题

[ae015c9](https://github.com/gonglei007/GGFramework-Demo/commit/ae015c90ca445b6c1250308d72f57ea7b7449160) 在 D 盘冷启动时，主线程 2,361.2 ms，GameView.Paint 1,451.1 ms。沿 `FrameworkShowcase.OnGUI`（633.2 ms）→ `Loading.ReadObject`（564.7 ms）→ `Loading.LoadFileHeaders`（557.2 ms）→ `AsyncReadManager.SyncRequest`（556.1 ms）定位到同步读取背景。对应 SkyHarbor 计时经过 571.3 ms，线程 CPU 增加约 31.2 ms。热缓存对照只用 8.2 ms。两次采集方式不同，不计算加速比。历史 571144d 尚无这块空港背景。

修复将港口图在 Awake 异步请求，训练图在进入训练时按需异步请求。绘制只读已完成的纹理，未就绪时保留画布比例与坐标。Player 截图前等待对应具名纹理，防止仅凭占位背景通过。该改动针对已确认的同步读取，不能据此关闭历史长帧。

## 异常样本与限制

中间版本 5501fad 的一次强制冷 ShaderCache 诊断失败。进入后出现 `UnityEditor.Search.SearchInit.IndexationOnStartup` 越界异常，首两次更新 2,807 / 5,200 ms，Core 最大间隔 87,493 ms，观察总时长 116,753 ms 后超时。读盘辅助程序在进入 Play Mode 前已退出，未获得完整 Profiler 帧。异常和长间隔的因果关系未证实。该样本不计入候选回归。

## 关闭完整 Profiler 的对照

同一 571144d 宿主再做两次冷 ShaderCache 测试。只在最初六次 Editor 更新读取 Windows 主线程时间、进程 I/O 计数和 Unity 分项计时。压力组进入 Core 后用 16 个线程读 8 MiB 随机块，第二次更新后结束。无压力组未启动额外读取。两组均通过 272 项，均无 Profiler 截图，分项计时未返回 GameView.Paint，不能用 GUI.Repaint 代替。

| 样本 | 第二次更新 | Core 最大间隔 | 回调最大间隔 | 相机后至下次 Editor 更新 | 期间主线程 CPU | GUI.Repaint 峰值 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 并发读盘 | 1,772 | 2,015 | 10 | 958.2 | 234.4 | 280.0 |
| 不施压 | 1,017 | 1,215 | 10 | 232.6 | 218.8 | 293.6 |

相机后区间按 `Camera.onPostRender` 到下一次 `EditorApplication.update` 计算，与协程记录的第二次更新起止点不同。施压时这段多用 725.6 ms，主线程 CPU 只多约 15.6 ms，符合等待或调度延迟。两次该区间进程读取量均增加 70,038,176 字节，进程计数无法区分缓存、物理盘和其他线程。单组对照只能验证等待会放大，不能证明历史停顿全部来自磁盘。

## 未启用 Profiler 时的复现与专项修复

- 中间候选 `4a33cf0` 基于 `084153f`，运行时 preview.13。无 Profiler、未注入压力的 D 盘桌面回归中，Play Mode 初始化 3,825 ms，首两次更新 350 / **8,815 ms**，Core 最大间隔 9,063 ms，GPU 压力及后一帧 23 / 6 ms，回调 8 ms。无 CsAsync 对照为 1,720 / 3,050 ms，Core 4,651 ms，回调 6 ms。11 + 6 阶段均通过。两条路径都有搜索索引异常，无法单凭异常判断是否出现长帧。90 分钟整包启动预检 408 次，满足全部条件的 5 次都不连续，未启动配对。
- [preview.14 首次候选](https://github.com/gonglei007/GGFramework-Demo/commit/2aa713963c1abb691886727108f4888a6727a212) 首次 Win64 导入 277 秒，27 个 Git 依赖完整，11 + 6 阶段和 20 张 D3D11 截图通过。追加的星航跨进程专项在 Editor 写入阶段失败。日志先记录已进入 Play Mode（5,113 ms），随后 Assets/MobileDependencyResolver 下五个程序集被处理，AssetDatabase 触发四次域重载。已进入测试时请求时间已被清除，重载后看门狗读取缺省值 -1，137,110 ms 报进入超时，仍剩约 463 秒。两次同步资源刷新分别为 96.306 和 22.621 秒。该故障与常规冒烟的第二次更新停顿分开处理。
- [专项修复](https://github.com/gonglei007/GGFramework-Demo/commit/2be450e45a0cd07c26f378cd7fed2848829fc490) 将星航脚本原先直接调用的 Start-Process 改为桌面回归共用的 Start-RegressionProcess。仅为 Editor 子进程设置 `UNITY_THISISABUILDMACHINE=1`，阻止 Unity Ads 在 Play Mode 自动安装移动依赖。保留 Player 和父进程原有环境，未放宽看门狗。复测采用新克隆，排除首次尝试已落盘的依赖。

## 最终本地验收

2027-01-01 · [实测 2be450e](https://github.com/gonglei007/GGFramework-Demo/commit/2be450e45a0cd07c26f378cd7fed2848829fc490) · [合入主线 0663690](https://github.com/gonglei007/GGFramework-Demo/commit/06636900ace7fddc91920afb5449e296ac0a5e86) · [脱敏证据](evidence/gameview-2be450e.json)

合并时仅纳入主线更新的 README 和两份 GGClient 文档。工程、依赖锁、回归脚本和 CI 契约与实测提交一致。两次提交均通过 107 个脚本测试。D 盘空 Library 宿主使用 preview.14，启动前检查无其他 Runner。Win64 首试 223 秒，退出码 0，27 项 Git 依赖无缺失。退出仍出现 Data Store 关闭超时提示，之后记录关闭成功，进程释放检查用时 34,648 ms，未发现残留。依赖锁 SHA-256 为 `7dc391646de342eb8b605736a785c59cf94fc9d6573e62ffffbcee30f10eb57c`。

| 路径 | 阶段 | Editor / Player 冒烟 | 两端启动 | 进入 Play Mode | 首两次更新 | Core 最大间隔 | 回调最大间隔 |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| 默认 | 11/11 | 299 / 298 | 各 196 | 2,870 | 247 / 920 | 1,093 | 5 |
| 无 CsAsync | 6/6 | 299 / 298 | 各 190 | 3,979 | 2,147 / 3,191 | 4,518 | 9 |

- 两份报告均匹配实测提交，23 条阶段记录完整，后台与协程回调各一次。默认路径还通过 EditMode 351、音频 PlayMode 15、Player UGUI 14 项。两条路径仍记录 Unity 搜索索引初始化异常。此次最长间隔较短，不能据此推断极值已消失。
- Player 性能、候选、启动、Editor 导入恢复、交付、重命名均通过。导入恢复覆盖尺寸拒绝、写入后还原、重开引用和重试提交。D3D11 窗口路径产出 20 张非空画面，港口和训练场均等到对应纹理就绪。此项没有使用实体键鼠。
- 星航启用和剔除诊断各完成 Editor 与 Player 的写入、重启读取、在线三种场景，共 12 次。读取进程与写入进程不同，首分均为 1,050。未再导入移动依赖，临时编译标记已清理。

## 远端验证

[Unity Regression 53018472240](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53018472240) 的契约和 Unity 作业均成功。[README](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53018472377) 和[依赖锁同步检查](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53018472284)也通过。此轮未启用可选的运行时矩阵。

回读[公开证据归档](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53018472240/artifacts/18354093033)，SHA-256 为 `58ee87e2c7c771f298bee7d832888071704161cb986f2b6a2f0789d76f10f229`。默认、无 CsAsync 和 Android 报告均对应 0663690。两条桌面路径逐阶段退出码为 0，断言计数与本地一致。Android 报告确认 ARM64、IL2CPP 和签名验证通过，APK SHA-256 为 `248ac103ec7dd48db963313e133f9c692e262408d3bf9907206f20d73eb77344`。远端单独构建不计入本地慢盘配对。

## 慢盘配对与未结事项

整包启动时连续三次余量 9.47、10.65、10.14 GiB。两次 ARM64 IL2CPP 整包成功，逐包核对构建提交、ABI、签名验证结果及 APK 实际 SHA-256，原生编译各 504 个任务，峰值各 2。构建签名检查不代表发布签署或真机通过。

| 指定负载 | 原生编译期样本 | 可提交余量（GiB） | 符合 8 GiB 的样本 |
| --- | ---: | ---: | ---: |
| 第一次整包 | 44 | 4.79～7.02 | 0 |
| 第二次整包 | 35 | 4.99～5.95 | 0 |

**正式配对 0/10，待验。** 首轮准入等待 90 分钟，408 次预检中有 79 次匹配指定原生编译，另有 Runner 活跃的预检共 258 次，两个集合可能重叠。2,678 次机器采样中系统余量最低 835 MiB，当时有 3 个 Unity 进程和 1 个 Runner。该低点与匹配预检的 4.79 GiB 下界属于不同采样序列。未启动配对 Editor，不能用单独构建或以往轮次补足。

1. 在独占构建窗口复跑。同一提交先通过完整桌面回归。每轮只允许指定 Android 负载，原生编译期间连续两次余量至少 8 GiB、磁盘队列不高于 5、无其他 Runner。连续十轮逐一核对编译重叠、完整断言、23 条时序、登录与回调、依赖锁及进程释放。
2. [耐久工具](../tools/first-wave/README.md) 的 `-DesktopReport` 从同提交 11 阶段成功报告提取 Editor 断言，本版为 299 项。每轮比对整组内容并拒绝重复、遗漏或等量替换。历史 272 项仍按原基线读取。
3. 继续捕捉无截图的同级长帧，将 GameView 原生栈、线程调度、磁盘、搜索索引和 Data Store 退出时序对齐。三包仍为 R3，授权、第三方声明、正式签署与分发待确认，GGUI 实体键鼠和 Android 真机待验。
