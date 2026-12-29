# 客户端内存预算与回收

## 项目接入

安装项目所用的基础包后，在 Unity Package Manager 选择 **Install package from disk**，先选择 Core 和 GGClient 仓库中 `Memory~/package.json`，再添加用到的业务内存包。每个包都有独立的运行时程序集。也可将包内文件按 package.json 中的 name 复制到项目 Packages 目录。两种安装方式选其一。

[Demo 的注册代码](https://github.com/gonglei007/GGFramework-Demo/blob/main/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.Memory.cs) 使用内嵌方式，保留独立克隆能力。各模块仓维护源文件，在并列工作区用 PowerShell 7 从 Demo 根目录执行 `./tools/Sync-Memory.ps1` 更新内嵌包，再用 `./tools/Sync-Memory.ps1 -Check` 比较内容。发布应用时应保存验证过的仓库版本。

| 包源码 | 入口 | 何时可以回收 |
| --- | --- | --- |
| [Core](https://github.com/gonglei007/GGFramework-Core/tree/main/Memory~) | MemoryAccount.Cache、Owned | 缓存项未保护，或调用方在释放前再次确认空闲 |
| [GGClient](https://github.com/gonglei007/GGFramework-GGClient/tree/main/Memory~) | ClientMemoryMonitor、GGClientMemory.Runtime | 调度各账户，按时间顺序删除旧日志 |
| [GGResource](https://github.com/gonglei007/GGFramework-GGResource/tree/main/Memory~) | GGResourceMemory.Assets、Loader | 释放未保护的缓存项，组内共享资产去重 |
| [GGUI](https://github.com/gonglei007/GGFramework-GGUI/tree/main/Memory~) | GGUIMemory.Hierarchy | 只释放宿主声明可重建的非活动视图数据，保留 UI 树 |
| [GGAudio](https://github.com/gonglei007/GGFramework-GGAudio/tree/main/Memory~) | GGAudioMemory.Channels | 无活动声部、音乐及辅助播放，宿主同意释放专有素材 |
| [GGRendering](https://github.com/gonglei007/GGFramework-GGRendering/tree/main/Memory~) | GGRenderingMemory.Effects | 活跃实例为零且宿主允许卸载空闲场景 |
| [GGData](https://github.com/gonglei007/GGFramework-GGData/tree/main/Memory~) | GGDataMemory.Config | 使用方已退出，可重建快照且没有共享持有者 |
| [GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork/tree/main/Memory~) | GGNetworkMemory.Transport | 无在途请求，宿主确认 DNS 等缓存可以关闭 |
| [GGUser](https://github.com/gonglei007/GGFramework-GGUser/tree/main/Memory~) | GGUserMemory.Session | 渠道空闲且允许清理资料缓存，身份凭据仍受保护 |

## 调度与读数

每个客户端会话创建一个监控器，按回收优先级 Register 各账户。用访问函数解析最新实例，避免场景重建后还持有旧对象。主线程 Update 调用 Tick 并传入单调递增的实时时间。模块退出时 Unregister，客户端关闭时 Dispose 解除系统事件订阅。查看 [GGClient 代码示例](https://github.com/gonglei007/GGFramework-GGClient/blob/main/Memory/README.md)。

主线程每秒采样。达到各自预算的 85% 时预警，超出后先处理单个账户，再按注册顺序满足全局预算。系统低内存回调立即要求清理所有可释放项。受保护用量可能持续超过软预算，此时应由产品限制后续加载或降低内容规格。释放回调必须保留正在使用的资源，不能直接强制销毁整个共享缓存。

同一资源只由拥有者计量。Core 的 NativeMemoryProbe 通过 [Unity Profiler](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Profiling.Profiler.GetRuntimeMemorySizeLong.html) 读取原生对象及组件大小。GGAudioMemory.MeasuredChannels 和 GGRenderingMemory.MeasuredEffects使用此读数。配置、日志、请求与身份按已知字段长度、引用槽等统计有效载荷，无法覆盖整个托管堆。旧接口仍可使用外部提供的权重。采样异常时检查账户 Error，此时可能仍显示上次成功读取的值。

## GPU 显存

GGClient 的 Gpu 独立执行局部及总预算。GGResourceMemory.Textures 计入资源纹理，GGRenderingMemory.Preview 计入预览目标，GGUIMemory.Atlas 保护字体图集。其他模块借用这些资源时无需重复登记。Core 的 TextureFootprint 按二维纹理格式、Mip 层和渲染目标描述计算逻辑字节，无法据此判断物理驻留量。内存与显存两个账户组可能包含同一对象，禁止相加推算进程开销。

Windows 64 位通过 [PDH](https://learn.microsoft.com/en-us/windows/win32/api/pdh/nf-pdh-pdhgetformattedcounterarrayw) 异步读取本进程专用和共享用量。可设置 DedicatedLimitBytes，让专用读数超限时立即请求清理空闲 GPU 资源。未设置或读数不可用时仍按资源预算工作。[Unity 图形驱动估算](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Profiling.Profiler.GetAllocatedMemoryForGraphicsDriver.html) 只作辅助显示。回收数表示账户解除持有的字节数，驱动可能延迟释放或复用空间。

[监控面板和压力测试](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/memory-monitor.md) 给出示例预算、对象范围及手动验收步骤。

## 移动端统一预算

Android 和 iOS Player 由 GGClient 自动启用 UnifiedMemory，在一份总预算内给普通内存与图形资源分配 60% 和 40% 的软上限。模块只登记自己持有的对象。两个组有重叠时，按各自上限约束，避免把它们相加当作物理内存。Windows 专用显存保护逻辑不用于移动端。

- Android 在后台读取 [Debug.MemoryInfo](https://developer.android.com/reference/android/os/Debug.MemoryInfo) 的总 PSS 与图形统计。通过 [ActivityManager.MemoryInfo](https://developer.android.com/reference/android/app/ActivityManager.MemoryInfo) 获得系统低内存标记及余量。图形归因依赖设备。
- iOS 通过原生插件读取 phys_footprint、[应用余量](https://developer.apple.com/documentation/os/os_proc_available_memory) 和 [Metal 资源分配量](https://developer.apple.com/documentation/metal/mtldevice/currentallocatedsize)。这些读数与 Android 指标的统计口径不同。
- 预警时两组有效上限减半，临界时仅保留受保护项。回升时使用更高的恢复阈值以减少反复切换。单独的图形超限信号仅要求 GPU 组回收。缺少平台读数时继续执行资源预算与系统低内存回调。

详见 [Demo 压测与真机验收](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/memory-monitor.md)。
