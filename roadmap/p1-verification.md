# 五项 P1 架构与兼容性验收

2026-12-26 · [正式发布验收清单](release-acceptance-checklist.md) · [框架快照](../architecture/framework-inventory.md) · [运行路径](../architecture/runtime-paths.md) · [本机分阶段报告、依赖锁和 SHA-256](evidence/p1-regression.json)

## 修复范围和独立验证

| 模块 | 变更与调用边界 | Unity 6000.7.0f1 实测 |
| --- | --- | --- |
| P1-01 GGNetwork [550c588](https://github.com/gonglei007/GGFramework-GGNetwork/commit/550c58821557a5f892f97ee2fffd343712902a2f) | WebSocket preview.4 用 RequestAsync / RequestJsonAsync 同时回收请求和协议路由。Demo 的回显、积分订阅和补拉使用单次超时或取消，重试仍由业务决定。 | 192/192。100 个无响应请求全部超时后，两张表均为零。覆盖取消单个请求后继续收包、迟到及重复响应、未连接、编码/发送失败和关闭。Demo 另用回环连接在取消和超时后完成回显。 |
| P1-02 GGResource [0265c13](https://github.com/gonglei007/GGFramework-GGResource/commit/0265c13c0452558528062a124bb1bd9d6a4c137c) | Groups preview.5 只允许包内改计数。业务从 FindAsset、ListenAsset、AcquireAsset 读取资源，通过 Inspect 观察原实例，生产者使用 RegisterAsset。Loading 0.1.3 与 Groups 成对升级。 | EditMode 56/56、PlayMode 3/3。篡改兼容字典不影响登记表。最小宿主使用 Git UPM 往返 Groups preview.4 / Loading 0.1.2 与新组合，依次通过 24、25、24、25 项。Demo 只装 Groups。 |
| P1-03 GGUI [3f86e93](https://github.com/gonglei007/GGFramework-GGUI/commit/3f86e93b3a1b776688b35e0e25a3a4f783f2b5a3) · [UGUI 导出](https://github.com/gonglei007/GGFramework-GGUI/tree/12fa7c74c398ea730664c0c75cd1fbb10953b403/UGUI) | preview.6 在 Init 成功后发布 Implementation，拒绝重入。自有实现失败时释放一次，借用实现由提供方回收。 | 37/37。原 33 项和 4 项故障注入均通过。覆盖失败重试、初始化中销毁、另一个 Canvas 的监听不受影响。Editor 和 Player 另验证真实后端接替失败实现。 |
| P1-04 GGUser [11f54c9](https://github.com/gonglei007/GGFramework-GGUser/commit/11f54c9868ec22b79da4397eb2da60d5f55f695b) | Channels 和 Session 维持 preview.2。新增[兼容测试](https://github.com/gonglei007/GGFramework-GGUser/blob/11f54c9868ec22b79da4397eb2da60d5f55f695b/Packaging/verify-session.py)与混装检查，未改包版本。 | EditMode 102/102、PlayMode 14/14。旧 DLL 不重编译，在四次 Mono 进程中解析两个转发类型，并验证登录、退出和换号。直接引用 Hosting 重新编译也通过。 |
| P1-05 GGHotUpdate | 保持 preview.9。用[持久化验证工具](https://github.com/gonglei007/GGFramework-Demo/blob/bc10873ea5cf67721b3bcff5521722cf03eae0c4/tools/ci/verify_upgrade_state.py)补验历史版本和当前版本。 | 同一受控目录跨五次 Editor 进程，覆盖中断续传、未确认启动、撤回后重启及旧版本回读。见下文。 |

### 接口迁移

- 旧 Request / RequestJson 保留成功回调，等待上限 30 秒。新任务接口显式指定正整数毫秒。取消本地等待不保证服务器撤销业务操作。
- GetTable 返回独立副本。GetTable、Find、FindBundle、Listen 在 0.1.x 保留兼容入口，最早在 0.2.0 移除。直接读写旧 refCount 字段的预编译 DLL 需重新编译。Demo 仅在兼容测试中调用旧 Listen，组的生产者仍可提供条目工厂。
- UIHost 支持显式初始化的编辑模式宿主接收销毁通知。借用后端的外部副作用由提供方清理。初始化前拒绝的重复或重入调用不会转移所有权。
- GGUser 使用 channels-v0.1.0-preview.1 的源文件编译原 Channels 程序集，固定当前 Core 以隔离类型迁移变量。测试 DLL 的 SHA-256 为 `b5773de694a6b7ea788777d060672579cd43c56961f7c968edb77368176428f1`。旧 Channels 配新 Session、新 Channels 缺 Session、Session 版本不匹配均在依赖检查处拒绝。全程使用模拟渠道 SDK。

## 两组同工程升级回退

每一组按表中顺序在同一隔离 Unity 工程中切换宿主源码、manifest 和 Git UPM 锁，保留 Library。推送前用本地 Git 对象解析候选标签，每阶段核对缓存文件和版本，并重新构建 Windows x64 Mono Player。每组两次 A 和两次 B 的实装报告分别逐字节一致。

| 阶段 | Demo | EditMode | PlayMode | Editor 冒烟 | Player 冒烟 | 回归阶段 | D3D11 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 历史 · 基线 | [1b265e7](https://github.com/gonglei007/GGFramework-Demo/commit/1b265e7fcd4bd002af51fa4ddec47c1f2ae7c4f6) | 298 | 15 | 225 | 224 | 11/11 | 通过 |
| 历史 · 升级 | [0bd0476](https://github.com/gonglei007/GGFramework-Demo/commit/0bd04764f1eca8a49668400ed35e84ac1d365475) | 298 | 15 | 230 | 229 | 11/11 | 通过 |
| 历史 · 回退 | [1b265e7](https://github.com/gonglei007/GGFramework-Demo/commit/1b265e7fcd4bd002af51fa4ddec47c1f2ae7c4f6) | 298 | 15 | 225 | 224 | 11/11 | 通过 |
| 历史 · 再升级 | [0bd0476](https://github.com/gonglei007/GGFramework-Demo/commit/0bd04764f1eca8a49668400ed35e84ac1d365475) | 298 | 15 | 230 | 229 | 11/11 | 通过 |
| 本轮 · 基线 | [6183ce7](https://github.com/gonglei007/GGFramework-Demo/commit/6183ce720e9c19ef7926127ceb4b4ef617ca53ca) | 312 | 15 | 239 | 238 | 11/11 | 通过 |
| 本轮 · 升级 | [1c1a5c4](https://github.com/gonglei007/GGFramework-Demo/commit/1c1a5c49bb52d313718181fcaf5ff9fe6ea9df27) | 313 | 15 | 241 | 240 | 11/11 | 通过 |
| 本轮 · 回退 | [6183ce7](https://github.com/gonglei007/GGFramework-Demo/commit/6183ce720e9c19ef7926127ceb4b4ef617ca53ca) | 312 | 15 | 239 | 238 | 11/11 | 通过 |
| 本轮 · 再升级 | [1c1a5c4](https://github.com/gonglei007/GGFramework-Demo/commit/1c1a5c49bb52d313718181fcaf5ff9fe6ea9df27) | 313 | 15 | 241 | 240 | 11/11 | 通过 |

两组共 88 个阶段、8 次 D3D11 检查。每阶段还验证启动、生命周期、UGUI 和音频。本轮候选安装 24 个框架包，核对 232 个源码与清单文件、15 条内部依赖，差异为零。锁文件 SHA-256 为 `7a7f9b280ee817404ada0ad2143c8a3e5cf693596c5a83ad2be4b9d7192bfe68`。Demo CI 工具测试在四阶段候选通过 39 项，合并版通过 43 项、文档依赖锁测试 2 项通过。

本轮再升级后另用同一 Windows Player 和三次服务器进程验证结算恢复。候选 Android 开发包通过 arm64-v8a、IL2CPP、资源与签名检查，APK SHA-256 为 `54c45ded77d29831a5350b1ae3ec2d688a4b402f56d22da6a4ae48a31aa08013`。因系统盘空间有限，本机 Android 检出使用 E 盘临时目录。

## 合并版补验

演练期间 Demo 主分支合入 [6ac62bb](https://github.com/gonglei007/GGFramework-Demo/commit/6ac62bbcaa48f05a9e19b5bef8b1bd054c66ca81)。本轮候选 [1c1a5c4](https://github.com/gonglei007/GGFramework-Demo/commit/1c1a5c49bb52d313718181fcaf5ff9fe6ea9df27) 与该版本合并为 [bc10873](https://github.com/gonglei007/GGFramework-Demo/commit/bc10873ea5cf67721b3bcff5521722cf03eae0c4)。README、在线架构图和版本矩阵按[自动同步规则](../tools/read-demo-lock.mjs)标注最后修改依赖锁的 `1c1a5c4`。完整宿主的远端验收提交为 `bc10873`。两次检出的 manifest、锁和 24 包实装快照完全相同。

| 阶段 | Demo | EditMode | PlayMode | Editor 冒烟 | Player 冒烟 | 回归阶段 | D3D11 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 合并后独立复跑 | [bc10873](https://github.com/gonglei007/GGFramework-Demo/commit/bc10873ea5cf67721b3bcff5521722cf03eae0c4) | 313 | 15 | 241 | 240 | 11/11 | 通过 |

这 11 个阶段另行计数。合并后 Windows Player 另通过跨服务重启结算、角色移动与相机读回、NavMesh 追逐与动态绕障。上文 APK 对应合并前的四阶段候选。

## 热更新持久化复验

在另一套隔离工程中为下载服务器、下载场景和启动保护场景加入测试探针。每次启动独立的 Unity 进程，复用专用数据目录，运行后恢复测试源码。未更改包代码。这五次补充验证单独计数。

| 进程 | 版本 | 持久化结果 |
| --- | --- | --- |
| 1 | [1b265e7](https://github.com/gonglei007/GGFramework-Demo/commit/1b265e7fcd4bd002af51fa4ddec47c1f2ae7c4f6) · preview.7 | 留下 256 KiB 文件的前半段。v1 确认为健康版本，v2 未确认即结束进程。 |
| 2 | [0bd0476](https://github.com/gonglei007/GGFramework-Demo/commit/0bd04764f1eca8a49668400ed35e84ac1d365475) · preview.8 | 从第 131072 字节续传，逐字节比对完整文件。允许 v2 试启动一次，仍不确认。另在独立场景撤回 v2，恢复并确认 v1。 |
| 3 | [1b265e7](https://github.com/gonglei007/GGFramework-Demo/commit/1b265e7fcd4bd002af51fa4ddec47c1f2ae7c4f6) · preview.7 | 两次未确认后回到健康 v1。旧版读取新版撤回状态只恢复 v1，手动回滚不能激活已撤回的 v2。 |
| 4 | [0bd0476](https://github.com/gonglei007/GGFramework-Demo/commit/0bd04764f1eca8a49668400ed35e84ac1d365475) · preview.8 | 两个场景仍为 v1，已撤回资源不能激活。 |
| 5 | [695c62e](https://github.com/gonglei007/GGFramework-Demo/commit/695c62ea921f2a618f9636416bdd3b90eace88d0) · preview.9 | 在原目录恢复 v1，手动回滚仍受撤回保护。该版本的 HotUpdate 与本轮候选相同。 |

镜像测试覆盖 404 后切换、超大响应拒绝、授权失败停止切换和摘要校验。历史回归也检查了无效发布签名、过期授权、渠道与平台不匹配。测试覆盖正常进程退出时保留未确认启动、模拟传输中断和重启，未模拟设备断电。

## 首次失败和复跑

- GGUI 首轮新增用例中，重试后销毁的两项失败。补齐显式初始化的编辑模式宿主销毁通知，重新跑完 37 项，再从通过的提交导出独立包。
- 第一次跨进程续传时，模拟服务器重启后又截断了首个 Range 请求。新增只对恢复阶段生效的首次 Range 应答，从全新目录跑完五次进程，仍要求断点和最终字节完全匹配。
- 与 Android 构建并行时，本轮基线 [6183ce7](https://github.com/gonglei007/GGFramework-Demo/commit/6183ce720e9c19ef7926127ceb4b4ef617ca53ca) 的大文件下载冒烟超时。等待构建结束后保持原阈值及代码，重新连续完成四阶段。上表不计入失败轮次。

## GitHub Actions 最终复核

五个仓库的 CI 契约检查和 Unity 作业均已通过。以下摘要来自 GitHub Actions 的验收产物，完整摘要、工作流与作业编号见[机器报告](evidence/p1-regression.json)。摘要对应上传的报告归档，APK 文件摘要另列在上文。

| 仓库 | 运行 | 提交 | 验收产物 SHA-256 前 12 位 |
| --- | --- | --- | --- |
| GGNetwork | [通过 · 51945815676](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/51945815676) | `550c588` | `79e7bf8de976` |
| GGResource | [通过 · 51945849055](https://github.com/gonglei007/GGFramework-GGResource/actions/runs/51945849055) | `0265c13` | `0df919713419` |
| GGUI | [通过 · 51945882433](https://github.com/gonglei007/GGFramework-GGUI/actions/runs/51945882433) | `3f86e93` | `17bbbd413fa2` |
| GGUser | [通过 · 51945916840](https://github.com/gonglei007/GGFramework-GGUser/actions/runs/51945916840) | `11f54c9` | `2c3651edd587` |
| Demo | [通过 · 51945949553](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51945949553) | `bc10873` | `16312c0d9aaa` |

合并版 Demo 在独立执行器重新导入 Git 包，依次通过桌面回归、D3D11 性能、结算、角色移动、NPC 追逐、Android ARM64 IL2CPP 开发包构建和 APK 检查。未运行 Android 真机。

## 发布边界

未发布 1.0.0。GGUI 实体键鼠、Android 真机、真实渠道 SDK 和 R4 授权与发布签核仍待验收。上述回退仅覆盖工程、包和受控热更新数据，不包含生产数据回滚。
