# Transport 15 秒观察超期复验

2026-12-28 · **修复了可重复触发的完成通知缺失问题。历史那次超期仍无法定因。** [前次验收](transport-https-verification.md)的 N67 干净安装首轮只留下 `timeout HTTPS`。同一日志中约 1 秒的 curl 超时属于先前的回环用例。没有该公网请求的原生完成、帧间隔和事件记录，不能倒推出是哪一类故障。

[运行时修复](https://github.com/gonglei007/GGFramework-GGNetwork/commit/371b97c1e6424718094c40deba0c3d35e99fce04) · [逐轮样本与包清单](evidence/transport-observer.json) · [复现命令](https://github.com/gonglei007/GGFramework-GGNetwork/tree/371b97c1e6424718094c40deba0c3d35e99fce04/Tests~/TransportAcceptance) · [发布门槛](release-acceptance-checklist.md#transport-公网-https-后续复验)

## 怎样判别超期

Windows x64 Mono，Unity 6000.7.0f1 与 6000.3.13f1。每轮从机械盘启动新 Player 和独立回环服务，创建新数据目录，先跑 29 项回环检查。冷启动指进程首次启动，没有清空系统磁盘缓存。主线程读取**同一次发送**的原生操作，另挂一个事件监听器。后台线程每 50 ms 检查主线程轮询时间，不访问 Unity 对象。回环服务独立记录收到请求、写完响应和关闭的时刻。

| 受控条件 | 实测特征 | 判定 |
| --- | --- | --- |
| 原生仍在等待 | 仅此 HTTP 回环用例将原生超时设为 20 秒，服务延迟 22 秒。10 次到 15 秒均无响应、无原生完成或事件，主线程最大轮询间隔 4–29 ms | 观察器取消、释放一次、零残留。仅凭原生未完成无法判断具体网络环节 |
| 主线程停止轮询 | 主线程暂停 15.5 秒。10 次服务均在 456–471 ms 写完响应，主线程间隔 15,501–15,504 ms，恢复后才观察到 200 | 后台采样仍在推进。全部拒绝超期成功，不能把回调到达当作收包时刻 |
| 只摘除 Transport 完成处理器 | 旧包两次独立事件在 466、461 ms 到达，最大轮询间隔 5、6 ms。到 15,001 ms 两次任务均仍在等待，在途 1 | 原生完成、封装挂起，旧包靠观察器取消才释放 |
| 同样摘除处理器，换修复包 | 8 次均在 458–932 ms 得到预期正文和 200，主线程收尾，发送与释放各一次，零在途 | 新包在下一次更新中补齐收尾，无重发 |
| 主动取消及正常事件 | 10 次在看到原生完成后立即取消，任务均为 Canceled。另 10 次正常请求均成功 | 取消优先，正常完成不重复释放 |

旧包 6000.7 共 2 轮 × 5 场景。修复包每条线各 4 轮 × 5 场景，合计 **50 次**。其中 `post-cases` 与 `post63-cases` 的 20 次均落在 Demo 并发构建资源包的时间内。首轮 6000.3 两个正常样本先看见 isDone，1 ms 后收到事件，初版判据误拒。校正后只允许正常场景有一帧先后差且确实收到事件。回读原 30 次并新跑 20 次，保留原始样本摘要。

另用静默 TLS 端口验证真实 12 秒超时。单独发送和并排对照共 4 次，Transport 在 12,007–12,040 ms 返回连接错误，全部正确拒绝并清理。回环故障注入与静默端口均不计入公网通过率。

## 修复边界

旧版只在发送后立即检查一次 isDone，后续依赖 completed 事件。[HttpRequestDriver.Update](https://github.com/gonglei007/GGFramework-GGNetwork/blob/371b97c1e6424718094c40deba0c3d35e99fce04/GGNetwork/Assets/Scripts/GGNetwork/HTTP/HttpRequestDriver.cs) 现在复用列表，在锁内取在途快照，锁外调用 [RawHttpExchange.PollCompletion](https://github.com/gonglei007/GGFramework-GGNetwork/blob/371b97c1e6424718094c40deba0c3d35e99fce04/GGNetwork/Assets/Scripts/GGNetwork/HTTP/Raw/RawHttpExchange.cs)。连续两次更新看到原生完成且任务尚未收尾，才复用原完成路径。既有取消判断和原子终态保护继续生效。主线程停顿时兜底同样要等待恢复。反射、故障注入和采样线程只存在于验收程序。

## 公网结果

保留默认信任、12 秒请求超时、15 秒观察上限，两站均只发一次 Transport GET。每轮要求 29 项回环、HTTPS 200、正文标记、主线程完成、一次释放和零在途。独立 curl 仅供对照。下表包含所有新旧包公网样本，按试验条件分组。

| 批次 | 通过 / 总数 | 条件 |
| --- | ---: | --- |
| before、after、after63 | 2 / 18 | 旧包 2/6，修复版 0/12，机械盘启动并行构建，独立 curl |
| matrix | 0 / 8 | 双版本双站点串行，每组两轮，无额外客户端 |
| cycle | 0 / 3 | 首次基线、升级、回退 Player，各一次 |
| check | 4 / 11 | 干净安装 3/8，迁移 1/3 |
| paired | 0 / 8 | 每次 Transport 与原生 Unity 请求都报连接错误，curl 均超时。主线程间隔最大 13 ms |
| stable | 6 / 11 | 两站预检成功后，干净安装 3/8，迁移 3/3 |
| quiet | 4 / 8 | 无并发构建，第一轮 4/4，第二轮 0/4 |
| aligned | 8 / 8 | 两站预检成功后，8 个独立进程启动相差 218 ms，同窗对照均通过，独立 curl 均成功 |

**累计 24/75，观察超期 0/75。** 其余 51 次返回状态码 0，耗时 2,046–13,208 ms。75 次都记录到完成事件，释放一次，零在途。51 次失败中，独立 curl 有 38 次已连代理但未完成 HTTPS 握手，3 次未建立连接，1 次已过 TLS，1 次成功，8 次未测。不同请求可能走不同连接。证据支持外部链路存在波动，不能据此逐次归因或宣称已消除网络故障。

最后同窗批次每个 Player 均通过 30 项。6000.7 的 example.com 为 1,070 / 963 ms，example.org 为 973 / 1,429 ms。6000.3 分别为 1,178 / 1,225 ms 和 1,260 / 1,387 ms。同窗样本共享网络条件，不能代表长期可用率。

## 包、迁移与完整回归

- Transport 仅作本地未签署演练，版本由 1.0.0-pre.1 变为 **1.0.0-pre.2**，SHA-256 为 `c65b1d9b84dcf17743fec61beacf5c86f09c8a4b31439746a65efea059e26894`。从提交重建 24 个文件，摘要完全一致。仅两个运行时源文件、变更记录与包版本变化。两版干净安装与迁移共 7 份 API 清单均为 `39312ac7d89359254a9ad0813f21e905898ad57875c9d01e12cd8380a9fa8681`。
- 6000.7 独立宿主 pre.1 → pre.2 → pre.1，回退锁与 DLL 均还原。stable 批次三段构建产物各跑一次，均通过 30 项，耗时 9,962 / 9,413 / 9,362 ms。前两批失败见上表。
- GGNetwork 本地 EditMode 197/197。首次源码检查因工作区已有本轮改动而拒绝，暂存运行前源码并重跑整套通过。诊断脚本 10/10。下游两条线 63/63、78/78，替换 Transport 后锁无漂移。[远端 Unity CI](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/52286725019) 首次拉取 Core 时连接重置。仅重跑失败作业，给一次性运行器提供锁定的 Core 本地 Git 镜像（7bb636f），校验依赖锁未变，第二次通过。
- [Demo 70c0c9a](https://github.com/gonglei007/GGFramework-Demo/commit/70c0c9a92bdc5985938bddecbef84650eb84819b) 隔离副本替换 Core pre.2、Transport pre.2、UGUI pre.1，核对 85 条锁，其他 82 条不变。三包缓存与归档逐文件一致。11/11 阶段通过，Core 326、音频 15、Editor 与 Player 冒烟 261 / 260、生命周期各 44、启动各 97、UGUI 14。D3D11 性能及结算、移动、追逐、音频、生命周期、租约、渠道 7 项专项通过。

**发布状态保持 R3（60%）。** 未覆盖旧包、移动标签或改写 Demo 正式依赖。正式包仍需授权、签署和目标网络复验，GGUI 实体键鼠待验。后续自然超期需保留同一原生操作、后台采样、主线程间隔、取消与释放记录。

数据中 start、begin 为 UTC 毫秒，send、done、event、elapsed 是相对观察起点的毫秒，负值表示未观察到。gap、age、tick 分别为主线程最大轮询间隔、后台看到的最长未轮询时长和最大采样间隔。pending 为原生已完成但封装未完成的采样帧数。server 以 begin 为零点。task 在观察器取消前记录，inFlightAfter 在清理后记录。preflight 是预检 curl 的独立数据，耗时字段单位为秒。

### 核对记录

在 Docs 根目录运行 `python -B tools/check_transport_observer.py`。可加 `--sources ..` 读取同级 GGFramework-GGNetwork 的固定提交，或用 `--archives` 指向保留 pre.2 的目录。脚本复核样本与摘要，不访问公网。重新运行 Player 见页首复现命令。
