# preview.12 主包契约和故障处置

本页配合[运行时选择](11-runtimes.md)使用。历史截图和已发布包保留原版本。

| 岗位 | 发布前 | 异常处理 |
| --- | --- | --- |
| 客户端 | 内置适配器和兼容 ID，按渠道、平台和主包契约划分目录。确认业务可用后再调用 ConfirmHealthy。 | Incompatible 时检查签发对象。加载 DLL 后出现异常需退出再启动，禁止同进程切回旧 DLL。 |
| 构建 | 存档目标平台的裁剪程序集、桥、泛型文件和主包指纹。按依赖顺序发布白名单 DLL。 | 检查入口参数和返回值。不要更新主包指纹来绕过输入差异。 |
| 发布与运维 | 对候选、稳定版、内置授权核对 runtime、host、activation。强制在线回退须同步调整服务端目标。 | rollback-superseded 表示本地请求已被在线决策覆盖，先查实际运行版本。禁止删除安全日志或重用版本号替换内容。 |
| QA | 覆盖过期续签、重复检查、取消、误投撤回、文件占用、业务入口抛错和跨进程回退。 | queue-deferred 时检查存储并重试。candidate-rejected 时检查失败计数和已确认基线。Android APK 静态检查与设备运行分别记录。 |

主 Demo 的受保护签发样例固定为 ToLua、showcase-1、Immediate。纯资源和 HybridCLR 通过 Demo 的 tools/runtime-matrix 独立构建。详细参数见[运行时接入指南](https://github.com/gonglei007/GGFramework-GGResource/blob/26d6029806ea2dcaa7d2e594a51c9f4e64e882c0/documents/runtime-adapters.md)和[受保护发布手册](https://github.com/gonglei007/GGFramework-GGResource/blob/26d6029806ea2dcaa7d2e594a51c9f4e64e882c0/documents/protected-release.md)。
