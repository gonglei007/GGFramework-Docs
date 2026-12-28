# 项目里程碑、优先任务和验收条件

## 当前功能迭代

**[I3-03 退出与旧回调隔离](feature-iterations.md#i3-联机恢复)桌面通过，Android 真机待验**。I1 和 I2 已完成。[I3-01 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51083158782)通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 54/54，其中[联机恢复 12/12](https://github.com/gonglei007/GGFramework-Demo/blob/31760b04bfd52ba7d05302396c042c6f93fb1766/documents/showcase-verification.md#i3-01-联机恢复)，覆盖前台与断线合并、按需重连、恢复订阅和补拉。

[I3-02 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/documents/showcase-verification.md#i3-02-联机故障注入)与[远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51102824866)均通过 11/11 阶段，Editor 和 Windows Player 启动与运行期各 64/64。[新增 10 项断言](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#i3-02-联机故障注入)在两端均通过，覆盖双断线、单次刷新、单份订阅、有限重试和登录、模拟支付不自动重放。[Android APK 构建与签名检查](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#android-apk-构建检查)通过，未运行真机测试。

[I3-03 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/showcase-verification.md#i3-03-重连等待与旧回调隔离)与 [53d2de2 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51204849183)均通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 74/74，含[重连等待各 10/10](https://github.com/gonglei007/GGFramework-Demo/blob/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa/documents/showcase-verification.md#53d2de2-远端验收)。[重连等待期间退出、登出或换号](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/client-startup-showcase.md#重连等待时退出或换号)后，旧连接不能恢复会话，迟到的积分推送不影响新账号。

[补拉交接](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md#i3-03-重连中结束会话)在订阅恢复后暂扣回复，再执行登出、换号或重复关闭。[主线回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51209012676/job/158171391432)两端启动各 82/82，包含原有的 10 条重试等待检查和新增的 8 条补拉交接检查。Android 构建成功，两项真机验证仍待执行。

[7da04fa 远端复核](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51244664774)通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 82/82，[重连等待 10 项和补拉交接 8 项](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#7da04fa-远端验收)在每端各通过一次。Android 开发包构建与签名检查通过，真机运行状态为 `NotRun`。

[c3eb8f4 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51249858397)通过 11/11 阶段。Editor 和 Windows Player 启动与运行期各 82/82，其中[重连等待各 10/10、补拉交接各 8/8](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-远端验收)。Android 开发包构建与签名检查通过，真机两项仍待验。

[ab1a179 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51258942925)通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 82/82，含[重连等待各 10/10、补拉交接各 8/8](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-远端验收)。Android 开发包检查通过，真机状态为 `NotRun`。

下一步在已授权的 Android 真机上分别验证[切后台和切网](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/android-regression.md#i3-03-真机切后台与切网)。当前 ADB 未发现设备。切网还需要非回环测试端点和实际断线证据。等待设备期间可先推进 [I4-01 清单差异与空间检查](feature-iterations.md#i4-跨启动更新)。

| 顺序 | 优先级 | 交付目标 | 主责 | 状态 |
| --- | --- | --- | --- | --- |
| [I1](feature-iterations.md#i1-资源生命周期) | P0 | 资源随页面、场景、账号退出而释放 | GGResource、Demo | [已完成 · 7/7](feature-iterations.md#i1-验收结论) |
| [I2](feature-iterations.md#i2-配置驱动) | P0 | 配置驱动商店，错误配置可回退 | GGData Config、Demo | [已完成](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/showcase-verification.md#ggdata-config-配置商店) |
| [I3](feature-iterations.md#i3-联机恢复) | P0 | 前后台、认证与长连接协同恢复 | GGClient、GGUser、GGNetwork、Demo | I3-01、I3-02 已完成，I3-03 桌面通过，真机两项待验 |
| [I4](feature-iterations.md#i4-跨启动更新) | P0 | 资源差异更新、中断续传与跨启动回退 | GGResource、GGNetwork、Demo | 待开始 |
| [I5](feature-iterations.md#i5-运行时诊断) | P1 | 运行时诊断与故障模拟 | GGDebug 提案、Demo | 待开始 |
| [I6](feature-iterations.md#i6-完整游戏样例) | P1 | 一款可从启动玩到结算的 2D 游戏样例 | Demo、GGData（存档） | 待开始 |

后续开发默认按表中顺序推进。每次完成一项，按[迭代规则](feature-iterations.md#迭代规则)更新下一项工作、状态和验收记录。新增需求先进入[候选清单](feature-iterations.md#候选清单)。[回到 Docs 首页](../README.md)

## 正式版与既定里程碑

以下优先级只用于原有里程碑验收和发布放行，可与功能迭代并行。两处涉及同一功能时复用验收记录。新增功能不改变原有完成度的分母。

**核对日期 2026-12-11。** 按功能与正式发布两套完成度拆解剩余里程碑。每项完成度仍按五个等权里程碑计算，下面的子任务用于验收里程碑。功能验收与发布放行分别记录。 [计分依据](project-status.md) · [正式版验收清单](release-acceptance-checklist.md)

- **P0** 首批三个包和对应 Demo / Docs 的放行路径。
- **P1** 可并行补齐的现有功能证据，以及下一批独立包的候选验收。
- **P2** 需要外部服务、设备、插件或范围决策的工作，以及下一批包的公开放行。

## 首批三个包

2026-12-28 · [HTTP 503 重试验收](http-retry-verification.md)已覆盖延迟、断连、并发与回退。[后续三项稳定性复验](startup-stability-verification.md)已通过。下一步按[剩余放行项](release-acceptance-checklist.md#首批剩余放行项)推进。并发导入和进程退出仍需跟踪。

2026-12-27 · [发布前稳定性复验](stability-verification.md)已覆盖机械盘启动、旧版退出确认、含音频的 Demo 组合与回退。首批仍需完成 [R4 签核单](first-wave-r4-signoff.md) 和 [正式分发复验](stability-verification.md#剩余放行项)。后续使用当前 11 阶段及相应 Player 专项，保留早期九阶段记录的原始范围。

Core 主包、GGNetwork Transport、GGUI UGUI/TMP 均已完成 R1 范围与基线、R2 候选验证、R3 构件与自动回归，正式发布准备度为 **60%（3/5）**。R4 人工放行完成后记为 **80%**。R5 完成实际分发物的公开入口回读与复验后记为 **100%**。当前使用本地 1.0.0 归档通过的九阶段回归，是 R3 的证据。Demo 的 UGUI 测试修正后续已合入公开提交 367e754，正式复验还需固定新的精确锁文件。 [首批分发验收](first-wave-1.0.0-distribution-verification.md) · [Demo 测试修正](https://github.com/gonglei007/GGFramework-Demo/blob/367e7544cbf82e1d897a0951f32b72a821f81ab6/unity_project/Assets/FrameworkShowcase/Tests/Editor/UguiShowcaseTests.cs)

2026-12-11 已按公开 Demo 提交 `367e754` 完成 A1–A4 的本地复验。R4 所需的人工决定和实体输入仍开放。 [P0 实测、冻结范围与待确认事项](first-wave-p0-recheck.md)

### P0 可直接推进

| 任务 | 验收条件 |
| --- | --- |
| A1 冻结交付基线 | 每包列出候选来源提交、包 ID、程序集、公开 API 清单、安装方式、Unity 核验版本和已知限制。核对原归档 SHA-256 与 Unity 解析锁，逐包形成可签署的范围草案。 |
| A2 整理随包文件和来源凭据 | 列出三包的源文件、作者或贡献来源、现有授权证据及缺项，准备 README、变更记录、迁移说明和许可证 / 第三方声明的归档位置。为 UGUI/TMP 区分本包文件与 Unity 提供的 UGUI、TMP 和字体资源。 |
| A3 核对下游依赖和回退路径 | 记录 HttpDNS、GGUser 的 GGNetwork 认证适配和 Channel SDK 三处版本声明、独立解析结果、Demo 的实际锁及上一组合的具体恢复步骤。准备保留旧最低版本与升级最低版本的影响说明。 |
| A4 准备实体输入夹具和回归入口 | 保留修复版图形 Player 的构建与锁文件来源，预填 Tab、Shift+Tab、Esc、鼠标确认的实测步骤。用独立临时输出验证 Demo 九阶段可重复启动，样例 Bundle 产物检查能发现缺文件。 |

### P0 需你确认或协调

请在 [首批三个包 R4 签核单](first-wave-r4-signoff.md)逐包记录 C1–C4 的决定和签署。

| 决定 | 验收条件 |
| --- | --- |
| C1 确定公开分发授权 | 请指定每包的权利确认人。由权利人确认源文件及贡献来源可分发的范围，并批准 LICENSE、适用的第三方声明以及随包文件。验收记录逐包登记批准人、受批准的源码与文件清单。 |
| C2 签署首发 API、维护责任与支持范围 | 逐包签署公开成员和兼容承诺，明确维护人、Unity 版本、目标平台、脚本后端与范围外配置。三个包的具体签署项见下表。 |
| C3 安排 GGUI 实体键鼠验收 | 请你或指定验收人使用修复版 Player 实测。Tab 的描边从关闭按钮移到 Yes，Shift+Tab 移回。Esc 显示 Cancel 并把焦点还给 Open dialog。重新打开后用鼠标点 Yes，结果显示 Yes。保留操作者、平台、Player 和锁文件哈希以及逐项结论。 [当前实测记录](ggui-physical-keyboard-mouse-verification.md) |
| C4 确认下游衔接及分发入口 | 为三处旧依赖声明决定保留最低版本或提升约束，并记录对应消费包的发布顺序。确认每个 1.0.0 的正式标签命名、分发入口与放行人。单包可分别签署，Demo 和 Docs 的首批组合发布以获批组合为准。 |

| 包 | C2 须确认的边界 | 最终包专项验收 |
| --- | --- | --- |
| Core 主包 | 基础运行时、代次令牌、缓存和请求准入、GZip 的公开 API。复核 Windows 下 Unity 2021.3.45f1 与 6000.3.13f1 的支持承诺。GGAudio、GGData 各自验收。 | 已确认的平台完成干净安装与 Player 回归。用 0.3.0 做升级回退，旧存档、场景和 Prefab 按候选基线保持兼容。 [Core RC.2](core-rc2-verification.md) |
| GGNetwork Transport | raw HTTP 请求与响应快照、流式文件下载、下载任务和宿主释放。诊断计数及 RawHttpResponse.Capture 的承诺范围须明确。复核 Unity 6000.3.13f1、Windows x64 Mono。 | HTTPS、重定向、超时、取消、临时文件清理和同路径互斥通过。用 0.1.0-preview.5 做升级回退，原目标文件受保护。 [Transport RC.1](transport-rc1-verification.md) |
| GGUI UGUI/TMP | 稳定的 UIHost 与窗口租约、页面栈、叠层及公开组件，确认 Unity 6000.3.13f1、Windows x64 Mono、Direct3D 11 和当前输入模式。完整工程 NGUI 按单独范围验收。 | 0.1.0-preview.4 的脚本 GUID、场景和 Prefab 保持兼容，多宿主和图形 UGUI 回归通过，并收齐 C3 的实体键鼠记录。 [UGUI/TMP RC.1](ugui-rc1-verification.md) |

### P0 确认后执行

| 任务 | 前置 | 验收条件 |
| --- | --- | --- |
| A5 形成最终三包并关闭 R4 | C1、C2、C4。UGUI/TMP 还需 C3 | 将批准的授权文件和说明纳入实际出口，逐包重建并解包，核对版本、文件清单、SHA-256、原有 GUID 和声明依赖。复核专项结果及适用的人工证据，留存签署记录。 |
| A6 正式分发与回读，关闭 R5 | 对应包 R4 完成，分发方案已确认 | 从正式入口在干净项目回读标签提交、安装包字节、SHA-256、UPM 源及解析结果。Demo 锁定这些正式构件，通过完整九阶段，归档实际依赖锁、报告、回退结果和负责人确认。构件字节变化后重新生成对应证据。 [Demo 回归契约](https://github.com/gonglei007/GGFramework-Demo/blob/367e7544cbf82e1d897a0951f32b72a821f81ab6/ci/unity-regression.json) |

## 其余项目和发布单元

Core 主包、Demo 和 Docs 的功能里程碑已按首页范围完成，相关剩余工作属于发布准备。Transport、UGUI/TMP 的首批放行按上节推进。以下项目保留各自的功能或后续包边界。

| 优先级 | 项目与里程碑 | 可推进的任务 | 验收条件 | 需要的确认 |
| --- | --- | --- | --- | --- |
| P0 | Demo R4、R5 | 固定获批的三个包与其余十个框架包，准备组合回退锁。复用已合入的焦点测试。 | 确认后的正式锁能在干净检出解析。Bundle、Edit Mode、Audio Play Mode、Editor 冒烟与生命周期、Player 构建、通用冒烟、图形 UGUI、Player 生命周期九阶段通过。从正式组合切回基线后核对锁、场景引用和读写数据。 | 维护人签署实际组合和支持口径。正式入口需等三个包可读。 |
| P0 | Docs R4、R5 | 准备仓库导航、版本矩阵、依赖图、验收清单和对应证据入口。 | 签署后按正式标签逐包更新版本、提交与最低 Unity 版本。逐条验证链接和锚点，README、架构图、矩阵及放行记录指向同一组证据。 | 采用已签署的 API、支持矩阵和已回读的版本信息。 |
| P1 | GGResource 剩余功能 | 编写资源获取句柄的最小宿主和与旧入口的接入用例。 | 获取与释放可配对，同资源多持有者隔离，失败或取消后的引用及底层资源可清理。记录句柄生命周期和原有调用路径的结果。 |
| P1 | GGResource R2、R3 | Groups、Native AssetBundles、Version Store 分别固定候选及依赖，用独立宿主补证。 | 每包都有安装、迁移及回退报告。Groups 验证共享释放，Native 验证依赖装卸，Version Store 验证校验失败和回退。归档包、SHA-256、解析锁和自动报告。 | 维护人确认各包首发的后端和支持矩阵。 |
| P1 | GGNetwork 后续包 R2、R3 | HttpDNS、WebSocket 分别补独立候选，沿用可复现回环服务。 | HttpDNS 关闭后有取消证据，同域合并、缓存 TTL 及原域回退可复现。WebSocket 覆盖握手、断线恢复和旧连接晚到事件。两包均有安装、迁移回退、包哈希、锁和报告。 | 维护人确认首发协议边界、平台和支持范围。 |
| P1 | GGUI 剩余功能 | 在完整工程用既有 NGUI Prefab 与资源来源做联合验收。 | 同一宿主完成加载、打开、切页、关闭与清理，序列化引用、资源释放和回调结果有记录。与 UGUI 独立包分别留证。 | 确认首批之外的完整工程支持范围。 |
| P1 | GGUser R2、R3 | 认证、GGNetwork 适配和渠道生命周期包先补独立宿主与固定候选回归。 | 清洁项目安装、升级与回退通过。认证刷新、并发 401、旧回调隔离、模拟支付和登出有逐包报告。归档 1.0.0 候选包、哈希、锁与适用测试。 | 维护人确认独立包正式支持的场景和平台。 |
| P1 | GGClient 剩余功能、R2、R3 | 选择真实产品宿主，接入启动阶段与资源清理。以 `0.1.0-preview.1` 为回退基线复验同一正式候选。 | 更新失败、取消后重试、迟到结果隔离及一次性交接有宿主报告，并记录场景加载失败和退出时的资源释放。归档干净安装、升级回退、独立 Player、SHA-256 和解析锁。 [预览证据与待验项](release-acceptance-checklist.md#后续包-ggclient-clientstartup) | 维护人确认目标宿主、支持矩阵和版本策略。 |
| P2 | GGNetwork 剩余功能 | 整理 BestHTTP 适配层和 EagleEye 的验证夹具。 | 用批准的插件版本与测试服务重跑正常请求、错误、超时和清理。记录限制及结果。 | 确认继续支持的插件版本，安排可用授权及真实 EagleEye 测试服务。 |
| P2 | GGUser 剩余功能 | 把原生渠道真机与支付沙箱、聚合生产网关与渠道适配拆成两条线。 | 真机跑登录、回调归属、登出、取消及支付沙箱的成功、失败与取消。网关验证认证、错误处理和对应渠道的端到端流程。 | 确认首发渠道、设备矩阵、沙箱凭据与生产网关交付责任。 |
| P2 | GGResource、GGNetwork 后续包、GGUser、GGClient R4、R5 | 按包准备授权、支持范围与发布说明，待各候选的 R2、R3 证据齐备再进入放行。 | 每个发布单元分别签署，正式入口可读，包版本、SHA-256、解析锁及实测记录能够对应。 | 由相应权利人和维护人批准授权、支持矩阵及发布。 |

更新方式以证据为准。任务完成后先登记构件、版本与验收结果，再更新对应的首页里程碑和百分比。 [候选证据记录](release-acceptance-checklist.md#候选证据记录)
