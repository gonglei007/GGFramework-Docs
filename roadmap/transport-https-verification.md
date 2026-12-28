# GGNetwork Transport 公网 HTTPS 超时复验

> 后续验证见[15 秒观察超期复验](transport-observer-verification.md)。Transport pre.2 修复已完成请求在通知缺失时持续挂起的问题。历史样本无法追溯定因，本页保留 pre.1 的实测结果。

2026-12-28 · **最终两条 Unity 线 × 两站点 × 两轮均通过。外部链路稳定性仍待跟踪。** 这轮把异常定位到连接建立阶段，并修正验收程序的归因和留证方式。未发现需要修改 Transport 运行时的证据。原始五次失败中有一次仍无法判定底层原因。

[原始五次失败](r4-preparation-verification.md#https-失败记录) · [逐轮数据和日志摘要](evidence/transport-https-timing.json) · [验收程序与复现命令](https://github.com/gonglei007/GGFramework-GGNetwork/tree/91d17301417432ebae8d5bf5d1733118ada7edc7/Tests~/TransportAcceptance) · [发布门槛](release-acceptance-checklist.md#首批剩余放行项)

使用 [R4 签前演练包](r4-preparation-verification.md#本轮验证了哪些字节) `1.0.0-pre.1`，SHA-256 为 `c83cca5072df11529da26bcf82665045359431e2bbd46bc179a78125610bdd22`。两条线各自核对原始 Player、诊断版和修订版的运行时 DLL 及反射清单，哈希一致。正式包仍待授权、重建和复验。

## 五次失败分别发生在哪里

| 原宿主 | 阶段与站点 | 回读结果 |
| --- | --- | --- |
| N63 · 6000.3.13f1 | preview.5 基线，example.com | 底层 curl 28，连接超时 12,001 ms |
| N63org · 6000.3.13f1 | 演练包升级，example.org | 底层 curl 28，连接超时 12,000 ms |
| N67 · 6000.7.0f1 | 演练包干净安装，example.com | 两次底层 curl 28，均为连接超时 12,001 ms |
| N67 · 6000.7.0f1 | 同一安装线，example.com | 15 秒观察窗口到期。没有对应的公网连接完成日志，不能认定为 DNS、代理、TLS、回调丢失或主线程停顿 |

原报告按宿主、阶段和摘要联合定位。相同错误可能产生相同结果文件，保留不同 Player 日志的摘要。旧程序在 HTTPS 之前故意触发一次 1 秒回环超时，已从公网计数中排除。

[RawHttpExchange](https://github.com/gonglei007/GGFramework-GGNetwork/blob/91d17301417432ebae8d5bf5d1733118ada7edc7/GGNetwork/Assets/Scripts/GGNetwork/HTTP/Raw/RawHttpExchange.cs) 在主线程进入 Begin，调用原生 SendWebRequest，完成时捕获响应并释放。[RawHttpRequest](https://github.com/gonglei007/GGFramework-GGNetwork/blob/91d17301417432ebae8d5bf5d1733118ada7edc7/GGNetwork/Assets/Scripts/GGNetwork/HTTP/Raw/RawHttpRequest.cs) 将 12 秒交给 Unity。原验收协程另有 15 秒观察上限，旧报告无法指明超时当时在途数、最后一帧间隔和释放情况。

## 怎样区分客户端与外部链路

1. **同一 Player 对照。** 最初 20 轮在相邻调用中向同一 URL 发起 Transport 和原生 UnityWebRequest，10 轮共同成功、10 轮共同连接超时。失败轮两条路径的完成观察相差最多 8 ms，最大轮询间隔 76 ms。每轮记录到一次 Transport 发送、主线程完成、一次释放、零在途。Unity 请求可能共用底层连接，不能把它们当作两个独立网络样本。
2. **独立进程对照。** 上述 10 轮超时中，经代理的 curl 4 次也超时。另 6 次按旧脚本设置 NO_PROXY 后，curl 直连成功。只有 curl 明确报告的路径可据此分类。旧脚本假定两种客户端会同时改路，容易把不同路径的差异误判为封装问题。
3. **同时启动两个 Player。** 同一版本、同一站点，一组继承环境，另一组只移除本次子进程的代理环境变量。在 example.org 的两组失败窗口内，四个 Player 进程均采到与本机代理端口的已建立连接。下表为同轮 curl 的分段对照。未改变系统代理，未采集流量内容或保存代理地址。连接采样只能证明进程当时连到了代理，无法追溯原有五次请求的逐包路径。

| Unity | 两个 Player 开始相差 | 两个 Transport 完成时间 | 经代理 curl | 直连 curl |
| --- | --- | --- | --- | --- |
| 6000.3.13f1 | 8 ms | 12,004 / 12,005 ms | 0.675 ms 连上代理，12,018 ms 超时 | 2,906 ms，200 |
| 6000.7.0f1 | 26 ms | 12,004 / 12,895 ms | 0.680 ms 连上代理，12,010 ms 超时 | 764 ms，200 |

两个代理请求的 `time_appconnect` 均为 0，未完成 HTTPS 握手。**优先排查本机代理到公网的连接路径。** 仍无法细分为代理自身、隧道、上游解析或站点链路。没有依据给业务请求加自动重试、延长超时或改变证书信任。

**保留反例。** 修订后 6000.3 的一次 example.com 请求在 7,189 ms 出现连接错误，Player 日志有 curl 35 连接重置，原生对照在 8,287 ms 收到 200。独立 curl 也在 7,274 ms 以 35 退出，握手未完成。该轮保留为待跟踪分歧。仅凭原生对照成功无法排除瞬时链路故障，也不足以断言所有客户端场景都正常。

## 修订与判定

[GGNetwork 91d1730](https://github.com/gonglei007/GGFramework-GGNetwork/commit/91d17301417432ebae8d5bf5d1733118ada7edc7) 只改包外验收工具、说明和 CI。产品包及 Demo 依赖锁保持不变。

- 先完成并单独保存 29 项回环检查，再用新客户端做一次公网 GET。任一轮失败仍返回非零，不自动换站或重试。默认继承网络配置，只给回环补例外。
- 记录单调时间、UTC、调用返回、主线程完成、最大轮询间隔、在途和释放数。区分观察超期与连接错误。`--curl` 并行启动独立进程，记录到各阶段的累计毫秒。`--paired` 另加原生 Unity 请求。对照成功不能覆盖 Transport 失败。
- 静默回环反例分别用 Transport 单请求和并排模式验证。最初反例期望三条连接，实测只收到两条，因此增加单请求检查。单独运行时每条线必须恰好一条连接，并排时另验 curl 直连。6000.3 和 6000.7 单请求分别在 12,409 和 12,039 ms 报连接错误。4/4 个反例均保留 29 项回环成功、整体失败、只释放一次且无残留。7 项判定测试已纳入 CI。

## 全部批次和回归

最初两站点、两种配置各跑六轮纯 curl，24/24 收到预期内容，最长 2.736 秒。后续仍复现超时。以下分母为 Player 运行次数。各批次条件不同，不能将最终 8/8 当作全天公网成功率。运行记录中的 `mode` 指子进程配置，只有 `curl.proxy` 表示 curl 实际报告的代理使用情况。`utcMs` 是开始时间，其余耗时相对各客户端发起时刻，单位为毫秒。`arrivalOffsetsMs` 为本机服务读到首字节相对于 Player 开始的偏移。

| 数据段 | 通过 | 覆盖 |
| --- | --- | --- |
| originalPlayer | 3/8 | 保留的两版原始 Player，5 次再次连接超时 |
| pairedBefore | 10/20 | 原顺序，加入原生与 curl 对照 |
| envOnly | 4/4 | 子进程移除代理环境变量，后面的同时段对照表明这不能保证 Unity 直连 |
| pairedAfter | 6/8 | 新顺序，example.org 4/4，example.com 2/4 |
| standard、comOnly | 4/4、5/6 | 无额外对照，分别测试两个站点。example.com 出现一次连接重置 |
| secondBatch | 4/8 | 按版本串行，6000.7 全过，随后 6000.3 连续四次连接超时 |
| simultaneous | 4/8 | 按站点交叉，两版 example.com 同时段均过，随后两版 example.org 均超时 |
| independent | **8/8** | 最终独立 curl 对照，固定每版本每站点两轮，保留原请求和观察上限 |

最终批次每轮 30/30。Transport 和独立 curl 均收到 200。Transport 使用默认信任、检查 Example Domain 正文，单次发送、主线程完成、只释放一次。计时如下。

| Unity | example.com 两轮 | example.org 两轮 |
| --- | --- | --- |
| 6000.3.13f1 | 1,093 / 8,166 ms | 6,743 / 5,649 ms |
| 6000.7.0f1 | 1,035 / 2,910 ms | 2,972 / 918 ms |

- GGNetwork 本地 EditMode 197/197，基线 a4f939a。[本轮推送 CI](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/52277521433) 单独验证提交后的工程。
- 下游独立工程 6000.3 通过 63/63，6000.7 通过 78/78。两条线各含 9 项 HttpClient 分段路径测试，锁未变。
- [Demo 09ae540](https://github.com/gonglei007/GGFramework-Demo/commit/09ae540587e616fdbe484326f3c84096d4715e83) 沿用三包演练锁，84 条依赖回读一致。完整回归 11/11，含 Editor 冒烟 261、Player 冒烟 260、UGUI 14、生命周期 44、启动 91。D3D11 和重启结算、移动、追逐、音频、生命周期、共享租约、渠道中断七项专项通过。并发构建时记录到慢导入退出等待，未跳过阶段。

**快照变动。** 回归进行期间 [Demo 70c0c9a](https://github.com/gonglei007/GGFramework-Demo/commit/70c0c9a92bdc5985938bddecbef84650eb84819b) 新增可选 CsAsync。原 84 条锁记录未变。与上一份 Docs 快照比较，[ResourceSystem.cs](https://github.com/gonglei007/GGFramework-Demo/blob/70c0c9a92bdc5985938bddecbef84650eb84819b/unity_project/Assets/ggsource/Scripts/Systems/ResourceSystem.cs#L10) 仅新增 Whilst 别名，仍绑定 [CsAsync.Legacy.Whilst](https://github.com/gonglei007/GGFramework-Demo/blob/70c0c9a92bdc5985938bddecbef84650eb84819b/unity_project/Assets/LocalPackages/CsAsync/Source/Whilst.cs#L4-L10)。据此更新[旧副本摘要](../architecture/source-copies.json)，源码归属不变。本页 11 阶段的结果只对应 09ae540。

正式验收仍须在批准的分发包和目标网络上复验。再次出现观察超期时保留 `timing.txt` 与 Player 日志，若独立对照稳定且仅 Transport 重复失败，再沿 Send、原生完成、主线程回调和释放逐步定位。三包仍为 R3，授权、签署及 GGUI 实体输入状态不变。
