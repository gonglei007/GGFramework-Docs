# GGNetwork Transport 1.0.0-rc.1 验收记录

**2026-12-09。** 本地候选包 `com.gonglei.ggframework.ggnetwork.transport@1.0.0-rc.1` 从已发布的 `transport-v0.1.0-preview.5` 导出目录打包，只更新 `package.json` 版本。候选 tarball SHA-256 为 `de0f04be559c7e6a2fb3000723be442f53002071bc5d703a6a6496dc85bc90e9`。干净安装、迁移的候选阶段和 Demo 均使用该归档。 [预览包固定提交](https://github.com/gonglei007/GGFramework-GGNetwork/tree/c9883069717586a478aa5c21b57b15553da566f1/Transport) · [结果、锁文件和逐文件校验值](evidence/transport-1.0.0-rc.1-results.json)

## 首发 API 和支持范围

首发验收范围为 Windows 上的 Unity `6000.3.13f1` 编辑器和 Windows x64 Mono Player。独立程序集为 `GGFramework.GGNetwork.Runtime`，UPM 唯一依赖为 Unity 内置模块 `com.unity.modules.unitywebrequest@1.0.0`。IL2CPP、Unity 其他补丁版本、移动端、WebGL 和其他桌面平台缺少候选证据，暂列首发范围外。 [独立包清单](https://github.com/gonglei007/GGFramework-GGNetwork/blob/c9883069717586a478aa5c21b57b15553da566f1/Transport/package.json)

| 首发契约 | 边界 |
| --- | --- |
| `RawHttpClient`、`RawHttpRequest` | 在主线程创建每个宿主的客户端。请求描述固定方法、HTTP(S) URL、请求头和请求体，支持原始字节或 POST multipart、超时和重定向。默认重定向由 Unity 处理，`redirectLimit: 0` 保留原请求路由。`explicitCookiesOnly` 会在发送前清理目标 URI 的 Unity cookie 缓存。 |
| `RawHttpExchange`、`RawHttpResponse` | `SendAsync` 与协程 `Send` 共享单次发送。允许从工作线程提交和取消，Unity 请求与释放发生在主线程。4xx/5xx 和连接失败返回可读快照。超时是连接错误，显式取消使任务进入 Canceled。响应快照可在请求释放后读取。异步调用方按自身上下文处理任务续接。 |
| `FileDownloadClient`、`DownloadTask` | 主线程创建下载宿主。同一规范化目标在排队、传输及重试等待期间互斥。下载写入兄弟临时文件，成功后替换目标，失败保留旧文件。进度、长度和完成回调由主线程调用。成功提交后完成回调返回 URL，终态失败返回 null，接受取消后抑制完成回调。`IsDone` 表示已完成清理和释放路径。 |

程序集共导出六个公开类型。诊断计数、`CompletionThreadId` 及原生适配入口 `RawHttpResponse.Capture` 仍可访问，本轮保留二进制和源码表面，提议将其排除在首发稳定承诺外。`Capture` 还被完整版的 `UnityWebRequestResponse` 使用。最终契约由维护人确认。业务头、签名、解析、提示重试、旧版 Lua／下载适配层、WebSocket 和 HttpDNS 各自按其所属包验收。独立下载的定时重试属于 Transport。 [实测程序集公开成员](evidence/transport-1.0.0-rc.1-api.txt) · [完整版原生适配调用](https://github.com/gonglei007/GGFramework-GGNetwork/blob/b3f7582e0dc98eb2c5392e943c2dd374491dab5e/GGNetwork/Assets/Scripts/GGNetwork/HTTP/Implementation/UnityWebRequestResponse.cs)

## 同一候选实测

| 路径 | 结果 |
| --- | --- |
| 干净安装和独立接入 | 全新 Unity 工程仅安装候选 tarball，实际锁文件只解析 Transport 和内置 UnityWebRequest。独立目录下载宿主构建 Windows x64 Mono Player，启动两次，每次 29 项断言通过。 |
| 升级和回退 | 在同一独立迁移工程安装预览版，替换为候选包，再切回预览版。三个阶段分别编译、构建并运行 Player，每阶段 29 项断言通过。宿主场景、Prefab GUID 与文件字节、配置引用和旧目录缓存内容一致。回退后锁文件与基线一致。 |
| HTTP 及取消 | 用默认证书处理访问 `https://example.com/`，取得 HTTP 200 和正文。回环服务验证 404 快照、POST 原始体复制、默认跟随重定向、禁止重定向保留 302、超时和单次发送。另验证发送前取消、工作线程取消、宿主销毁、共享驱动销毁以及恢复后重新发起请求。 |
| 文件下载 | 覆盖 512 KiB 流式落盘、成功替换、503 后保留旧文件、排队及活动取消、等待重试时取消、取消后无再次发送及完成回调、临时文件清理、跨实例同路径冲突和其他宿主不中断。 |
| Demo 回归 | 固定 Demo 提交 `221a7a0b6d7199e3f734144697f0405271d410dc`，仅替换 Transport，另外 12 个框架包保持原锁定提交。Edit Mode 158/158 通过，Windows x64 Mono Player 冒烟 103 项通过。候选只更改包版本，首轮夹具误把取消计入完成数，修正夹具后用同一包重跑。 |

独立宿主的测试服务绑定本机回环地址，以确定性响应触发错误、重定向和分段传输。HTTPS 使用公开测试站点和 Unity 默认信任链。升级以已分发的最后一个预览标签为基线。独立 Transport 的公开类型没有 Unity 序列化组件，迁移夹具保存的是消费者自己的场景、Prefab 和目录缓存。

## 正式放行仍待完成

- 由维护人确认稳定成员与诊断成员边界，签署支持范围和分发授权，补齐随包所需的授权文件及支持入口。
- 生成正式分发物与标签，重新核对实际拉取到的包、SHA-256、依赖锁与说明。首批包全部固定到准备发布的组合后，再执行共享 Demo 完整回归。本记录中的 Demo 只切换 Transport。
- 如需承诺更多平台、脚本后端、TLS 配置或文件系统语义，按新增支持矩阵补实测。目前真实 HTTPS 观察范围为默认信任链下的单一公开端点，文件验证以本机 Windows 卷为准。

## 复验路径

从固定提交取 `Transport/` 下的完整包，先原样打包预览版，再只改包版本生成候选。将两份 tarball 通过 Unity Package Manager 的本地 tarball 方式分别装入空工程和迁移工程。消费者显式引用 Transport 程序集，在主线程创建客户端，在宿主销毁时释放。通过回环服务重放成功、HTTP 错误、延迟、重定向和分段下载，并让 Windows Mono Player 实际启动和退出。候选哈希、真实 UPM 解析内容、每轮断言和夹具源文件哈希在结果 JSON 中。Demo 的绝对路径已归一化，原锁文件哈希另行保留。
