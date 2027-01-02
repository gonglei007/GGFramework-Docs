# 项目里程碑、优先任务和验收条件

## 当前功能迭代

**[I6-02 双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/a3ed6f8d14b58adec6860ce454d7d92d89d5fc18/documents/showcase-verification.md#i6-02-星轨续玩)通过**。星轨挑战离线跨进程读档、联机断线续玩、换号及 8 轮资源和订阅回收已验证。裁剪诊断模块后 Editor 和 Windows 开发版均能完成对局。

**I6-01 [星轨挑战](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/star-flight.md)桌面通过**。默认启动进入晴空港，三关可玩，超时可重试，通关结算保存最高分。[双端验收](https://github.com/gonglei007/GGFramework-Demo/blob/b8c668f858f0410cffe8fc3876735fb3c79a210d/documents/showcase-verification.md#i6-01-星轨挑战)包含同进程重新读取进度。

**[I5-02 故障演练](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/runtime-diagnostics.md#开发版故障演练)桌面通过**。离线注入超时或缺失，联机模拟断线、Token 过期和资料 503。[验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/084153fa8062b70e949b1b235c518cc968090d18/documents/showcase-verification.md#i5-02-故障注入)覆盖重试、释放、关闭后旧结果隔离和 Windows 正式版入口检查。

**[I5-01 运行诊断](https://github.com/gonglei007/GGFramework-Demo/blob/cfa1e5d69b392711d9bb7f333d195b098cdacbde/documents/runtime-diagnostics.md)桌面通过**。启动页与大厅共用只读面板。冻结时资源可正常释放，关闭、换号和退出清空快照。[独立克隆记录](https://github.com/gonglei007/GGFramework-Demo/blob/cfa1e5d69b392711d9bb7f333d195b098cdacbde/documents/showcase-verification.md#i5-01-运行诊断)。

**[I4 跨启动更新](feature-iterations.md#i4-跨启动更新)桌面通过**。[I4-03 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/e4a82f72246e7787a24a2bf5e6051b647531b2f3/documents/showcase-verification.md#i4-03-资源与商店同版)验证 I2 商店与资源共同激活和回退。Android 真机低存储、激活时强杀和重开仍待验。

**[I3-03 退出与旧回调隔离](feature-iterations.md#i3-联机恢复)桌面通过，Android 真机待验**。I1 和 I2 已完成。[I3-01 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51083158782)通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 54/54，其中[联机恢复 12/12](https://github.com/gonglei007/GGFramework-Demo/blob/31760b04bfd52ba7d05302396c042c6f93fb1766/documents/showcase-verification.md#i3-01-联机恢复)，覆盖前台与断线合并、按需重连、恢复订阅和补拉。

[I3-02 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/2e358e6d9c459e89c8763ac56dadbce2eab36f44/documents/showcase-verification.md#i3-02-联机故障注入)与[远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51102824866)均通过 11/11 阶段，Editor 和 Windows Player 启动与运行期各 64/64。[新增 10 项断言](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#i3-02-联机故障注入)在两端均通过，覆盖双断线、单次刷新、单份订阅、有限重试和登录、模拟支付不自动重放。[Android APK 构建与签名检查](https://github.com/gonglei007/GGFramework-Demo/blob/a79ec0435f904d2efe5d4a5fd3552c06486593c1/documents/showcase-verification.md#android-apk-构建检查)通过，未运行真机测试。

[I3-03 独立克隆](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/showcase-verification.md#i3-03-重连等待与旧回调隔离)与 [53d2de2 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51204849183)均通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 74/74，含[重连等待各 10/10](https://github.com/gonglei007/GGFramework-Demo/blob/7da04fa2cc3a9b7a28f3193340b33fc951fb6caa/documents/showcase-verification.md#53d2de2-远端验收)。[重连等待期间退出、登出或换号](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/client-startup-showcase.md#重连等待时退出或换号)后，旧连接不能恢复会话，迟到的积分推送不影响新账号。

[补拉交接](https://github.com/gonglei007/GGFramework-Demo/blob/1f1cebaad8d26ae00b20ff2c9ea97376d111b9bf/documents/cross-module-regression.md#i3-03-重连中结束会话)在订阅恢复后暂扣回复，再执行登出、换号或重复关闭。[主线回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51209012676/job/158171391432)两端启动各 82/82，包含原有的 10 条重试等待检查和新增的 8 条补拉交接检查。Android 构建成功，两项真机验证仍待执行。

[7da04fa 远端复核](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51244664774)通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 82/82，[重连等待 10 项和补拉交接 8 项](https://github.com/gonglei007/GGFramework-Demo/blob/c3eb8f48a61caed139932073ba51cc1b4c7201d2/documents/showcase-verification.md#7da04fa-远端验收)在每端各通过一次。Android 开发包构建与签名检查通过，真机运行状态为 `NotRun`。

[c3eb8f4 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51249858397)通过 11/11 阶段。Editor 和 Windows Player 启动与运行期各 82/82，其中[重连等待各 10/10、补拉交接各 8/8](https://github.com/gonglei007/GGFramework-Demo/blob/ab1a1791ede179f01b1f2b8a57ed0b873512b978/documents/showcase-verification.md#c3eb8f4-远端验收)。Android 开发包构建与签名检查通过，真机两项仍待验。

[ab1a179 远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51258942925)通过 11/11 阶段。Editor 与 Windows Player 启动与运行期各 82/82，含[重连等待各 10/10、补拉交接各 8/8](https://github.com/gonglei007/GGFramework-Demo/blob/2e3f848863102d3d4c0c1054935abf6bbf57cb8a/documents/showcase-verification.md#ab1a179-远端验收)。Android 开发包检查通过，真机状态为 `NotRun`。

下一步在已授权的 Android 真机上分别验证[切后台和切网](https://github.com/gonglei007/GGFramework-Demo/blob/53d2de22c78bb150b42582d5202a8e440506d917/documents/android-regression.md#i3-03-真机切后台与切网)。当前 ADB 未发现设备。切网还需要非回环测试端点和实际断线证据。[I6-02](feature-iterations.md#i6-完整游戏样例) 的回环测试不计入真机验收。

| 顺序 | 优先级 | 交付目标 | 主责 | 状态 |
| --- | --- | --- | --- | --- |
| [I1](feature-iterations.md#i1-资源生命周期) | P0 | 资源随页面、场景、账号退出而释放 | GGResource、Demo | [已完成 · 7/7](feature-iterations.md#i1-验收结论) |
| [I2](feature-iterations.md#i2-配置驱动) | P0 | 配置驱动商店，错误配置可回退 | GGData Config、Demo | [已完成](https://github.com/gonglei007/GGFramework-Demo/blob/1e2bd5db7ec4d8ec441646ac5b40fa1c0960bc1c/documents/showcase-verification.md#ggdata-config-配置商店) |
| [I3](feature-iterations.md#i3-联机恢复) | P0 | 前后台、认证与长连接协同恢复 | GGClient、GGUser、GGNetwork、Demo | I3-01、I3-02 已完成，I3-03 桌面通过，真机两项待验 |
| [I4](feature-iterations.md#i4-跨启动更新) | P0 | 资源差异更新、中断续传与跨启动回退 | GGResource、GGNetwork、Demo | [I4-01](https://github.com/gonglei007/GGFramework-Demo/blob/3c0ee29544e5a6bbe542e526439bd9a177f12d39/documents/showcase-verification.md#i4-01-下载计划与空间预算)、I4-02 和 [I4-03](https://github.com/gonglei007/GGFramework-Demo/blob/e4a82f72246e7787a24a2bf5e6051b647531b2f3/documents/showcase-verification.md#i4-03-资源与商店同版) 桌面通过，真机待验 |
| [I5](feature-iterations.md#i5-运行时诊断) | P1 | 运行时诊断与故障模拟 | Demo、GGDebug 提案 | I5-01、I5-02 桌面通过 |
| [I6](feature-iterations.md#i6-完整游戏样例) | P1 | 一款可从启动玩到结算的 2D 游戏样例 | Demo、GGClient、GGData、GGResource、GGUI、GGRendering、GGAudio | I6-01、I6-02 桌面通过 |

后续开发默认按表中顺序推进。每次完成一项，按[迭代规则](feature-iterations.md#迭代规则)更新下一项工作、状态和验收记录。新增需求先进入[候选清单](feature-iterations.md#候选清单)。[回到 Docs 首页](../README.md)

[preview.12 验收矩阵](../architecture/dependency-graph.md#gghotupdate-运行时验收)汇总了 GGResource 包级测试、Demo 远端回归与 Windows Player 补验。Android 三种 APK 的静态检查通过，真机待验项保留。

## 正式版与既定里程碑

以下优先级只用于原有里程碑验收和发布放行，可与功能迭代并行。两处涉及同一功能时复用验收记录。新增功能不改变原有完成度的分母。

**首批放行任务更新于 2027-01-02。** 按功能与正式发布两套完成度拆解剩余里程碑。每项完成度仍按五个等权里程碑计算，下面的子任务用于验收里程碑。功能验收与发布放行分别记录。 [计分依据](project-status.md) · [正式版验收清单](release-acceptance-checklist.md)

- **P0** 首批三个包和对应 Demo / Docs 的放行路径。
- **P1** 可并行补齐的现有功能证据，以及下一批独立包的候选验收。
- **P2** 需要外部服务、设备、插件或范围决策的工作，以及下一批包的公开放行。

## 首批三个包

**Core → GGNetwork Transport → GGUI UGUI/TMP** 是已确认的逐包放行顺序。三包当前均为 **R3（60%）**，逐包完成 R4 签署后记 80%，R5 公开复验及放行后记 100%。[路线图](stable-release-roadmap.md) · [签核单](first-wave-r4-signoff.md) · [验收清单](release-acceptance-checklist.md#首批剩余放行项)

[12 月 11 日 P0](first-wave-p0-recheck.md)记录旧归档与九阶段结果。[发布前稳定性](stability-verification.md)、[HTTP 503 重试](http-retry-verification.md)及[登录、替换和清理](startup-stability-verification.md)已在预览组合上复验。七轮 77 个通过阶段没有切换三包版本。以下按新签核单编号推进。

### P0 可直接推进

**[许可与再分发专项](feature-iterations.md#许可与再分发专项)**　LIC-01 已完成[逐仓初审](license-audit.md)。LIC-02 已完成[四仓商业插件调用审查](lic-02-plugin-migration.md)。下一步在独立克隆中先验证 Demo 移出 DOTween Pro 配套件与旧 Build Report 安装包，GGNetwork 移出 CodeStage 和 Best HTTP 空目录元数据。普通版 DOTween、NGUI 和 Loxodon 保留现有兼容路径，按[第三批方案](lic-02-plugin-migration.md#第三批保留兼容能力并拆分)隔离。LIC-03 并行核实授权。首批另追溯 Core 业务项目迁入的四组类与测试、Transport 驱动与分段下载、UGUI 适配和扩展边界。

**当前进度**　[Demo 39b91e4](https://github.com/gonglei007/GGFramework-Demo/blob/39b91e4ea83134ad473638748e47119bac0cbc1c/unity_project/Packages/packages-lock.json) 使用预览包。[远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567) 及[本地回读](gameview-startup-memory.md)通过，十轮慢盘并发耐久 0/10、GGUI 实体键鼠均待验。授权与签署信息待确认。

优先准备三份导出白名单、逐成员 API 对照、独立宿主及[12 条下游复验](first-wave-r4-signoff.md#直接消费关系)用例。先核对环境与回退基线，不提前创建正式标签。下表的[两组四轮](wave-rehearsal.md)和[历史十轮](p0-endurance.md)仅覆盖当时版本。

| 签前任务 | 本轮结果 | 后续触发条件与验收 |
| --- | --- | --- |
| 统一基线 | 39b91e4，GGHotUpdate preview.16。保留三包预览标签。 | 复核 95 项锁、38 包架构及 7 + 4 + 1 条直接消费关系。三包范围排除 Memory，消费路径仍需测试。 |
| 双路径与文件提交 | Raw、HttpClient 公网各 40/40，受控漏通知 20/20，三组中断恢复通过。 | 目标网络变更时复跑原矩阵。保留所有失败样本、原生请求和本机对照。历史超期仍未归因。 |
| 升级与回退 | 两组各 44 阶段，8 份性能报告，末轮分别 10、11 项专项。 | 批准件和公开下载件分别复验。要求 C 与 A、D 与 B 的清单和解析锁分别一致。 |
| 历史慢盘并发 | [88323bb](https://github.com/gonglei007/GGFramework-Demo/commit/88323bbb05203fcc1636935c0ed07f1ff7a27f8e) 空 Library 后与三包程序集编译并发连续 10 轮通过，每轮 272 项和 23 条计时。 | 依赖或编译参数变化后复验。同轮必须覆盖三个包，退出检查完成且锁不变。 |
| 历史 Android 整包并发 | [9023cce](https://github.com/gonglei007/GGFramework-Demo/commit/9023cced93db988115d2fe1910628b78084a8b37) 连续 10 轮通过，逐轮与完整构建重叠，ARM64 编译峰值 2。 | 修改并发上限或构建环境后，复验十轮、构件、轨迹、锁和内存余量。真机测试另列。 |
| 偶发超时追踪 | 已增加登录、资料请求、续期与重放时序，校验拒绝状态。先前无包 Player 失败原因不明。 | 下次失败保留脱敏断言类别、回调时序与帧间隔。继续核查旧表单、结算、冷导入及相机逐帧状态，禁止拼接通过轮次。 |
| 冷导入与长帧 | [启动与内存复验](gameview-startup-memory.md)定位到菜单注册的同步读，另有主线程等待调页。preview.16 本地候选双路径及 [39b91e4 合并版 CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567) 通过，第二次更新 37 / 44 ms。空库首试 3,275 秒，仅余 25 秒。 | 复验受控冷盘窗口，保留入场和业务期限。再现时同步采集 Paint 首个子标记前的原生栈、线程调度与磁盘事件，区分启动索引、页调入和脚本热点。 |
| 指定整包配对 | [2d4e58b 三包记录](evidence/gameview-2d4e58b.json)已核验三个 ARM64 APK。60 次匹配指定原生编译，最高 8,083 MiB。0/10 待验。 | 独占机器，每轮同一 Android 编译中连续两次至少 8,192 MiB、磁盘队列 ≤ 5、无其他 Runner。连续十轮逐轮核对实际重叠、同版 Editor 全断言（本次 305 项）、23 条计时、登录、锁和退出。 |
| 共享构建机容量 | [中间版第五包](evidence/gameview-9dbadb0.json)曾因 LLVM 内存不足失败。已限制预导入 Git 缓冲，增加 Runner 互斥和编译前复查。最新独立配对窗口低至 249 MiB，冷导入另见 10 MiB。 | 将其他启动入口也纳入调度，或用独占机器。每包导入前后连续两次 ≥ 9 GiB，无其他 Unity 或 Runner。持续观察提交峰值与进程归属，完整组不得缺测。 |
| 逐包校验 | 177 个文件、93 个 GUID、67 个公开类型已核对，工具加入自动检查。 | 取得公开分发授权后重建归档，回读 MIT 正文、版权行、适用的第三方声明、元数据及版本。 |

### P0 需你确认或协调

[14 项决策记录](first-wave-r4-signoff.md#14-项决策记录)已完成 **14/14 项方案选择**。L1–L3 均选 A（MIT），版权主体均选 A3（暂缓填写）。下一步逐包补齐[授权凭据](first-wave-r4-signoff.md#c1-随包许可与授权)和签署信息。

| 事项 | 待办与验收条件 |
| --- | --- |
| L1–L3 · 权属与授权 | 版权主体、年份、贡献授权依据和公开分发授权待确认。逐包登记完整版权行及可再分发凭据，未核清的包暂缓签署。 |
| 逐包核对范围 | Core 覆盖测试和文档，Transport 追溯分段下载代码，GGUI 区分自有适配代码与外部组件、字体和 Prefab。逐包保存导出清单及适用的第三方声明。 |
| 逐包签署信息待确认 | 指定各包维护人、放行人。证据齐备后填写[签署记录](first-wave-r4-signoff.md#签署与放行记录)及实际日期。 |
| P4 · 十轮慢盘并发耐久 | **0/10 待验，不阻塞首发。** 放行时记录风险、接受人、日期和补验计划。独立安排受控窗口，按原配对条件连续十轮验收。正常支持环境复现框架阻断问题时恢复 P0 阻断。 |
| P5 / C3 · GGUI 实体键鼠 | **待验，仅阻塞 GGUI R4 签署。** 指定操作者，在最终 Player 上按 [C3](first-wave-r4-signoff.md#c3-ggui-实体键鼠待验)记录 Tab、Shift+Tab、Esc、鼠标 Yes，四项全部通过。 |

### P0 确认后执行

| 顺序 | 前置与验收条件 |
| --- | --- |
| 1. 重建最终包 | 授权确认后按 L1–L3 补齐 MIT 许可文件和清单声明，按 A1–A3、P3 的范围出包，回读文件、许可、API、版本、GUID、SHA-256 和锁。每条批准线分别验证干净安装、独立宿主和升级回退。 |
| 2. 逐包专项 | Core 验 0.3.0 迁移、GZip 和预算释放。Transport 验分段下载、断点恢复、取消和旧文件保护。GGUI 验显式 UIHost、初始化失败、旧 Prefab 与多宿主隔离。复验 12 条消费关系，含四条 Memory 依赖与 Demo 外的 Loading。完整条件见[逐包清单](release-acceptance-checklist.md#r4-逐包验收与签署)。 |
| 3. R4 签署 | 用同一组最终归档跑四轮本地组合演练，登记 P4 剩余风险和补验计划，附证据逐包签署。GGUI 另需 C3 四项通过。前两包可先行。 |
| 4. R5 分发 | 按 P1–P2 逐包发布 1.0.0，分别安装 GitHub Releases 标准 .tgz 与同源 Git UPM 包，核验附件 SHA-256、标签提交、文件、GUID、API 与锁，独立记录放行与回退。三包入口齐备后跑[公开组合复验](release-acceptance-checklist.md#组合演练与-r5-公开回读)。 |
| 5. 下游跟进 | D1–D3 按各自上游回读结果执行。Transport 1.0.0 公开回读通过后，新版 HttpDNS 和 Auth GGNetwork 再提升最低依赖，验证 DNS 合并与回退、并发 401 与取消。Core 1.0.0 公开回读通过后，由新版 Session 提高 Core 约束，联测 Channels 登出隔离，保持间接依赖。同步检查 GGHotUpdate、GGClient Runtime / Startup、GGRendering Effects 和 GGResource Loading。 |

## 其余项目和发布单元

Core 主包、Demo 和 Docs 的功能里程碑已按首页范围完成，相关剩余工作属于发布准备。Transport、UGUI/TMP 的首批放行按上节推进。以下项目保留各自的功能或后续包边界。

| 优先级 | 项目与里程碑 | 可推进的任务 | 验收条件 | 需要的确认 |
| --- | --- | --- | --- | --- |
| P0 | Demo R4、R5 | 隔离检出中固定三个目标包及其余 92 项解析记录（含 32 个框架包）。分别使用本地最终归档和公开下载件。 | 两次均按预览 → 正式 → 预览 → 正式演练，各轮通过 11 阶段和 D3D11 性能检查，再升级后验证八项 Player 专项和三项 Editor 专项。核对锁、场景引用和读写数据。 | 维护人签署实际组合和支持口径，公开组合复验等待三包入口可读。 |
| P0 | Docs R4、R5 | 准备仓库导航、版本矩阵、依赖图、验收清单和对应证据入口。 | 签署后按正式标签逐包更新版本、提交、两种安装入口与最低 Unity 版本。逐条验证链接和锚点，README、架构图、矩阵及放行记录指向同一组证据。 | 采用已签署的 API、支持矩阵和已回读的版本信息。 |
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
