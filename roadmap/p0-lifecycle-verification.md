# 四项 P0 修复与组合验收

[返回验收清单](release-acceptance-checklist.md) · [包状态](package-status.md) · [依赖矩阵](../architecture/dependency-graph.md) · [Demo 锁文件](https://github.com/gonglei007/GGFramework-Demo/blob/9ed3ff284cf311eac4abd31bdf920e2989ef0c22/unity_project/Packages/packages-lock.json)

## 本轮范围

本轮验证四项运行时修复的 Git 分发版本和 Demo 组合。独立工程使用各自的依赖锁。Demo 只改了 23 项框架依赖中的 4 项，其余 19 项保留原版本。下表提供按包回退的来源，整组回退还须恢复使用旧 API 的 Demo 代码。

| 包 | 本轮标签 | 实际提交 | 上一版 Demo 锁 | 缓存比对文件数 |
| --- | --- | --- | --- | ---: |
| GGClient Runtime | [`runtime-v0.1.1`](https://github.com/gonglei007/GGFramework-GGClient/blob/runtime-v0.1.1/ClientRuntime/package.json) | [`703faac`](https://github.com/gonglei007/GGFramework-GGClient/commit/703faac42bb6dea53b04bdcd24c55c6c9a899054) | `655730c` | 10 |
| GGNetwork WebSocket | [`websocket-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGNetwork/blob/websocket-v0.1.0-preview.2/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.websocket/package.json) | [`f4d6a4f`](https://github.com/gonglei007/GGFramework-GGNetwork/commit/f4d6a4f0d26e77d4a8e1508ea1c363fe71b2027c) | `faaf563` | 19 |
| GGUser Auth | [`auth-v0.1.0-preview.2`](https://github.com/gonglei007/GGFramework-GGUser/blob/auth-v0.1.0-preview.2/GGUser/Packages/com.gonglei.ggframework.gguser.auth/package.json) | [`4df2197`](https://github.com/gonglei007/GGFramework-GGUser/commit/4df2197c328b332e8284fe81cc05e97a19dd44b5) | `26f93c5` | 4 |
| GGUI UGUI/TMP | [`ugui-v0.1.0-preview.5`](https://github.com/gonglei007/GGFramework-GGUI/blob/ugui-v0.1.0-preview.5/UGUI/package.json) | [`8ca1383`](https://github.com/gonglei007/GGFramework-GGUI/commit/8ca1383823b0522ab19b1502cdda74c74010faa7) | `e9fd344` | 33 |

- **GGClient**　[GameClient](https://github.com/gonglei007/GGFramework-GGClient/blob/703faac42bb6dea53b04bdcd24c55c6c9a899054/ClientRuntime/Runtime/GameClient.cs) 负责根与会话的生命周期。通过 `RootContext`、`SessionContext` 借用 `IClientContext`，调用者可释放自己创建的子作用域。原有 `Root` 和 `Session` 仍可传给 Flow、Recovery，直接释放活动根或会话会抛出 `InvalidOperationException`。替换时预建新会话，旧会话清理异常汇总后仍切换到新会话并退出通知状态。[边界用例](https://github.com/gonglei007/GGFramework-GGClient/blob/703faac42bb6dea53b04bdcd24c55c6c9a899054/ClientRuntime/Tests/Editor/RuntimeBoundaryTests.cs)
- **GGUser Auth**　[重新登录](https://github.com/gonglei007/GGFramework-GGUser/commit/8546bb1) 使已发出的旧请求失效。同账号和换账号分别覆盖迟到的 200 与 401，旧请求不能覆盖或清空新会话。网络适配器仍取 `26f93c5`。
- **GGNetwork WebSocket**　[重连用例](https://github.com/gonglei007/GGFramework-GGNetwork/blob/f4d6a4f0d26e77d4a8e1508ea1c363fe71b2027c/GGNetwork/Assets/Scripts/Tests/TestWebSocketReconnect.cs) 覆盖通知中重连、连接中断开、清空未完成请求并保留推送订阅。旧连接结束不能关闭新连接。
- **GGUI**　[弹窗用例](https://github.com/gonglei007/GGFramework-GGUI/blob/8337ab8d66e2a807f560fa1ec322450d9e9be29f/GGUI/Assets/Tests/EditMode/UILayerManagementTests.cs) 覆盖缺少弹窗和布局异常，即使只请求 Yes 也按 Cancel 结束，回调一次，下一次可正常操作。独立包由 `8337ab8` 导出到标签提交 `8ca1383`，主分支不带生成目录。

## 验收方法

在隔离克隆中建立候选提交和标签。Unity 使用 Git URL 和独立的进程级本地 Git 映射，先验证候选再推送。对照 Demo 的 manifest、锁文件、Unity PackageCache 与标签归档，66 个 C# 源文件、asmdef 和 package.json 仅统一换行后全部相同。推送后通过 Git 远端引用回读四个标签和 Demo 主分支，均与本轮锁一致。

- 用 [GGClient 验证脚本](https://github.com/gonglei007/GGFramework-GGClient/blob/703faac42bb6dea53b04bdcd24c55c6c9a899054/Validation/Test-Packages.ps1) 分别执行 RuntimeRelease / Runtime 与 Candidate / All。前者固定 runtime 标签，后者从候选提交加载 Runtime、Flow、Recovery。Demo 单独验证旧版 Flow 和 Recovery 与新 Runtime 的兼容性。
- 运行 [Unity 回归脚本](https://github.com/gonglei007/GGFramework-Demo/blob/9ed3ff284cf311eac4abd31bdf920e2989ef0c22/tools/ci/Invoke-UnityRegression.ps1)，分别使用各仓库的 `ci/unity-regression.json`。使用 [Demo 的 11 阶段契约](https://github.com/gonglei007/GGFramework-Demo/blob/9ed3ff284cf311eac4abd31bdf920e2989ef0c22/ci/unity-regression.json) 检查样例资源、Edit Mode、Play Mode、Editor 和 Windows Player。
- 补充验证在同一进程编译 Core 的 GenerationScope 与候选 GameClient、ClientScope，循环启动、阻止非法释放、模拟清理抛错、检查新旧令牌、重启和停止。100 轮全部通过，登记的清理回调共执行 100 次。

## 实测结果

2026-12-25 在 Windows x64 完成。除 Runtime 单包使用 Unity 6000.3.13f1 外，其余均使用 6000.7.0f1。下表 NUnit 项均为零失败、零跳过。Editor 和 Player 的场景断言单列，跨工程存在重复覆盖，不相加计算。

| 隔离工程及报告 | NUnit 通过 / 总数 | 场景或边界验证 |
| --- | --- | --- |
| [GGClient 单包](evidence/p0-lifecycle/GGClient-Runtime.json) | 15/15 | Editor、Windows Mono 各 6/6 |
| [GGClient 四包](evidence/p0-lifecycle/GGClient-All.json) | 46/46 | Editor、Windows Mono 各 15/15 |
| [GGUser](evidence/p0-lifecycle/GGUser.json) | Edit 101/101，Play 14/14 | 同账号与换账号的迟到响应四组全部通过 |
| [GGNetwork](evidence/p0-lifecycle/GGNetwork.json) | 183/183 | close、error、kick、handshake、heartbeat 通知内重连及断开清理通过 |
| [GGUI](evidence/p0-lifecycle/GGUI.json) | 33/33 | 缺少弹窗和布局异常两条取消路径通过 |
| [Demo 9ed3ff2](evidence/p0-lifecycle/Demo.json) | Edit 294/294，Play 15/15 | 契约 11/11 阶段通过，包括样例资源生成和 Windows 构建 |

| Demo 场景 | Editor 通过断言 | Windows Player 通过断言 |
| --- | ---: | ---: |
| 冒烟 | 225 | 224 |
| 生命周期 | 44 + 44 + 44，另有 3 项 Prefab 检查 | 44 |
| 启动 | 90 | 90 |
| UGUI 专项 | 由独立工程及组合场景覆盖 | 14，含 Tab、Shift+Tab 和焦点归还 |

Demo Edit Mode 中 Runtime 15、Flow 7、Recovery 9、Startup 12 项全部通过。单包边界用例与 Demo 的组合场景各自留证。GGUser 主分支在验收提交后仅追加了首页说明（`321aed8`），包与 Demo 均指向 `4df2197`。

首轮遇到 Git 对象传输失败、Unity 包管理器连接超时以及并发导入超时。Demo 在样例资源生成前中止。复核 Git 对象后分批重跑，GGClient 换用新空宿主，其他工程复用导入缓存。GGNetwork、GGUI 和 Demo 复跑时允许单进程最多 3600 秒，测试数量、断言、源码和标签不变。只收录通过整套契约的最终报告。

## 放行边界

- 旧 1.0.0 候选使用 UGUI `e9fd344`。如要将修复纳入正式分发，仍须从新来源重建分发物并补同一候选的安装、升级回退和组合回归。首批 R4 签核仍按[原清单](first-wave-r4-signoff.md)执行。
- [GGUI 实体键鼠](ggui-physical-keyboard-mouse-verification.md)继续待验。自动化 Player 结果不替代人工 Tab、Shift+Tab、Esc 和鼠标点选确认。
- 整组回退基线为 [Demo 622c366](https://github.com/gonglei007/GGFramework-Demo/tree/622c3666e7114c8f70765b2f5fccaa81176c8724)。回退 Runtime 时同步恢复旧的 Session 和 Root 调用及依赖锁。本轮未执行整组回退演练。
