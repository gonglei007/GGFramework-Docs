# preview.15 发布、启动和回退演练

本页适用于四个 0.1.0-preview.15 预发布包。[发行标签](../../roadmap/package-status.md#ggresource)均指向 GGResource `9e915b0`。[Demo 包锁](https://github.com/gonglei007/GGFramework-Demo/blob/c6207633b9edca5fea12516c69b44d1c285a78f3/unity_project/Packages/packages-lock.json)使用核心、Editor 和 ToLua 标签，独立矩阵使用同版 HybridCLR。先按[上一版清单](14-production.md)准备主包、渠道、稳定版和候选。下例中 v1 已确认健康，v2 已安装，v3 在等待晋升。一个版本同时决定配置、资源和代码逻辑。

## 客户端与业务开发

1. 上线前确认主包支持同版本的核心、Editor 及所选适配器。纯资源模式不加载代码。设置 `requireRollback = true`，配置 `minimumRollbackSeconds` 覆盖初始化、确认和重启。零值在严格模式取 60 秒，兼容模式只检查是否过期。
2. 只有通过完整检查的前向队列才能提示重启安装。重复查询返回 `RollbackUnavailable` 时保留当前交互，取消安装提示。若本次启动打开了运行时，待实际读表、加载资源、调用代码都成功后确认健康。收到 IO 异常时先检查还有没有可用的 Active。
3. 候选准备完成后还要验证旧版。业务工厂应可释放，不能提前写全局状态。HybridCLR 一旦加载程序集，按重启要求结束该进程，禁止在同进程再次加载另一版。
4. 冷启动时若 v2 损坏且 v3 尚未晋升，先让管理器独立验证 v1。恢复 v1 后仍要核对三个分组的业务结果，禁止手工选择某个分组覆盖。已撤回、已隔离或授权到期的版本不能作为退路。

## 发布和运维

在受保护的 `publish.py` 命令后添加参数。将报告放在发布输入目录之外，每轮使用独立文件名。

```sh
--apply --edge-url "$EDGE/release-sets/protected.json" --deep-edge --require-range --edge-timeout 300 --edge-report evidence/edge.json
```

| 报告阶段 | 处置 |
| --- | --- |
| pre 失败 | 本次未写历史检查点和公开指针。按入口序号、lane、group、mirror、kind 定位。修复不可变文件分发或 Range 后重试。相同序号必须逐字节一致 |
| pre 通过，未见 post 结论 | 核对源站检查点和公开指针。条件写可能中断，先确认真实状态再恢复 |
| post 失败 | 可能已对用户生效。暂停放量，核对签名信封摘要和各区域缓存。修复后独立复测，需要回退时使用更高序号重新签发 |
| 两阶段通过 | 仍需检查首批启动、业务健康确认、实际回退和崩溃指标。深度抽样不覆盖全部散文件 |

每个区域可追加一个 `--edge-url`，两轮共享时间预算。未指定时只做源站校验。复查命令如下，摘要取自可信签发任务。

```sh
python Tools/HotUpdate/check_edge.py "$URL" "$SHA256" --deep --require-range --edge-timeout 300 --edge-report evidence/recheck.json
```

## QA 与值班

| 演练 | 通过条件 |
| --- | --- |
| v3 排队，破坏当前 v2 的一个文件后重启 | v3 不执行，v1 通过授权和内容校验后整套恢复，保留 v3 队列 |
| 候选初始化过程中旧版本丢文件或授权失效 | 不提交新的 active，未加载不可逆代码时可恢复旧实例。首装和显式回退另测 |
| v2 正常，v1 的目录或续签文件被占用 | v2 可以启动，停止晋升，保留队列，解锁后重新检查 |
| 候选已排队，多次查询后基线失效 | 不返回安装就绪，检查 rollback-unavailable 的 Role 和 Reason。目录不可读时版本可能为空 |
| CDN 响应长度错误、Range 内容不符或持续慢速传输 | 预检失败时检查公开指针与历史检查点均未变化，复测 post 失败的处置流程 |

用 OperationId 串起同一次调用，按 Sequence、Role 和 Version 分组。分别观察 queue-check 与 rollback-check 的耗时、全验文件数和复用数。30 秒缓存仍有逐文件开销，保留时间戳的等长修改可能延迟发现，正式激活会全验。收到 fallback-restored 时区分内存恢复和持久化修复。

验收记录注明宿主、适配器、平台、包来源与文件摘要。Windows 进程回归、APK 构建、真机运行、真实 CDN 演练分别记账。Unity 失败时先查公开的 nunit-failures.json，缺 XML 时再由授权人员查本机私有日志。

## 发行版验收记录

[远端完整回归和 APK 摘要](../../architecture/dependency-graph.md#preview15-远端验收)对应 Demo `c620763` 和 GGResource `9e915b0`。按提交号核对工作流和安装包，避免混用本地预览归档与发行标签的结果。
