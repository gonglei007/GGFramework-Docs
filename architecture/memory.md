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

同一资源只由拥有者计量。Unity Profiler 的总分配量、托管堆使用量与模块计量存在重叠。模块读数包含声明权重和估算值，回收数表示解除持有的权重，实际释放时间取决于 Unity 和垃圾收集器。采样异常时检查账户 Error，此时可能仍显示上次成功读取的值。

[监控面板和压力测试](https://github.com/gonglei007/GGFramework-Demo/blob/main/documents/memory-monitor.md) 给出示例预算、对象范围及手动验收步骤。
