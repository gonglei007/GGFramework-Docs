# 首批三包 R4 签前复验

> 后续验证见[15 秒观察超期复验](transport-observer-verification.md)。Transport pre.2 修复已完成请求在通知缺失时持续挂起的问题。历史样本无法追溯定因，本页保留 pre.1 的实测结果。

2026-12-28 · **技术演练通过，外部 HTTPS 有重试。三包仍为 R3（60%）。** 本轮只生成本地演练包。未加入未经确认的许可或署名，未修改预览标签、正式版本号、下游清单或 Demo 主线锁，未公开分发。

[11 项决策及签署栏](first-wave-r4-signoff.md) · [正式验收清单](release-acceptance-checklist.md#首批剩余放行项) · [剩余任务](project-milestone-backlog.md#首批三个包) · [逐文件清单、锁与报告摘要](evidence/r4-preparation/results.json)

## 本轮验证了哪些字节

| 包与源码提交 | 本地版本 | 文件 / GUID | 演练包 SHA-256 |
| --- | --- | --- | --- |
| [Core f56685f](https://github.com/gonglei007/GGFramework-Core/commit/f56685fcf2b640893acf2e7f18a7168a40e51ead) | 1.0.0-pre.2 | 74 / 36 | `b298fb7aa3b24833bb7bfd21f40194062ec6401092931a9d1fdc954b125c6c8f` |
| [Transport a4f939a](https://github.com/gonglei007/GGFramework-GGNetwork/commit/a4f939ad0f520a99e5339b7f51752322c0f0d0bf) | 1.0.0-pre.1 | 24 / 13 | `c83cca5072df11529da26bcf82665045359431e2bbd46bc179a78125610bdd22` |
| [UGUI/TMP 74a885e](https://github.com/gonglei007/GGFramework-GGUI/commit/74a885eabe8e0bab270341920151d78f16165253) | 1.0.0-pre.1 | 79 / 44 | `17d5b52e518a6e7bfefd5a6f736924b77ee91a909319fc86aec075971dff6540` |

按 `packages` 的文件清单及源路径从三个提交重建，177 个文件与三份压缩包摘要均吻合。三包保留原运行时代码和程序集。Core 不声明外部包依赖，Transport 仅声明 UnityWebRequest 1.0.0，UGUI/TMP 声明 UGUI 2.0.0 和 Animation 1.0.0。

- **Core** 修复独立包内指向包外的文档链接，补充迁移和回退。第一次试装的 pre.1 有失效链接，修订后改用 pre.2 重验。两项代次竞争测试用有界等待兼容 2021.3，测试异常和超时均使测试失败。
- **Transport、GGUI** 相对各自的 preview.6 导出，改动限于 README、演练版清单及新增的 CHANGELOG 和元数据。原 12、43 份元数据内容保持一致。GGUI 安装示例指回 preview.6，并说明显式 UIHost 和 Prefab 迁移。
- **待授权** 按[各包边界](first-wave-r4-signoff.md#c1-随包许可与授权)逐项核实权利归属及再分发凭据。正式包根目录待补批准的 LICENSE.md、必要的第三方声明、对应元数据和 package.json 的 license。保留 README、CHANGELOG。外部 SDK、字体、宿主 Prefab 不随本次演练包交付。

## API 兼容性

各包在下表所列 Unity 版本间的原始反射清单一致。对照历史 RC，按声明类型、签名和重载次数比较。类型本身也计作一条声明。反射差异仅说明可见成员变化，稳定承诺仍按 [A1–A3](first-wave-r4-signoff.md#c2-首发-api-与支持范围)确认。

| 本轮快照 | 旧基线 | 类型数 | 成员变化与接入要求 |
| --- | --- | --- | --- |
| [Core](evidence/r4-preparation/Core-api.txt) | [rc.2](evidence/core-1.0.0-rc.2-api.txt) | 19 | 无增删。旧宿主回退时一起撤回新 API 调用。 |
| [Transport](evidence/r4-preparation/GGNetwork-api.txt) | [rc.1](evidence/transport-1.0.0-rc.1-api.txt) | 6 → 8 | 新增 RangeTransport、TransferFailure 和 7 个成员，无删除。使用分段传输的 GGHotUpdate 不能单独将 Transport 降到 preview.5。 |
| [UGUI/TMP](evidence/r4-preparation/GGUI-api.txt) | [rc.1](evidence/ugui-1.0.0-rc.1-api.txt) | 40 | 独立包少了 `UIImplementationResolver.LegacyDefault`。旧源码直接引用该成员会编译失败，改为显式父 UIHost 后再升级。Prefab 可加载不代表旧源码兼容。 |

## 独立宿主与回退

Windows 编辑器，Windows x64 Mono Player。`independent` 按宿主保存版本、报告和锁摘要。迁移均从旧版进入表中演练包，再回到旧版。每组回退锁与初始锁哈希一致，三步场景和资源指纹一致。

| 包 | Unity 版本 | 干净安装与 Player | 旧版迁移 |
| --- | --- | --- | --- |
| Core | 2021.3.45f1、6000.3.13f1、6000.7.0f1 | 每条线 EditMode 115/115，Player 两轮各 20 项 | 0.3.0，编辑器复验旧数据、场景和 Prefab。干净安装 Player 另验 GZip、代次、预算、队列及迟到结果。 |
| Transport | 6000.3.13f1、6000.7.0f1 | 每条线 Player 两轮各 30 项通过，另有下述超时 | preview.5，三步各跑 Player。验证请求快照、取消、超时、路径互斥、503 保护旧文件、重试取消和回调线程。 |
| UGUI/TMP | 6000.3.13f1、6000.7.0f1 | 每条线 D3D11 Player 两轮各 52 项，UGUI 分别解析为 2.0.0、2.7.0 | 两条线均用 preview.4，6000.7 另用 preview.6。三步各跑 52 项，复查序列化引用、TMP、双 Canvas 共享 EventSystem、模态焦点、租约和切场。 |

GGUI 另外在两个全新宿主直接引用演练包，用[原有 UIHostProbe](https://github.com/gonglei007/GGFramework-GGUI/blob/74a885eabe8e0bab270341920151d78f16165253/GGUI/Assets/Tests/UIHostProbe.cs)交叉测试接管或借用、初始化抛错或销毁，各 4/4。覆盖重入拒绝、存活宿主重试、清理次数及另一宿主不受影响，摘要见 `ownership`。**实体键鼠仍待验**，自动调用焦点逻辑、射线检测和派发点击无法代替 [C3 四项](first-wave-r4-signoff.md#c3-ggui-实体键鼠待验)。

### HTTPS 失败记录

UnityWebRequest 的公网检查有 **5 次超时**。6000.3 旧版起点和 6000.7 干净安装访问 `example.com` 分别失败 1、3 次。6000.3 迁移改用 `example.org` 重新开始，升级阶段仍超时 1 次，同一 Player 重试通过后完成回退。6000.7 干净安装用同一 Player 改测 `example.org` 连续两轮通过。保留默认信任校验、12 秒请求及 15 秒观察限时，成功要求 200 和预期正文。`httpsFailures` 保留失败宿主、阶段、状态和报告摘要。外部链路波动原因尚未确定，正式验收须保留首次失败并复查。HttpClient 分段路径单独测试。

## 下游与 Demo

以[框架清单](../architecture/framework-architecture.json)选取直接消费者及其依赖，按 `consumers.sources` 中的提交取包。两个独立测试工程由宿主指定 Core 和 Transport 演练包，其他包来自固定源码，未改 D1–D3 的版本下限。验证范围是显式安装和调用，自动传递解析仍待正式入口验证。

| 下游 EditMode | 6000.3.13f1 | 6000.7.0f1 |
| --- | --- | --- |
| GGResource Groups / Loading | 20 / 5 | 20 / 5 |
| GGClient Runtime / GGRendering Effects / GGUser Channels | 16 / 6 / 7 | 16 / 6 / 7 |
| GGClient Startup / GGResource Versioning | 未纳入 | 12 / 3 |
| RangeTransport 专项 | 9 | 9 |
| **合计** | **63/63** | **78/78** |

- **分段下载**　[9 项测试](../tools/first-wave/RangeCases.cs)覆盖 206 续写、200 覆盖、错位 206、416、429/503 的 Retry-After、超时、主动取消、默认 HTTPS。前八项可用[回环服务](../tools/first-wave/range_server.py)复测。启动服务，将它打印的 `R4_HTTP` 传入 Unity 进程，在引用 GGFramework.GGNetwork.Runtime 的 EditMode 测试程序集加入用例。最后一项访问 example.org。
- **D1–D3**　Demo Player 中 HttpDNS 验证并发合并、TTL、原域回退、取消和迟到结果。Auth GGNetwork 验证并发 401 共用一次刷新、拒绝后重新登录、登出后迟到刷新失效。Channels 经 Session 接入 Core，覆盖模拟登录失败及重试、支付成功/失败/取消、登出及重新登录。未连接真实渠道 SDK。
- **其他消费**　GGResource Loading 在独立工程实测，Demo 未安装该包。GGHotUpdate 在 6000.7 工程编译，Demo 验证服务端忽略 Range、区间不符后重试、并发取消与会话截止时间。

隔离 [Demo 2f7206e](https://github.com/gonglei007/GGFramework-Demo/blob/2f7206ed1f9b4910c24d08a093508dea06e01c24/unity_project/Packages/packages-lock.json) 固定 Unity 6000.7.0f1。84 条解析记录中 25 个框架包，仅改三处包来源。`demo.lockSha256` 保留原始哈希，`lockLfSha256` 另存统一 LF 的结果。

| 轮次 | 实测范围 |
| --- | --- |
| baseline · 预览 | 冷导入并核对原锁。Core preview.3、Transport 与 GGUI preview.6。 |
| up · 演练包 | 读回三包及缓存文件。11/11 阶段通过，含 EditMode 主报告 326、音频 15、编辑器冒烟 261、Player 冒烟 260、UGUI 14、生命周期 44、启动 91。D3D11 性能及重启结算、移动、追逐、音频、场景生命周期、共享租约六项专项通过。 |
| rollback · 预览 | 重新导入，84 条依赖完全还原。原始字节仅相差 CRLF 和 LF。 |
| again · 演练包 | 重新导入并回读三包，锁与 up 逐字节一致。 |

本轮只在 up 跑完整回归。[正式 R4 与 R5](release-acceptance-checklist.md#组合演练与-r5-公开回读)仍需分别以最终包和公开下载件完成四轮全量演练。未据此增加平台承诺。

### 追加验证渠道会话隔离

演练期间 Demo 合入 [09ae540](https://github.com/gonglei007/GGFramework-Demo/commit/09ae540587e616fdbe484326f3c84096d4715e83)。预览清单和锁未变。在原隔离工程用同一套演练包重建 Windows Player，锁与 up 逐字节一致。D3D11 性能、原六项及新增[渠道专项](https://github.com/gonglei007/GGFramework-Demo/blob/09ae540587e616fdbe484326f3c84096d4715e83/documents/player-middleware.md)均通过，详见 `supplement`。本次追加只跑 Player，11 阶段结果归属 2f7206e。

| 销毁旧宿主时机 | 工作线程投递 / 主线程处理 | 新会话初始化 / 登录 | 销毁 / 释放 / 排队残留 |
| --- | --- | --- | --- |
| 初始化中 | 4 / 4 | 2 / 1 | 2 / 2 / 0 |
| 登录中 | 5 / 5 | 2 / 1 | 2 / 2 / 0 |

模拟插件的旧回调、重试前的成功通知和重复登录结果均未覆盖新会话。真实渠道和设备行为仍待单独验证。

## 复核与后续

在 Docs 根目录运行以下命令。第二条要求三个同级仓库保留表中的提交，输出目录须尚不存在。使用 Python 3.12.14、zlib 1.3.2，归档输入统一 LF、固定排序及时间。压缩库版本可能影响整包字节。

```sh
python tools/check_first_wave.py
python tools/check_first_wave.py --sources .. --rebuild ../r4-local-rebuild
python tools/check_first_wave.py --archives ../r4-local-rebuild
```

[校验脚本](../tools/check_first_wave.py)默认核对已保存的反射快照差异、宿主记录、下游计数及演练锁。可选重建校验实际提交与文件。原始日志、Player 和未授权归档未提交。静态核验不会重新执行 Unity。

本轮提交的远端单仓 EditMode 作业均通过，见 [Core](https://github.com/gonglei007/GGFramework-Core/actions/runs/52267196239)、[GGNetwork](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/52267212136)、[GGUI](https://github.com/gonglei007/GGFramework-GGUI/actions/runs/52267229778)。这三项检查覆盖各自仓库主线，独立归档的验证以上表为准。

下一步按 [L、A、D、P 共 11 项](first-wave-r4-signoff.md#11-项待决策事项)逐包确认。建议 Core → Transport → GGUI。批准后重建并重测，GGUI 另补实体操作。授权依据、维护人和签署信息均待确认。
