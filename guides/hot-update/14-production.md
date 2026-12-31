# preview.14 回退预检与放量演练

[返回岗位手册](README.md) · [发布隔离和授权续签](13-production.md) · [运行时选择](11-runtimes.md)

本文适用于四个 0.1.0-preview.14 预发布包。已发布版本和安装地址见[包状态](../../roadmap/package-status.md#ggresource)。按主包使用纯资源、ToLua 或 HybridCLR。示例中 v1 为通过健康检查的稳定版，v2 为候选，配置、资源和逻辑共用一次版本选择。

[四包 UPM 安装地址](https://github.com/gonglei007/GGFramework-GGResource/blob/ea7fbfd37178b99f74a4add6052db037654cebc6/documents/runtime-adapters.md) · [发布与故障处置](https://github.com/gonglei007/GGFramework-GGResource/blob/ea7fbfd37178b99f74a4add6052db037654cebc6/documents/protected-release.md#preview14-投产检查) · [Demo 验收与安装来源](https://github.com/gonglei007/GGFramework-Demo/blob/cc2ed82ce6ad3071cd0fced1f6353e1cbe4aa0b5/documents/hot-release.md#upm-安装来源)

## 谁决定可以换版

| 角色 | 操作 | 通过依据 |
| --- | --- | --- |
| 客户端 | 在启动前设置 `ReleaseProtection.requireRollback = true`，对配置、资源和业务入口完成冒烟后调用 `ConfirmHealthy()` | 已有安装能读出另一份通过授权、内容、健康和主包预检的基线。首装先建立 v1 |
| 发布 | v2 授权带上 `--stable-version v1`，保留旧镜像及文件。确认序号递增、授权有效期覆盖下载和下次启动 | v1 完整描述符不变，已安装设备能收到续签。切换 host 或运行时使用独立发布前缀和安装根 |
| QA | 分别演练锁文件、缺文件、确认界面丢失和重启。记录平台、模式、序号、事件、版本和实际业务结果 | v2 未通过前不能丢失 v1。回退后表、资源、代码的业务输出均对应 v1 |
| 值班 | 每次扩大灰度前检查边缘入口、健康确认和回退事件，并核对是否有大面积延迟 | 无新增身份冲突或无法回退，下载节点符合约定，异常有明确归因 |

默认 `requireRollback` 为 false。当前版列为 stable 的换版、受保护的跨进程正向提升仍会检查基线。兼容模式允许从已封禁版本向前修复，严格模式缺少可用退路时阻止替换。应预演合法救援版本或主包升级。`requireOnline` 仍要求当前管理器取得在线授权。申请返回 previous 和未安装任何版本的首装有各自的恢复路径。HybridCLR 进入不可逆加载后必须结束当前进程，不能靠切换文件卸载 DLL。

## 如何判断该等待还是重新发布

| 现象 | 处置与复验 |
| --- | --- |
| v2 排队后收到同号不同描述符，出现 `identity-conflict` | 停止放量，检查 active、previous、queued 和灰度外目标。原队列应保留。签发新版本号和更高序号，不能降低已记录序号或撤销撤回记录 |
| `rollback-unavailable` | 先核对 `catalog-busy`、`storage`、`renewal-storage` 对应的占用、权限和空间。若为 `invalid`，核对内容、授权、健康与主包。若为 `blocked`，核对撤回、隔离。恢复后观察 `renewed` 和 `rollback-ready`，再做真实回退 |
| `queue-deferred` | 候选暂不可读，释放占用后重试。不要删安装根或清安全记录 |
| `candidate-rejected` | 区分候选损坏与工厂失败。同一进程轮询发现候选载荷缺失或损坏，会在本轮重新准备一次。检查下一次启动和 `queue-reused`，不做无限重试 |
| 下载确认界面被销毁 | 取消当前请求，确保无载荷下载。会话超时应得到含 TimeoutException 的 IOException。旧界面的迟到响应不应触发下载，新请求能正常完成 |

轮询摘要只在同一管理器的同一候选上短暂复用。30 秒内仍检查长度、创建及修改时间和文件可读性。保留相同元数据的等长改写可能要到全验时才发现。更换授权、重建候选、冷启动和正式激活均需完整校验。UI 回调必须及时返回异步任务并自行关闭旧窗口，同步卡住主线程时框架不能强制中断。

## 用真实边缘入口复核

在 GGFramework-GGResource 根执行。传入受保护指针的实际 HTTPS 地址与发布端记录的文件 SHA-256。

```sh
python Tools/HotUpdate/check_edge.py "$URL" "$SHA256" --deep --require-range
```

按 release 和 stable、分组和镜像检查最小文件、最大文件及已声明的完整 ZIP、增量 ZIP。按输出的 lane、group、mirror、kind 定位故障。工具检查完整响应、后半段字节和授权有效期。指定 `--require-range` 时必须返回 206。大文件会产生完整下载和 Range 流量，抽样成功仍需完成客户端实际安装。

使用 `publish.py` 时将 `--apply --edge-url "$URL" --deep-edge --require-range` 追加到受保护发布参数。检查在指针公开后执行。如果失败，立即暂停扩量，确认已公开的序号、受影响的镜像和人群。修复后独立复测，必要时用更高序号重新授权健康目标。严禁把旧指针直接覆盖回去。

## 验收边界

[远端完整验收记录与 APK 摘要](../../architecture/dependency-graph.md#preview14-远端验收)对应 Demo 主分支 `cc2ed82` 与四个预发布标签。

Demo 主工程覆盖 Editor、Windows Player、ToLua、断点恢复及协程路径。独立矩阵在 Windows 进程验证纯资源与 HybridCLR。Android 构建检查签名、内容、架构和插件隔离。APK 检查无法证明设备端启动、后台切换、断网恢复和 DLL 执行成功。上线另需用实际 CDN 和目标设备演练。
