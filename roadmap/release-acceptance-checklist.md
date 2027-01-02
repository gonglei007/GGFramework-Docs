# GGFramework 正式版验收清单

[模块交接与依赖图](../architecture/runtime-paths.md#模块之间如何交接资源) · [发布前稳定性](stability-verification.md) · [P2 验收](p2-verification.md) · [P1 验收](p1-verification.md) · [上一轮所有权验收](ownership-verification.md)

本清单可按包复制为候选发布记录。首发范围和现有证据见[发布路线图](stable-release-roadmap.md)。勾选项表示已有可定位证据；正式放行以**同一候选的记录和发布组合**为准。记录超出承诺范围的平台或功能时，填写「不适用」并说明原因。

## Demo Android 原生库

见 [ARM64 ToLua 重建与验收](demo-tolua-verification.md)。Demo `10d18db` 的本地候选通过三次复建、随包声明、桌面双路径及 APK 检查。USB 真机保留待验，不替代首批三包的 R4 签署或其他待验项。

## Demo 异步任务管理

2026-12-29 · Unity 6000.7.0f1 · [Demo e34e735 远端验收](https://github.com/gonglei007/GGFramework-Demo/blob/ae276be642656d422e6a85f956dfc37b4954e959/documents/showcase-verification.md#e34e735-远端验收) · [GitHub Actions 第 2 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52512691365/attempts/2) · [监控面板与调度规则](../architecture/dependency-graph.md#异步任务监控)

| 组合 | 桌面阶段 | Editor 冒烟 | Windows Player 冒烟 | Editor 启动与运行期 | Windows Player 启动与运行期 |
|---|---|---|---|---|---|
| CsAsync `unity-v0.1.0-preview.1` | 11/11 | 271 | 270 | 136/136 | 136/136 |
| 无包 · Unity 协程 | 6/6 | 271 | 270 | 130/130 | 130/130 |

- [x] 四份报告均通过 [15/15 项任务管理断言](https://github.com/gonglei007/GGFramework-Demo/blob/ae276be642656d422e6a85f956dfc37b4954e959/documents/showcase-verification.md#e34e735-任务管理断言)，每项恰好一次。统一调度器名称后，130 条公共断言一致。带包多出的 6 条覆盖专用串行启动和编排页面。
- [x] 三批真实纹理读取共享 4 个名额。关键任务优先，同级按申请顺序执行。覆盖排队和执行中取消、超时重试、重复与迟到回调、读取异常、商店句柄释放、宿主销毁及监控历史淘汰。
- [x] [32 轮压力测试](https://github.com/gonglei007/GGFramework-Demo/blob/e34e735d4865d585f87482974d6fd1e5d5986435/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.TaskVerification.cs#L139-L168)在两种组合的 Editor 和 Windows Player 中各执行一次。每轮三批并发上限分别为 1、2、4，每批 5 项，每次共 480 次模拟读取。全局峰值为 4，每轮结束时活动批次、已占名额和等待队列均归零。
- [x] [Android ARM64 IL2CPP 开发包](https://github.com/gonglei007/GGFramework-Demo/blob/ae276be642656d422e6a85f956dfc37b4954e959/documents/showcase-verification.md#e34e735-android-apk-检查)通过构建、96 项测试资源、原生库导出和签名检查。真机运行状态为 `NotRun`。

## Demo 场景切换与回滚

2026-12-29 · [Demo 4af05c3 远端验收](https://github.com/gonglei007/GGFramework-Demo/blob/2d6d6a3b4024832648b5b905becff62a3ef80b3a/documents/showcase-verification.md#4af05c3-远端验收) · [GitHub Actions 第 3 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52465221726/attempts/3) · [体验与依赖](../architecture/dependency-graph.md#场景切换与回滚)

- [x] 带包通过 11/11 个桌面阶段，Editor 和 Windows Player 启动与运行期各 121/121。无包通过 6/6，两端各 115/115。两种组合的 Editor 冒烟各通过 269 项，Windows Player 各通过 268 项。
- [x] 四份报告的[切场断言](https://github.com/gonglei007/GGFramework-Demo/blob/2d6d6a3b4024832648b5b905becff62a3ef80b3a/documents/showcase-verification.md#4af05c3-切场断言)均为 12/12，每条恰好通过一次。覆盖并发与进度、必要项失败回滚、可选项降级、取消重试、成功交接、共享模板保留、换号清理和迟到回调隔离。
- [x] [Android ARM64 IL2CPP 开发包](https://github.com/gonglei007/GGFramework-Demo/blob/2d6d6a3b4024832648b5b905becff62a3ef80b3a/documents/showcase-verification.md#4af05c3-android-apk-检查)通过构建、96 项测试资源、原生库导出和签名检查。真机运行状态为 `NotRun`。

**[7225af4 时序修复独立复测](https://github.com/gonglei007/GGFramework-Demo/blob/2d6d6a3b4024832648b5b905becff62a3ef80b3a/documents/showcase-verification.md#7225af4-时序修复独立复测)**　`4af05c3` 第 2 次运行的带包 Player 在第 107 条断言失败。缓存结果可能早于第 4 个任务到达主线程。[后续修复](https://github.com/gonglei007/GGFramework-Demo/blob/7225af46ca15a2ebe6928c16a57e990c4aae046e/unity_project/Assets/FrameworkShowcase/FrameworkShowcase.RoomLoad.cs#L85-L96)仅在启用暂留时等待首批任务占满名额，保留峰值为 4 的断言。第 3 次远端运行仍使用 `4af05c3`，未包含此修复。下表记录两个隔离克隆只加入这 4 行修复后的本地结果。

| 本地组合 | Editor 启动与运行期 | Windows Player 启动与运行期 | 每轮切场 |
|---|---|---|---|
| CsAsync | 1 轮，121/121 | 连续 6 轮，每轮 121/121 | 12/12 |
| Unity 协程 | 1 轮，115/115 | 连续 3 轮，每轮 115/115 | 12/12 |

## Demo 大厅资源预加载与交接

2026-12-29 · [Demo 20627fe 远端验收](https://github.com/gonglei007/GGFramework-Demo/blob/fe0f5c6d4b35b73b38204223d6f10bdd31d2814f/documents/showcase-verification.md#20627fe-远端验收) · [GitHub Actions 第 3 次运行](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52442267715/attempts/3) · [接入与体验](../architecture/dependency-graph.md#大厅资源预加载)

- [x] 带包桌面 11/11，Editor 与 Windows Player 启动各 109/109。无包桌面 6/6，两端启动各 103/103。两种组合的 Editor 冒烟各 269 项，Windows Player 各 268 项。
- [x] 四份启动报告均通过[预加载 12/12](https://github.com/gonglei007/GGFramework-Demo/blob/fe0f5c6d4b35b73b38204223d6f10bdd31d2814f/documents/showcase-verification.md#20627fe-预加载断言)。覆盖资源复用、必要项失败后重试、可选项降级、取消释放与迟到回调隔离、一次性交接和联机会话复用。
- [x] [Android ARM64 IL2CPP 开发包](https://github.com/gonglei007/GGFramework-Demo/blob/fe0f5c6d4b35b73b38204223d6f10bdd31d2814f/documents/showcase-verification.md#20627fe-android-apk-检查)通过构建、96 项测试资源、原生库导出和签名检查。真机运行状态为 `NotRun`。

## 首批三包 P0 耐久复验

2026-12-30 · [完整复验](p0-endurance.md) · [可校验记录](evidence/p0-endurance.json) · [剩余任务](project-milestone-backlog.md#p0-可直接推进)

- [x] [88323bb 第二次 CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52533552491/attempts/2) 完整通过。首次无 CsAsync 的 Player 冒烟失败保留，未上传具体断言。后续脚本增加失败摘要。
- [x] [88323bb](https://github.com/gonglei007/GGFramework-Demo/commit/88323bbb05203fcc1636935c0ed07f1ff7a27f8e) 慢盘空 Library 和三包程序集编译并发十轮，每轮 272 项、23 条计时，94 项解析锁与上次 D 轮一致。
- [x] [9023cce](https://github.com/gonglei007/GGFramework-Demo/commit/9023cced93db988115d2fe1910628b78084a8b37) 双路径本地回归 11 / 6 阶段，D3D11、Editor 候选复核及 93 项脚本测试通过。[9023cce 远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52600014198) 的两套路径、专项及 Android 构建也通过。
- [x] [9023cce](https://github.com/gonglei007/GGFramework-Demo/commit/9023cced93db988115d2fe1910628b78084a8b37) 慢盘候选宿主与独立 Android 预览构建并发连续十轮，60 次登录回读正确，2 份 APK 通过 ARM64 IL2CPP 检查，996 条原生编译事件，实测峰值 2。
- [x] [内存与退出复验](pressure-recheck.md)完成本地 11 + 6 阶段和资源重开专项。首次空缓存超时、首次更新长间隔和整包并发结果分列。
- [x] [4e83d0b 指定版本复验](demo-4e83d0b-recheck.md)通过[远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52764510568)和慢盘 11 + 6 阶段。远端首次 Win64 导入完成，D 盘因 Git 重置仅重试导入一次。两次 Profiler 采样均以 GameView 绘制为主，历史极值未复现。
- [x] [ae015c9 主线复验](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52835328876)通过。修复 Runner 在非 UTF-8 控制台下解析作业标题失败，导入失败记录阶段与耗时。preview.12 原生构建和双路径报告单列。
- [x] [GameView 复验](gameview-recheck.md)在未开启 Profiler 的中间版复现 8,815 ms 第二次更新。已移出空港绘制中的同步纹理读取，修复星航 Editor 自动导入引起的域重载。preview.14 的 2be450e 通过空 Library 首次导入、11 + 6 阶段、20 张 D3D11 截图和 12 次星航专项，合并后[0663690 远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53018472240)通过。
- [x] [GameView 启动与提交余量](gameview-startup-memory.md)已定位 Editor 菜单同步读取和 Git HTTP 缓冲放大。preview.16 本地 2d4e58b 首次冷导入 3,275 秒，11 + 6 阶段、候选等专项、20 张 D3D11 截图及星航 12 项通过。两条路径的 Editor 冒烟各 305 项。合并后 [39b91e4 的 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567) 通过，归档哈希、两份报告和 ARM64 APK 签名标志已回读。可选运行时矩阵本次未启用。
- [ ] [指定整包配对](evidence/gameview-2d4e58b.json) 0/10。3 个 APK 通过核验，410 次预检中 60 次匹配指定编译，最高 8,083 MiB。门槛为连续两次至少 8,192 MiB。保留[中间版第五包失败](evidence/gameview-9dbadb0.json)、[旧版两包](evidence/gameview-2be450e.json)和[此前六包](evidence/pressure-4e83d0b.json)，不同版本不合计。
- [ ] 长帧和低余量继续跟踪。授权、第三方声明、签署、正式分发、GGUI 实体键鼠与 Android 真机均待确认或待验。三包仍为 R3（60%）。

## 首批三包组合复验

2026-12-29 · [三包组合复验](wave-rehearsal.md) · [可校验证据](evidence/wave-rehearsal.json)。Demo [8dfdd6f](https://github.com/gonglei007/GGFramework-Demo/commit/8dfdd6ffd344dfdc7568cf6e61a57f61d2fbd879) 同一提交切换三包，Core `f56685f` 与 Transport `371b97c` 为 `1.0.0-pre.2`，UGUI/TMP `74a885e` 为 `1.0.0-pre.1`。初始四轮各 11 阶段和 D3D11 通过。新增九个内存包后，按合入版 [88323bb](https://github.com/gonglei007/GGFramework-Demo/commit/88323bbb05203fcc1636935c0ed07f1ff7a27f8e) 另跑完整四轮。两组分别为 85、94 条解析记录，每组只有三项随切换变化。

- [x] 从 Git 重建并比对三份归档，核对 177 个文件、93 个 GUID、67 个公开类型与 GGUI 旧版 43 条路径。已加入[逐包检查](../tools/check_wave_candidate.py)。
- [x] 两条 Unity 版本线各执行两域名对照。Raw 40/40、HttpClient 40/40，受控漏通知 20/20 恢复。文件占用、中断和重启三组通过。历史超期仍未归因。
- [x] 旧基线两次回退的首错已保留。修复发布指针替换，拆分认证等待并限制 Editor 异步检查的帧停顿补偿。初始版 8dfdd6f 慢盘空 Library 导入后与三包 Player 程序集编译并发连续 10 轮，各 269 项。合入主线场景预加载后的 [88323bb](https://github.com/gonglei007/GGFramework-Demo/commit/88323bbb05203fcc1636935c0ed07f1ff7a27f8e) 另有第四轮交付专项。远端记录另列，未计入本地结果。[GGResource CI](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/52473138474) · [Demo CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52533552491)。
- [x] 再升级后通过八项 Player 专项及 Editor 导入恢复、批量改名。三包仍为未签署演练包，R4、R5、GGUI 实体键鼠均未勾选。
- [x] 此前 Android 整包并发第 3 / 2 轮的失败记录保留。后续两组十轮验收见[首批三包 P0 耐久复验](#首批三包-p0-耐久复验)。冷导入、旧表单回调与结算服务就绪仍需监测。

## Demo Editor 冒烟计时与并发构建

2026-12-29 · [9ca1020 验收记录](demo-smoke-watchdog-verification.md) · [时序证据](evidence/demo-smoke-watchdog.json) · [主线 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52344613316)

- [x] 慢盘冷导入后并发构建。自然负载新旧各 2/2 通过。额外注入相同停顿，旧版 2 次超时，修复后 2/2 通过。
- [x] 本地、远端验收分支和主线同一提交。桌面 11/11、Editor 269、Player 268、看门狗 4 项边界测试、D3D11、8 项 Player 专项、导入恢复与 Android 构建检查通过。两份远端归档各核对 12 份报告。

## Demo 商城图标批次与取消清理

2026-12-28 · [Demo 41fa7ff 验收记录](demo-shop-verification.md) · [两轮证据](evidence/demo-shop-ci.json) · [远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52310390281/attempts/2)

- [x] Editor 269/269、Windows Player 268/268。每端商城 19/19，含 8 项 CsAsync 批次断言，各出现一次。
- [x] 首轮 Editor 冒烟触发总时限。同一提交重跑后，两端均完成旧版 PackageSystem 的失败重试与文件保护检查，桌面 11/11、D3D11、7 项 Player 专项、Editor 导入恢复及 Android ARM64 IL2CPP 构建检查通过。
- [x] 回读成功轮次的报告归档并核对 11 份 JSON。

本轮使用已安装的 CsAsync，未执行 Android 真机和 GGUI 实体键鼠验收。

## Demo 下载失败与 Editor 导入恢复

2026-12-28 · [Demo 58e01da 验收记录](demo-download-import-verification.md) · [逐项证据](evidence/demo-download-import.json)

- [x] 保留主线 85 条依赖锁，Editor 和 Player 各 8 条下载断言通过。空正文 404 路由只收到一次请求，失败回调一次，旧文件完好，临时分片已清理。
- [x] 两次独立 Editor 会话通过 6 个检查点，尺寸拒绝、异常回滚、重开和重试后，纹理 GUID 与预制体绑定均保持一致。
- [x] 桌面 11/11、D3D11、7 项 Player 专项及 Android ARM64 IL2CPP 开发包检查通过。Android 真机与 GGUI 实体输入未覆盖。
- [x] 2026-12-28 · [Demo 58e01da 远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52299077021) 通过，两个作业全部成功。回读 11 份报告，双端下载各 8 条断言及 Editor 导入恢复 6 个检查点与本地一致。[远端验收记录](demo-download-import-verification.md#远端-unity-ci) · [摘要](evidence/demo-download-import-ci.json)

## 热更新登录、文件替换与大厅清理

2026-12-28 · [故障复现、修复与首次失败记录](startup-stability-verification.md) · [报告摘要](evidence/startup-stability-regression.json)

- [x] 两次在登录前延迟 16 秒，六轮认证均只发送一次。模拟丢失回复时报告原始错误和次数，不重发。
- [x] 单组和版本集临时受占用后重选成功，持续占用或读回不符时拒绝通过。
- [x] 大厅关闭后同步检查持有数，等待异步资源释放。延迟销毁通过，保留纹理时按期失败并指出残留对象。
- [x] ff560df → dc8b343 → ff560df → dc8b343 各通过 11 阶段及 D3D11，五项 Player 专项和 Android 开发包通过。首次回退的 Unity 辅助进程退出超时另记。
- [x] 合入 #19 后继续执行 2f7206e → ff560df → 2f7206e，三轮 11 阶段与 D3D11 均通过。共七份安装快照一致。[主线 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52238716021) 含六项 Player 专项、Android 开发包和临时工程清理。

## 首批剩余放行项

**2027-01-02 · Core、GGNetwork Transport、GGUI UGUI/TMP 均为 R3（60%）。** [路线图](stable-release-roadmap.md) · [R4 决策单](first-wave-r4-signoff.md) · [剩余任务](project-milestone-backlog.md#首批三个包)

[R4 决策记录](first-wave-r4-signoff.md#14-项决策记录)区分方案确认与最终构件验收。历史[组合演练](#首批三包组合复验)与[预览版回归](gameview-startup-memory.md)分别保留。

- [x] **14/14 项方案已选定**　L1–L3 均选 A（MIT），版权主体均选 A3（暂缓填写）。A1–A3 首发 API、D1–D3 下游升级、P1–P5 分发与放行规则沿用已确认方案。三个包维持 R3（60%）。

### 已核对的预览基线

- [x] [Demo 39b91e4](https://github.com/gonglei007/GGFramework-Demo/blob/39b91e4ea83134ad473638748e47119bac0cbc1c/unity_project/Packages/packages-lock.json) 锁定 Core `0.4.0-preview.3 / 7bb636f`、Transport `0.1.0-preview.6 / 87067bb`、UGUI/TMP `0.1.0-preview.6 / 12fa7c7`。GGHotUpdate 为 preview.16。相对 88323bb 新增 GGHotUpdate.ToLua，当前 95 项中含 35 个框架包。
- [x] [框架清单](../architecture/framework-architecture.json)共 38 包。HttpDNS 与 Auth GGNetwork 依赖 Transport preview.6。Channels → Session → Core，Session 声明 Core 0.4.0-preview.3。
- [x] [复核主线与演练源码](first-wave-r4-signoff.md#签核依据)的变化均限于 `Memory~/`。[远端 Unity CI](https://github.com/gonglei007/GGFramework-Demo/actions/runs/53181596567) 通过 11 + 6 阶段，已[回读归档](evidence/gameview-2d4e58b.json)。可选运行时矩阵本次跳过。

- [x] 核对[首发承诺与可见 API](first-wave-r4-signoff.md#c2-首发-api-与支持范围)。12 月早期的 RC、九阶段及本地 1.0.0 验收只覆盖当时的归档，以下事项需要最终分发物的新证据。

### R4 签前技术准备

2026-12-28 · [完整记录](r4-preparation-verification.md) · [归档与报告摘要](evidence/r4-preparation/results.json)。本节只勾选本地演练结果。

- [x] 从 f56685f、a4f939a、74a885e 重建演练包，核对 74 / 24 / 79 个文件、元数据、依赖和三份 SHA-256。补随包说明和变更记录。授权文件待确认。
- [x] 反射对照早期 RC。Core 19 类不变，Transport 8 类含两个新增类型，GGUI 40 类移除 LegacyDefault，已记录显式 UIHost 迁移。
- [x] Core 三条线各 115/115，Transport、GGUI 两条线各完成独立安装和旧版升级回退。三包干净安装 Player 各线均有两轮通过。保留[五次 HTTPS 超时](r4-preparation-verification.md#https-失败记录)。
- [x] 下游 63/63、78/78，含 Loading 和 RangeTransport。另测 UIHost 初始化、重试与释放，各线 4/4。Demo 自动化覆盖 D1–D3 的消费路径。
- [x] 隔离 Demo 首次升级 11/11、D3D11 和六项专项通过。预览起点、回退及再升级验证导入与锁。实体键鼠未执行。
- [x] [Demo 09ae540 追加复验](r4-preparation-verification.md#追加验证渠道会话隔离)沿用演练锁重建 Player，D3D11、原六项及渠道初始化和登录中断专项通过。正式演练时同步保留渠道报告。

### Transport 公网 HTTPS 后续复验

2026-12-28 · [时序与逐批结论](transport-https-verification.md) · [逐轮证据](evidence/transport-https-timing.json)

- [x] 复核原始五份失败日志。4 次底层连接超时，1 次 15 秒观察超期仍缺底层结论。新增时序、独立 curl 对照及单请求释放反例。
- [x] 两版本、两站点各两轮最终 8/8，每轮 30 项通过。前序失败及原生对照分歧保留。GGNetwork 197/197，下游 63/63 与 78/78。Demo 09ae540 同锁 11/11、D3D11 及七项专项通过。
- [ ] 最终包在目标网络复查代理链路，留存失败时段与同路对照。如再次发生 15 秒观察超期，核对主线程间隔、原生结果与释放。未确认公网波动消除。

### Transport 完成通知与 15 秒观察超期

2026-12-28 · [15 秒观察超期复验](transport-observer-verification.md) · [逐轮记录](evidence/transport-observer.json)

- [x] 未签署的 Transport 1.0.0-pre.2 复现并修复完成通知缺失的挂起路径。50 次 HDD 新进程对照覆盖网络等待、主线程停顿、通知缺失、取消和正常事件。静默 TLS 反例 4/4，未修改公网超时或重发。
- [x] 两条线干净安装，6000.7 独立宿主 pre.1 → pre.2 → pre.1 锁与 DLL 还原。GGNetwork 197/197，下游 63/63、78/78。Demo 70c0c9a 三包隔离锁 85 条，11/11 阶段、D3D11 和 7 项专项通过。
- [x] 同窗两版两站各两次 8/8。所有批次合计 24/75 公网成功，51 次连接错误均已收尾，观察超期 0/75。
- [ ] 历史 15 秒超期缺少同请求时序，保留未归因。正式包仍须验证目标网络稳定性，保留失败时段与代理路径证据。授权、签署和 GGUI 实体键鼠状态不变。

### R4 逐包验收与签署

以下按最终批准的 1.0.0 归档重新核验，签前演练不抵扣正式验收项。按[首批 MIT 边界](license-audit.md#首批-mit-边界)逐文件复核，宿主副本另见[许可专项](feature-iterations.md#许可与再分发专项)。

- [ ] **分发渠道**　分别记录 Git 安装目录、Release 归档与 Player 实际携带的文件、第三方原文和授权范围。未包含或不适用的项目附清单依据，不能以工程可编译替代再分发授权。

- [ ] **L1–L3 授权核验**　版权主体、年份、贡献授权依据、公开分发授权和签署信息待确认。逐包在 [C1](first-wave-r4-signoff.md#c1-随包许可与授权)登记完整版权行与可核验凭据。
- [ ] **L1 Core**　核对自有运行时、测试、随包文档、清单及元数据的授权覆盖，确认独立扩展和工程工具未混入。
- [ ] **L2 Transport**　核实分段下载及失败处理代码的来源和再分发权限。确认未打包 BestHTTP、HttpDNS、WebSocket 或外部组件。
- [ ] **L3 GGUI UGUI/TMP**　核对全部自有适配代码。确认 Unity 组件、字体、Prefab、美术资源和第三方组件未随包分发。
- [ ] **随包许可**　逐包取得授权后，解包核对 `LICENSE.md` 中的 MIT 正文和版权行、`package.json` 的 `"license": "MIT"`、适用的第三方声明、README、CHANGELOG 及实际导出清单。
- [ ] **A1–A3、P3**　逐包比对最终归档与已确认的 API 范围，Core 19 个类型、Transport 8 个、GGUI 40 个可见类型中 15 个核心类型的约定成员。Windows Editor 和 x64 Mono Player 覆盖 Unity 6000.3.13f1、6000.7.0f1，Core 另测 2021.3.45f1。Android ARM64 IL2CPP 仅核对构建，真机待验。
- [ ] **D1–D3、P1–P2**　验证现有下游声明与宿主显式锁定的组合。逐包核对[正式入口和标签](first-wave-r4-signoff.md#正式分发与回读)，按 Core → Transport → GGUI 准备独立发布与回退记录。
- [ ] **共同证据**　用批准内容重建三份归档并逐包回读源码和导出提交、文件清单、API、依赖、GUID、版本及 SHA-256。在每条批准的测试线上用相同字节完成干净安装、独立宿主、升级回退和 Player 回归。
- [ ] **Core**　核对 19 个类型、GZip 旧数据、取消及过期结果。0.3.0 独立迁移与 preview.3 组合回退分别留证。补测 Demo 未安装的 GGResource Loading。
- [ ] **Transport**　核对 8 个类型。验证 UnityWebRequest 与 HttpClient 的 HTTPS、超时、取消，以及文件互斥和旧文件保护。覆盖 RangeTransport、TransferFailure 的 200、206、416、错误区间、429/503 与中断恢复。preview.5 只用于旧宿主。
- [ ] **UGUI/TMP**　从 40 个可见类型核对约定接入面，验证显式 UIHost、初始化失败与释放、多宿主隔离、preview.4 和 preview.6 Prefab、43 个 GUID 及序列化引用。保存 UGUI 声明值 2.0.0 和各环境解析值，当前 Demo 为 2.7.0。
- [ ] **下游接入**　按[12 条直接消费关系](first-wave-r4-signoff.md#直接消费关系)逐条附最终归档的安装、调用、释放和回退证据。含四条 Memory 消费关系、独立 Loading 宿主及 GGHotUpdate preview.16。
- [ ] **P4 十轮慢盘并发耐久待验**　[本轮 0/10](gameview-startup-memory.md)，指定原生编译最高 8,083 MiB。按[配对条件](project-milestone-backlog.md#p0-可直接推进)独立补验，不阻塞首发。须同版连续 10/10 通过方可勾选。
- [ ] **P5 / C3 GGUI 实体键鼠待验**　同一最终候选的 D3D11 Player 按 [C3 四项](first-wave-r4-signoff.md#c3-ggui-实体键鼠待验)记录 Tab、Shift+Tab、Esc、鼠标 Yes、操作者、环境及构件和锁哈希。自动化结果仅作补充。四项全部通过后方可签署 GGUI R4，不阻塞 Core 和 Transport。
- [ ] **组合与签署**　按下节用本地最终包演练，记录 P4 剩余风险、接受人、日期和补验计划，逐包附证据并填写[签署栏](first-wave-r4-signoff.md#签署与放行记录)。GGUI 另附 C3 记录。

### 组合演练与 R5 公开回读

- [ ] **R4、R5 各跑一次**　隔离 Demo 按预览 → 正式 → 预览 → 正式演练。保留四份 manifest、解析锁与构件摘要，以 95 项为起点，核对其余 92 项（含 32 个框架包）保持不变，回退与初始、再升级与首次升级的清单和解析锁分别一致。检查场景和 Prefab 引用、配置与 GZip 读回。每轮从干净 Bundle 输出跑 [11 阶段](https://github.com/gonglei007/GGFramework-Demo/blob/39b91e4ea83134ad473638748e47119bac0cbc1c/ci/unity-regression.json)和 D3D11 性能检查。再升级另测八项 Player 专项和三项 Editor 专项，见[本轮范围](wave-rehearsal.md)。
- [ ] **正式入口**　逐包签署 R4 后发布 1.0.0。在干净宿主分别安装 GitHub Releases 标准 .tgz 与同源 Git UPM 包，核验附件字节和 SHA-256，核对标签提交、UPM 路径、文件、GUID、API、版本与锁。三包均可读后以下载件执行上述 R5 演练，分别记录单包及整组结论。
- [ ] **下游升级**　Transport 公开回读通过后，分别在新版 HttpDNS、Auth GGNetwork 中提升最低依赖至 1.0.0。Core 公开回读通过后，由新版 Session 提升 Core 最低依赖至 1.0.0，复验 Channels 间接依赖。保留旧标签和回退锁。
- [ ] **下游与文档**　上游公开回读通过后再按批准策略发布新消费包，复验兼容与回退。按实际标签及锁同步 README、在线图、矩阵和发布准备度。

扩展平台按承诺范围另补 Android 真机及真实渠道 SDK 取消、退出、登出证据。持续跟踪冷导入、并发构建、Unity Data Store 与子进程退出，保留首次失败报告。

## HTTP 503 手动重试复验

2026-12-28 · [逐项时序、并发范围与复跑记录](http-retry-verification.md) · [机器报告](evidence/http-retry-regression.json)

- [x] 延迟首字节、请求头、正文时均收到完整 503。主动断连时立即识别连接错误，保留手动入口，无自动重发。
- [x] 候选 ff560df 在机械盘冷导入和多批 Player 测试中通过 7,100 次手动重试，其中 300 次完全落在成功的 Win64 构建窗口内。
- [x] 88bc51b → ff560df → 88bc51b → ff560df 各通过 11 阶段与 D3D11，五项 Player 专项和 Android 开发包检查通过。
- [x] [后续三项稳定性对照](startup-stability-verification.md)已完成。上轮 Curl 56 的具体断连位置仍未知。

## 发布前稳定性复验

2026-12-27 · [逐项实测、失败记录与回退风险](stability-verification.md) · [机器报告摘要](evidence/stability-regression.json)

- [x] 机械盘上复现旧版粒子晚读超时，禁用发射器时修复版按预期拒绝通过。Win64 预导入与桌面测试隔离 Unity Ads 自动导入。
- [x] GGUser 两条旧退出路径只接受明确同意。候选、回退、再升级分别通过 105+14、102+14、105+14 项测试。
- [x] Demo 基线、升级、回退、再升级各通过 11 阶段与 D3D11。另验重启结算、相机与移动、追逐、音频及 Android ARM64 开发包。
- [ ] GGUI 实体键鼠、Android 真机、真实渠道 SDK 仍待验。[R4 签核与 R5 公开入口复验](stability-verification.md#剩余放行项)保持开放。

## 四项 P2 架构治理

2026-12-27 · [分项报告与迁移说明](p2-verification.md) · [逐阶段结果和版本摘要](evidence/p2-regression.json)

- [x] GGNetwork 197 项通过，Outbox 与 GGData 的宿主接入在 Editor、Windows Player 均通过。
- [x] 27 包命名对照和 1,393 条公开 API 基线已核对，旧版负测识别 6 条缺失。10 仓源码扫描无未登记副本。
- [x] 两组同工程升级回退共 88 阶段、8 次 D3D11 性能检查通过。整合版通过结算、角色移动、追逐和 Android ARM64 构建检查。
- [x] [推送后复验](p2-verification.md#推送后复验)通过，含 GGNetwork、Demo 的两套 Unity CI 和 Docs 的跨仓治理检查。
- [ ] 实体键鼠、Android 真机、真实渠道 SDK、R4 仍待验收。

## 五项 P1 架构复验

2026-12-26 · [分项结果、接口迁移与故障复跑](p1-verification.md) · [实装锁及报告摘要](evidence/p1-regression.json)

- [x] WebSocket 单次取消与超时、资源计数只读、GGUI 初始化重试、GGUser 旧 DLL 和热更新跨版本持久化均已验证。
- [x] 历史和本轮两组往返通过 88 个回归阶段及 8 次 D3D11 检查。另验 Windows 结算恢复和 Android ARM64 开发包。
- [x] [五仓 GitHub Unity CI](p1-verification.md#github-actions-最终复核) 全部通过。整合版 `bc10873` 另计 11 阶段及角色移动、追逐、结算和 Android 构建检查。
- [ ] 实体键鼠、Android 真机、真实渠道 SDK 和 R4 正式发布签核仍待验收。

## 场景、资源和推送所有权

[四项 P0 的范围、独立宿主与同工程升级回退](ownership-verification.md) · [框架锁与 Demo 锁](../architecture/framework-inventory.md)

- [x] 场景释放保护、同名资源替换与推送中销毁已在独立工程和 Demo 验证。
- [x] `cf9151e → 5a9d83a → cf9151e → 5a9d83a` 共 44 个回归阶段、4 次 D3D11 验证通过。同版本的安装快照一致。
- [x] 依赖版本、包间依赖与固定导出提交不匹配时，检查均能阻止错误快照。
- [x] [合并版 `695c62e` 与远端复核](ownership-verification.md#合并后版本与远端复核)通过。GGResource、GGNetwork、Demo 三仓 Unity CI 均通过。合并版另计 11 阶段，Android 覆盖构建和 APK 检查。

## 模块边界与回退复验

2026-12-26 · [五仓远端作业与四阶段验收](module-boundaries-verification.md#本轮远端-ci-与原地升级回退) · [锁文件及报告摘要](evidence/module-boundaries/upgrade-rollback.json)

- [x] GGUser、GGResource、GGNetwork、GGUI、Demo 五个原运行号均通过 Unity 回归，制品 SHA-256 与提交号已核对。
- [x] Demo `4701bbe → 1b265e7 → 4701bbe → 1b265e7` 共 44 个阶段及四轮 D3D11 性能检查通过。GGUI、GGUser 与独立加载宿主也完成同版本往返。
- [x] 两次旧版、两次新版各自的安装快照一致。退回旧版后，独立 Session 包和 Hosting DLL 均已移除。

此记录只适用于上述提交的工程升级回退。GGUI 实体键鼠、Android 真机和正式分发包签核仍按各自清单验收。

## 四项 P0 修复复验

[2026-12-25 测试记录、版本和回退基线](p0-lifecycle-verification.md) · [原始断言与测试明细](evidence/p0-lifecycle/)

- [x] GGClient Runtime `0.1.1` 保护根与会话，清理异常后仍能停止和重启。最低版本单包、四包组合、Demo 旧依赖组合均通过。
- [x] Auth preview.2 隔离旧登录请求，WebSocket preview.2 隔离旧连接并清理待回复请求，UGUI preview.5 弹窗异常按取消收尾。三项均已同步到独立标签和 Demo。
- [x] Demo `9ed3ff2` 的 11 阶段全部通过。Edit Mode 294/294，Play Mode 15/15，Windows Player 的 UGUI 专项通过 14 项自动检查。
- [ ] GGUI 实体键鼠仍待人工操作。首批 1.0.0 旧候选未纳入本轮 GGUI 修复，须重建、同候选复验并完成 R4 签核。

## 首批基线已核实

以下标签和各包 RC 记录保留早期迁移证据。当前预览组合和正式包验收以[首批剩余放行项](#首批剩余放行项)为准。

- [x] Core 的 `v0.3.0` 稳定标签和 `v0.4.0-preview.3` 预览标签可解析。已有 2021.3.45f1 与 6000.3.13f1 的早期空宿主 Edit Mode 记录。
- [x] Transport `0.1.0-preview.5` 独立包可从固定标签安装。历史 Demo 的 Windows Player 验收锁定此包。
- [x] GGUI UGUI/TMP `0.1.0-preview.4` 独立包同时有固定 Git 地址和 tarball 导出入口。历史 Demo 的 UGUI Player 验收锁定此包。
- [ ] 逐包登记正式候选的标签、提交、依赖组合、维护人和已确认的支持范围。

## 通用候选门槛

- [ ] **契约。** 评审稳定类型、方法、异常、回调时序、线程、取消和对象所有权。对外可序列化类型一并评审。标注仍处于预览的接口，给出旧入口迁移或弃用方式。
- [ ] **安装。** 在干净最小项目，从候选 Git 标签或正式分发物安装一次，确认程序集引用与所有依赖已解析。记录 Unity 版本、平台、脚本后端和真实锁文件。
- [ ] **升级。** 从上一个承诺支持的版本升级，编译现有消费者。验证已保存的 Prefab、场景、序列化数据及标记为受支持的 C#／Lua 绑定。
- [ ] **回归。** 声明矩阵内的必跑阶段有新报告且全部通过。每份证据包含候选 SHA、环境、通过数、失败数和跳过项。必跑用例的跳过项先补跑，或明确从支持范围调整并由维护人确认。遗留崩溃、数据丢失、资源泄漏和阻断接入的问题处理完毕。
- [ ] **独立宿主。** Demo 和至少一个非 Demo 宿主完成最小接入及一个实际消费路径。留存可复现安装方式、使用的版本，以及清理后的状态。
- [ ] **分发与支持。** 公开版本说明、支持矩阵、安装示例、迁移指南、已知限制和反馈入口。记录第三方组件与授权范围，归档包校验值及导出清单。
- [ ] **回退。** 从候选切回上一支持版本，验证依赖锁、Prefab／场景及持久化数据可以恢复，记录必要的备份或迁移步骤。
- [ ] **发布确认。** 对照实际分发物的版本、SHA、锁文件和报告，确认发布范围。Docs 的入口、图与版本矩阵链接到对应快照。

## Core

**2026-12-09 实测候选 `1.0.0-rc.2`。** 本节记录 Core 专项进度；通用门槛适用于最终放行。

- [x] 确认首发 API 与支持范围。包括基础运行时、代次令牌、预算缓存、请求准入及 GZip 文本。首发实测覆盖 Windows 上的 Unity `2021.3.45f1`、`6000.3.13f1` 编辑器及 x64 Mono Player。Audio 和 Persistence 独立验收。
- [x] 两个全新最小宿主从同一候选 tarball 安装，两个 Unity 版本各通过 115/115 项 Edit Mode。
- [x] 两个版本均以同一迁移宿主完成 `0.3.0 → 1.0.0-rc.2 → 0.3.0`。复查 Prefab 和场景的 GUID、包组件引用、序列化字段与旧存档字节。
- [x] 独立库存宿主在两个 Unity 版本均构建 Windows x64 Mono Player，并各启动和正常退出两次。每轮 20 项断言通过，覆盖调度、协程、状态、池、代次、资源释放和 GZip。
- [x] 隔离 Demo 安装同一 Core 候选，其他框架包按原锁定提交解析。Edit Mode 158/158 通过。
- [ ] 确认公开分发授权和维护人，按 A1、P3 核验最终构件。正式标签回读最终分发包与锁文件，首批包的正式组合另跑 Demo Player。

[Core RC.2 验收记录](core-rc2-verification.md) · [结果与校验值](evidence/core-1.0.0-rc.2-results.json)

## GGNetwork Transport

**2026-12-09 实测候选 `1.0.0-rc.1`。** 同一候选 tarball 用于独立干净安装、升级阶段和 Demo。

- [x] 明确首发 API 与支持范围。覆盖 raw HTTP 请求和响应快照、流式文件下载及宿主释放。实测环境为 Windows 上的 Unity `6000.3.13f1` 编辑器和 x64 Mono Player。独立包只依赖 Unity 内置 UnityWebRequest 模块。
- [x] 全新独立宿主编译、构建并两次启动 Windows Player，每次 29 项断言通过。在 Player 实测默认信任链 HTTPS、状态码和快照、重定向、超时、单次发送与各阶段取消。
- [x] 独立宿主验证流式落盘、成功替换、失败保留旧文件、临时文件清理、同目标互斥、取消后重用、回调线程与宿主隔离。
- [x] 同一迁移宿主完成 `0.1.0-preview.5 → 1.0.0-rc.1 → 0.1.0-preview.5`。各阶段均构建并运行 Player，场景、Prefab 和旧缓存内容一致。回退锁文件与基线一致。
- [x] 隔离 Demo 仅替换 Transport，Edit Mode 158/158 通过，Windows x64 Mono Player 冒烟 103 项通过。
- [ ] 确认分发授权和维护人，按 A2、P3 核验最终构件。正式标签回读实际分发包与锁文件，首批正式组合另跑完整 Demo 回归。

[Transport RC.1 验收记录](transport-rc1-verification.md) · [结果与校验值](evidence/transport-1.0.0-rc.1-results.json)

## GGUI UGUI/TMP

**2026-12-09 实测候选 1.0.0-rc.1。** 干净安装、升级阶段和 Demo 使用同一候选 tarball。

- [x] 从导出包核对首发 API、GGFramework.GGUI.Runtime、UPM 依赖、43 个 .meta GUID 和 Prefab 兼容范围。Unity 6000.3.13f1 与 Windows x64 Mono 为本轮基线。
- [x] 独立 Canvas/EventSystem 宿主干净安装，两次 Windows Player 各通过 52 项断言，覆盖窗口、页面、对话框、TMP、覆盖层、分层和焦点。验证 Legacy Input Manager 下的模态命令和 EventSystem 鼠标事件。
- [x] 两个宿主并存，重复开关 12 轮并卸载和重建场景。验证旧租约失效、窗口销毁、监听和后端释放，对端窗口和焦点保留。
- [x] 同一宿主完成 0.1.0-preview.4 → 1.0.0-rc.1 → 0.1.0-preview.4。各阶段 Windows Player 通过，场景与六个 Prefab 的 GUID、内容和脚本引用一致，回退锁与预览基线一致。
- [x] 隔离 Demo 只替换 UGUI/TMP，Edit Mode 158/158、Windows Player 通用冒烟 103 项及图形 UGUI 专项 10 项通过。
- [x] Demo 焦点提示修复已推送，图形 UGUI 回归 14 项通过。推送后自动复测 Tab、Shift+Tab、Esc 和鼠标 Yes 通过。 [定位与实测](ggui-physical-keyboard-mouse-verification.md#推送后的自动复测)
- [ ] 按本轮安排延期。仍需在修复版三包候选 Player 使用实体键鼠确认可见焦点和对话框结果。 [实测记录](ggui-physical-keyboard-mouse-verification.md)
- [ ] 确认分发授权和维护人，按 A3、P3 核验最终构件并完成 C3。正式标签回读分发包及锁文件，首批正式组合另跑完整 Demo 回归。

[UGUI/TMP RC.1 验收记录](ugui-rc1-verification.md) · [结果与校验值](evidence/ugui-1.0.0-rc.1-results.json)

## 首批候选组合

**2026-12-09。** Core 1.0.0-rc.2、GGNetwork Transport 1.0.0-rc.1 和 GGUI UGUI/TMP 1.0.0-rc.1 锁到同一隔离 Demo。

- [x] 回读三个候选归档 SHA-256 与 Unity 解析锁，其余十个框架包沿用原提交。
- [x] 预览基线、候选组合及回退各跑完整九阶段。候选 Edit Mode 158 项、Audio Play Mode 15 项、Player 通用 103 项、图形 UGUI 10 项、生命周期 42 项通过。
- [x] 在同一 Demo 升级和回退。回退锁与基线一致，场景和 Prefab 的 GUID、内容与脚本绑定一致，预览组合可读回候选写入的 GZip 和配置。
- [x] 同一三包组合的图形输入夹具通过 54 项检查，覆盖模拟鼠标、键盘 Submit 和模态焦点。
- [ ] 用实体鼠标与键盘复测修复后的可见焦点、Tab、Shift+Tab、Esc 和 Yes。 [实测记录](ggui-physical-keyboard-mouse-verification.md)
- [ ] 维护人签署 API、支持范围、分发及授权。
- [ ] 正式标签回读实际分发版和依赖锁，以最终分发组合重跑回归，再签署放行。

[组合验收记录](first-wave-combination-rc-verification.md) · [结果、锁文件与校验值](evidence/first-wave-combination-rc-results.json)

## 首批 1.0.0 分发准备

**2026-12-09 · 历史归档。** 下列三份本地 1.0.0 早于 Transport 和 GGUI preview.6，授权和签署待确认。正式分发须重建并复验。

- [x] 清点三份包的实际随包文件、依赖与现有授权资料。三个仓库未检测到适用于分发包的包级许可证。
- [x] 解包回读三个 1.0.0 归档和 SHA-256。Unity 以 LocalTarball 解析所有三个程序集，完整回归前后依赖锁一致。
- [x] 从 Demo 0db41e3 检出，校正旧 UGUI 测试期望，保持其他十个框架包的锁定提交。用同一套归档通过九阶段。Edit Mode 158 项、Audio Play Mode 15 项、Player 通用 103 项、图形 UGUI 14 项、生命周期 42 项。
- [ ] 权利人确认分发授权及随包许可证和适用声明。维护人签署首发 API、支持矩阵并确认旧依赖声明的衔接计划。
- [ ] 用实体键鼠补验修复后的 GGUI。正式分发入口可用后回读最终包、标签及锁，复跑完整 Demo，再签署放行。

[待分发包验收](first-wave-1.0.0-distribution-verification.md) · [归档 SHA-256、锁文件与实测证据](evidence/first-wave-1.0.0-qualification.json) · [首批放行任务与验收条件](project-milestone-backlog.md#首批三个包)

### 2026-12-11 · P0 实测

- [x] A1–A2 冻结三个待分发 tarball 的首发范围草案，逐文件核对归档、源码、SHA-256 和随包授权缺项。
- [x] A3 用已推送的 Demo `367e754` 实测预览组合 → 本地 1.0.0 × 3 → 预览组合；回退锁逐字节恢复，三个独立消费宿主显式固定 1.0.0 后解析并编译通过。
- [x] A4 Demo 九阶段、样例 Bundle 缺件对照、本轮 Core 2021.3 干净 Edit Mode 和 D3D11 UGUI 自动复验通过。
- [ ] C1–C4 后续进度见[首批剩余放行项](#首批剩余放行项)。授权与签署待确认，实体键鼠待验，最终归档与正式入口待复验。

[P0 复验和待确认事项](first-wave-p0-recheck.md) · [本轮机器证据](evidence/first-wave-p0-recheck.json)

[R4 签核单](first-wave-r4-signoff.md)含逐包决策、授权待办、签署栏和 GGUI 实体键鼠待验步骤。

## 后续包 GGClient ClientStartup

**2026-12-13 补录。** 前三项适用于公开预览包 `0.1.0-preview.1`，锁定提交 `5f4b79b`。正式发布准备度计入 **R1（20%）**。

- [x] 预览包、包清单和接入说明可访问。包声明 Unity 6000.7 及 Core `0.4.0-preview.3`，网络、资源和场景操作由宿主阶段接入。 [包清单](https://github.com/gonglei007/GGFramework-GGClient/blob/5f4b79be08f7f03ee8257a73ca8c97f7c2a173fa/ClientStartup/package.json)
- [x] 仓库记录 Unity 6000.7.0f1 空宿主 5 项 Edit Mode 通过，覆盖阶段顺序、失败、重试、取消后迟到结果和释放中的请求失效。 [包级测试与验收记录](https://github.com/gonglei007/GGFramework-GGClient/blob/562f0ab3c6041cffcaa5a9ba42b815633ce45c9c/README.md#验收)
- [x] Demo 固定上述预览包，在 `ce49fa0` 的远端回归中通过全部 11 个阶段，Editor 和 Windows x64 Player 的启动阶段各通过 7 项断言。覆盖正常启动、损坏更新回退及取消后旧结果隔离。 [锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/ce49fa0e273b03e7fd9c75960d5beba02859bc2c/unity_project/Packages/packages-lock.json) · [Demo 回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/48974536330)
- [x] 开发快照 `0.1.0-preview.2` (`7c3f47e`) 的独立克隆使用 Unity `6000.7.0f1` 完成全部 11 个本地回归阶段。Edit Mode 181/181，其中新增交接测试 7/7。Editor 与 Windows x64 Mono Player 的启动断言各 12/12。切换到同源码的固定 Git 引用后，另行复跑了 Editor 启动断言 12/12。该记录计为开发验证。 [独立克隆验收](https://github.com/gonglei007/GGFramework-Demo/blob/f0976a2c0d220f5c6095c0fc60de59d6104e5840/documents/showcase-verification.md#clientstartup-资源交接独立克隆验收) · [对应远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49046160278)
- [x] 2026-12-14，Demo `797f11c` 集成 ClientStartup 与 Runtime、Flow、Recovery 的[远端回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49197932375) 通过 11/11 阶段，Editor 和 Windows Player 的启动与运行期各 33/33。此项记录 Demo 集成验证，正式候选仍需完成下列验收。[运行期验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/70129401183b77763ca95d87c97970f0cf294e4e/documents/showcase-verification.md#ggclient-运行期远端-unity-regression)
- [x] 2026-12-14，Demo `b3b91c9` 将三个运行期包切换到各自的 `0.1.0-preview.1` 标签。[GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/49210889709) 通过 11/11 阶段，Editor 和 Windows Player 的启动与运行期各 33/33。[标签切换验收记录](https://github.com/gonglei007/GGFramework-Demo/blob/7313db09d2b115728aa680d85155b3d200ab0004/documents/showcase-verification.md#ggclient-运行期标签切换远端-unity-regression)
- [x] 2027-01-01，Demo [`d38ce8c`](https://github.com/gonglei007/GGFramework-Demo/commit/d38ce8c3cd1fa3f887f197e94f80c72f0c86fae5) 将 ClientStartup 从开发提交 `7c3f47e` 切至 `v0.1.0-preview.2`（`74628d0`）。Unity `6000.7.0f1` 独立克隆通过 11/11 个本地桌面阶段，Editor 与 Windows x64 Mono Player 的启动与运行期各 196/196。[Demo 标签验收](https://github.com/gonglei007/GGFramework-Demo/blob/d38ce8c3cd1fa3f887f197e94f80c72f0c86fae5/documents/showcase-verification.md#clientstartup-发布标签独立克隆验收)仅覆盖预览版接入，正式候选按以下条件另行验收。
- [ ] R2 同一正式候选通过干净安装、从 `0.1.0-preview.1` 升级和回退、独立宿主接入、Windows Player 及真实产品宿主启动交接验收。
- [ ] R3 核对待分发包、SHA-256、解析锁和自动回归。真实宿主记录取消、销毁和重试时的资源收尾，验证最新成功尝试的交接只能领取一次，并核对场景加载失败及卸载时由谁释放资源。
- [ ] R4、R5 确认维护人与授权，签署 API、Unity、平台和脚本后端支持范围。正式入口可用后回读最终构件及锁并复跑。

## 候选证据记录

每包每轮填写一份。历史结果可以引用，标明原版本和适用范围。

| 字段 | 本轮记录 |
| --- | --- |
| 包名和候选标签 | 待填 |
| Git 提交、包校验值和依赖锁 | 待填 |
| Unity、OS、目标平台和脚本后端 | 待填 |
| 干净安装、升级与回退结果 | 待填 |
| Demo、独立宿主与测试报告链接 | 待填 |
| 已知限制、不适用项与影响 | 待填 |
| 维护人、验收人和放行日期 | 待填 |

[架构与依赖版本](../architecture/dependency-graph.md) · [共享 Unity 回归规范](https://github.com/gonglei007/GGFramework-Demo/blob/main/tools/ci/README.md) · [一次性 Windows runner](https://github.com/gonglei007/GGFramework-Demo/blob/main/tools/ci/README.md#ci-触发与-runner-启动)
