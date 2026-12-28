# HTTP 503 手动重试稳定性验收

2026-12-28 · [验收清单](release-acceptance-checklist.md) · [上轮首次失败](stability-verification.md#首次失败与复跑) · [实测时序和报告摘要](evidence/http-retry-regression.json)

**结论**　[Demo ff560df](https://github.com/gonglei007/GGFramework-Demo/commit/ff560df02e93429ef3ce6c1fc6db61d9af1e85c7) 修复了两个可以独立复现的问题。回环服务可能提前关闭仍在发送的请求，冒烟检查也会把已经结束的连接错误报成 15 秒超时。上次的 Curl 56 没有成对的时序日志，无法确认断连位置。并发负载下的重复测试和故障注入分开统计。

## 证据与修复

1. [客户端](https://github.com/gonglei007/GGFramework-Demo/blob/ff560df02e93429ef3ce6c1fc6db61d9af1e85c7/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.Http.cs)和[回环服务](https://github.com/gonglei007/GGFramework-Demo/blob/ff560df02e93429ef3ce6c1fc6db61d9af1e85c7/unity_project/Assets/FrameworkShowcase/ShowcaseServer.cs)共用单调毫秒时钟。按端口和请求编号关联派发、发送、接入、请求行、头、正文、写入、回调与结束。缺失时刻记为 `-1`。尚未读到关联头时编号为 0，不能仅凭一条未关联错误判断哪次请求失败。时序日志不含正文、令牌或完整 URL。
2. 服务端原来逐次读取最多空闲 1.5 秒。现在从接入开始，请求行、头和正文共用 10 秒，分片不会刷新期限。等待数据时每 100 毫秒检查退出信号。客户端 10 秒、冒烟等待 15 秒均不变。
3. [冒烟检查](https://github.com/gonglei007/GGFramework-Demo/blob/ff560df02e93429ef3ce6c1fc6db61d9af1e85c7/unity_project/Assets/FrameworkShowcase/ShowcaseSmoke.cs)等请求结束，再同时核对 HTTP 状态、JSON 业务码、弹窗、重试入口和服务端次数。首次和手动重试应各增加一次。连接失败立即给出终态，只有无副作用的 `/unavailable` 模拟路径允许在连接错误后手动重试，不自动重发 POST。GGNetwork Transport 接口和依赖锁未改动。

### 受控复现

独立诊断工程用本机 TCP 转发器仅干预第 2 个请求。延迟首字节，或保留请求头末尾 4 字节，或在完整头后暂缓发送正文。断连组读取服务端响应首字节后重置客户端连接。转发器未打入交付包。旧版五组均抛出 `TimeoutException: Retried HTTP 503`。修复后四个延迟组各完成 100 轮，断连组按预期拒绝通过。

| 干预位置 | 旧版服务端行为 | 修复后第 2 次请求从启动到结束 |
| --- | --- | --- |
| 首字节延迟 2,100 ms | 1,519 ms 时请求行仍未读完，关闭连接 | 2,120 ms，503 |
| 请求头延迟 2,100 ms | 1,516 ms 时请求头仍未读完，关闭连接 | 2,117 ms，503 |
| 正文延迟 1,800 ms | 1,519 ms 时正文仍未读完，关闭连接 | 1,814 ms，503 |
| 正文延迟 2,100 ms | 1,513 ms 时正文仍未读完，关闭连接 | 2,114 ms，503 |
| 写完响应后断连 | 写入成功，客户端 Curl 56，HTTP 0 | 45 ms，连接错误，允许手动重试，计数 2 |

旧版四次提前关闭对应 Curl 52。断连组复现了 Curl 56 和误报超时的组合。服务端写入成功不能证明客户端收到响应。诊断期间主线合入 [场景生命周期专项](https://github.com/gonglei007/GGFramework-Demo/pull/18)，对照前后的三个 HTTP 源文件分别与最终基线、候选一致，文件 Git 对象摘要见报告。

### 机械盘与并发负载

Windows x64、Unity 6000.7.0f1，工程位于机械盘。每轮使用真实 Unity HTTP 客户端，首发、调用手动重试入口、取消弹窗。Editor 和 Player 通过[命令行专项](https://github.com/gonglei007/GGFramework-Demo/blob/ff560df02e93429ef3ce6c1fc6db61d9af1e85c7/tools/ci/README.md#http-503-手动重试诊断)各进程跑 100 轮。成功数逐条核对双端记录和重试标志。此处不包含实体鼠标操作。

| 条件 | 进程数 | 手动重试通过 | 请求总数 | 重试 P50 / P95 / 最大值（ms） |
| --- | ---: | ---: | ---: | ---: |
| 旧版 Editor 冷导入后 | 1 | 100 | 200 | 13 / 19 / 582 |
| 旧版 Editor 再启动 | 2 | 200 | 400 | 10 / 22 / 57 |
| 旧版 Win64 | 8 | 800 | 1,600 | 11 / 12 / 53 |
| 旧版 Win64 并发批次 | 20 | 2,000 | 4,000 | 11 / 33 / 3021 |
| 候选 Editor 冷导入后及再启动 | 3 | 300 | 600 | 7 / 12 / 45 |
| 候选 Win64 混合负载 | 28 | 2,800 | 5,600 | 11 / 13 / 762 |
| 候选 Win64 与旧版构建同期启动 | 20 | 2,000 | 4,000 | 11 / 21 / 38 |
| 候选 Win64 与同版构建同期启动 | 20 | 2,000 | 4,000 | 11 / 20 / 44 |

旧版 3,100 轮、候选 7,100 轮均未自然复现 503 重试超时。旧版并发批次与 Windows 和 Android 构建重叠。候选混合负载组的首个进程启动时两项构建均在运行，Android 在该进程完成初始化前结束，不能把整批归为双构建压力。

另两组分别在 Windows 构建启动后拉起已验收的升级版 Player。按本机时间（UTC+8），只把进程启动至退出都落在构建日志创建与最后写入之间的轮次算入窗口，起止秒均保守取整。成功构建覆盖 **3 个完整进程、300 次手动重试**。旧版构建提前失败，仅覆盖 3 个完整进程。统计包含在上表内，不重复累加。

未注入故障时，旧版并发组最慢一次重试 3,021 ms，其中从发送到服务接入为 3,016 ms。另一请求从接入到读完请求行用时 1,237 ms。不能据此把慢盘认定为上次断连的唯一原因，也不能用不同负载下的耗时差估算性能提升。

## 组合回归与回退

以 [88bc51b](https://github.com/gonglei007/GGFramework-Demo/commit/88bc51b492ee542394caf604cbc0229ae23570ad) 为基线，四轮保留同一工程的 Library，每次重新构建 Windows x64 Mono Player。另以全新工程冷导入候选。表内为通过数。

| 轮次 | Demo | EditMode | PlayMode | Editor 冒烟 | Player 冒烟 | Editor / Player 启动 | 11 阶段及 D3D11 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 基线 | 88bc51b | 319 | 15 | 254 | 253 | 90 / 90 | 通过 |
| 升级 | ff560df | 323 | 15 | 255 | 254 | 90 / 90 | 通过 |
| 回退 | 88bc51b | 319 | 15 | 254 | 253 | 90 / 90 | 通过 |
| 再升级 | ff560df | 323 | 15 | 255 | 254 | 90 / 90 | 通过 |

四次安装快照相同，25 个框架包、237 个源码与清单文件、15 条内部依赖均无差异。按 LF 规范化的锁 SHA-256 为 `318dd0476652553ffeef36cfc5547ff5e0a1cd0073531ab9a37d60ea3fd51c51`。

54 项 CI 工具测试通过。再升级后的同一 Player 通过重启结算、相机与移动、追逐、音频和场景生命周期专项。Android ARM64 IL2CPP 开发包通过签名、内容及 SHA-256 回读，摘要为 `9e487bb484fd480979915ac7304e0d1f9815a0df1bbd407ef345bcf4a34762ac`，真机状态 `NotRun`。

[推送后 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52213851236) 的桌面 11 阶段、D3D11 和五项 Player 专项通过。Editor 和 Player 的手动重试分别耗时 7 ms 与 1 ms，各增加一次请求。Android 开发包检查通过。上传日志中的 SHA-256 与 GitHub 归档记录一致，八份报告的文件摘要见机器记录。

## 失败记录与放行范围

- 早期对照 `8c17451` 在并发负载下先后遇到 Player 热更新第 107 项后等待超时、Editor 下载 v3 Bundle 超时。原版从头复跑通过 11 阶段与 D3D11。另一次诊断构建停在文件替换，重新构建后才开始计数。
- 本轮首次升级通过 Editor HTTP 检查后，Editor 启动测试的大厅释放后清理断言失败。同一日志另有 Unity 搜索索引越界，未能证明因果。保留失败报告，验收从头复跑，未放宽清理条件。复跑与再升级时该断言均通过。
- 回退初次在热更新登录阶段出现 Curl 56 和 `Missing held login`，尚未执行到 503。第二次在 `ReleasePublisher.ReplaceCurrent` 替换文件时失败，未生成 Player。第三次从第一阶段重新执行通过。两份失败记录均未算入通过数。
- 回退会恢复旧的 1.5 秒读取限制及误报行为。保留[四个请求分片及截断测试](https://github.com/gonglei007/GGFramework-Demo/blob/ff560df02e93429ef3ce6c1fc6db61d9af1e85c7/unity_project/Assets/FrameworkShowcase/Tests/Editor/ShowcaseHttpTests.cs)，后续若有失败，先区分接入前耗时、读写错误与客户端回调。[后续登录、替换与清理复验](startup-stability-verification.md)已记录受控故障与升级回退。
- 本轮不改变首批包正式发布准备度。[剩余放行项](stability-verification.md#剩余放行项)包括 R4 签核、GGUI 实体键鼠及 R5 公开分发复验。Android 真机与真实渠道 SDK 证据另列。
