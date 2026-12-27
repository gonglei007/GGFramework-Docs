# P2 架构治理与组合回归

2026-12-27 · [验收清单](release-acceptance-checklist.md) · [架构与调用路径](../architecture/runtime-paths.md) · [机器报告及完整摘要](evidence/p2-regression.json)

## 四项结果

| 项目 | 交付和调用证据 | 验收结果 |
| --- | --- | --- |
| P2-01 发送与落盘 | [GGNetwork 队列与用法](https://github.com/gonglei007/GGFramework-GGNetwork/tree/outbox-v0.1.0-preview.2/GGNetwork/Packages/com.gonglei.ggframework.ggnetwork.outbox) · [Demo 宿主](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/FrameworkShowcase/ShowcaseSmoke.Outbox.cs) | 独立 GGNetwork 197/197，含 Outbox 6 项。两组候选在 Editor 与 Player 均执行满队拒绝、过期写者冲突、显式替换与迟到确认、重开文件按序确认。 |
| P2-02 历史命名 | [包名、程序集、命名空间与迁移规则](../architecture/package-names.md) | 27 包、27 程序集，5 组兼容规则通过。保留 Audio、Persistence 等旧入口，迁移安装来源时无需整体重命名类型。 |
| P2-03 API 基线 | [逐程序集签名](../architecture/api/README.md) · [索引](../architecture/api/index.json) | 最终基线 1,393 条。分发版本与维护树均零差异。仅将临时裸库的 GGNetwork 切回 550c588，检查器以退出码 1 报告 6 条缺失，包含枚举、三个枚举值和两个方法。 |
| P2-04 源码副本 | [维护归属和例外](../architecture/source-copies.md) · [逐文件清单](../architecture/source-copies.json) | 检查 10 仓 2,399 个 C# 文件，另比对 67 个分发文件。59 组维护源对应 65 份兼容文件，25 份相同、40 份存在差异。另审查 10 组同名或独立适配，无新增未登记副本。 |

[跨仓检查](../.github/workflows/package-governance.yml)在 Docs 推送、拉取请求、每日定时和手动触发时执行，读取锁定提交与最新主线。提交更新基线后仍输出相对历史签名的增删。检查面向 C# 源码，不能证明 ABI、Prefab 序列化和运行时语义兼容。Docs 的锁、命名与副本测试 15/15，Roslyn 测试通过。合并版 Demo CI 工具测试 44/44。

## Outbox 升级注意事项

- [独立标签 bba683d](https://github.com/gonglei007/GGFramework-GGNetwork/commit/bba683dbe648c658b215f637be02b1ff15f94732) 提供 `outbox-v0.1.0-preview.2`。[宿主 f7ac625](https://github.com/gonglei007/GGFramework-GGNetwork/commit/f7ac62566815f4c587112c8ec49f2bb1d638445f) 仅补齐内嵌包锁。已比对两个提交的 Outbox 目录，内容相同。
- 旧 `Enqueue` 对重复 ID 返回 false，满队时改为抛出 InvalidOperationException。建议使用 `TryEnqueue` 区分 Added、Duplicate、Full，满队时由调用方保留待发项。旧快照去重后仍超容量时拒绝打开，先迁移或增容。仅对独立的可丢弃遥测流调用 `EnqueueDroppingOldest` 并处理被移除的记录。
- 写入成功且队首更换时清零 RetryAt。仅删除尾项或写盘失败均保留原队首的等待时间。GGData 提供 CompareExchangeTextFile，Demo 注入快照写入并定义序列化、过期和确认策略，GGNetwork 与 GGData 没有新增包依赖。
- 回退时恢复相应的宿主源码、manifest 和锁文件。旧实现会在溢出时移除最旧记录，生产队列回退前须排空或迁移数据。演练使用隔离文件和模拟确认，未验证生产支付、奖励上报或订单对账。

## 同一工程升级、回退与再升级

Unity 6000.7.0f1，同一隔离工程保留 Library。第一组基于上轮主线，第二组纳入并行发布的 HotUpdate preview.10。每组只有 Outbox 的包安装发生增减。推送前通过隔离 Git 对象解析 UPM，核对安装缓存与打包来源。每阶段重新构建 Windows x64 Mono Player，并执行 D3D11 性能检查。

| HotUpdate · 操作 | Demo | EditMode | PlayMode | Editor 冒烟 | Player 冒烟 | 回归阶段 | D3D11 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| preview.9 · 基线 | [bc10873](https://github.com/gonglei007/GGFramework-Demo/commit/bc10873ea5cf67721b3bcff5521722cf03eae0c4) | 313 | 15 | 241 | 240 | 11/11 | 通过 |
| preview.9 · 升级 | [1b8da13](https://github.com/gonglei007/GGFramework-Demo/commit/1b8da13c537db581e86f5ecfeec0a751c6e8485b) | 319 | 15 | 245 | 244 | 11/11 | 通过 |
| preview.9 · 回退 | [bc10873](https://github.com/gonglei007/GGFramework-Demo/commit/bc10873ea5cf67721b3bcff5521722cf03eae0c4) | 313 | 15 | 241 | 240 | 11/11 | 通过 |
| preview.9 · 再升级 | [1b8da13](https://github.com/gonglei007/GGFramework-Demo/commit/1b8da13c537db581e86f5ecfeec0a751c6e8485b) | 319 | 15 | 245 | 244 | 11/11 | 通过 |
| preview.10 · 基线 | [283d1a9](https://github.com/gonglei007/GGFramework-Demo/commit/283d1a9d87ba852a46fe1e0d6cad4178007b4cf6) | 313 | 15 | 248 | 247 | 11/11 | 通过 |
| preview.10 · 升级 | [eb01038](https://github.com/gonglei007/GGFramework-Demo/commit/eb01038309f4ec10a67b3988ed2b817cf055a0b8) | 319 | 15 | 252 | 251 | 11/11 | 通过 |
| preview.10 · 回退 | [283d1a9](https://github.com/gonglei007/GGFramework-Demo/commit/283d1a9d87ba852a46fe1e0d6cad4178007b4cf6) | 313 | 15 | 248 | 247 | 11/11 | 通过 |
| preview.10 · 再升级 | [eb01038](https://github.com/gonglei007/GGFramework-Demo/commit/eb01038309f4ec10a67b3988ed2b817cf055a0b8) | 319 | 15 | 252 | 251 | 11/11 | 通过 |

两组共 88 个阶段和 8 次 D3D11 检查。每组两次基线和两次升级的安装快照分别逐字节相等。最终候选覆盖 25 包、237 个源码与清单文件、15 条内部依赖，版本差异为零。最终锁的 LF 规范化 SHA-256 为 `318dd0476652553ffeef36cfc5547ff5e0a1cd0073531ab9a37d60ea3fd51c51`。

两组再升级后均另跑 Windows Player 服务重启结算、相机与角色移动、动态 NavMesh 追逐。合并版 `eb01038` 另从隔离检出构建 Android ARM64 IL2CPP 开发包并检查签名和内容。APK SHA-256 为 `b91dc21a02457e7f6a65e334cf4979ab86bf713508f24b728acfe4c7fedaf13b`。

## 推送后复验

两仓均通过 CI 契约检查和 Unity 作业。下表摘要对应上传的验收报告，完整值见[机器报告](evidence/p2-regression.json)。本机 APK 的摘要另列在上文。

| 仓库 | GitHub Actions | 提交 | 报告归档 SHA-256 前 12 位 |
| --- | --- | --- | --- |
| GGNetwork | [通过 · 51980739216](https://github.com/gonglei007/GGFramework-GGNetwork/actions/runs/51980739216) | `f7ac625` | `54e2733161ba` |
| Demo | [通过 · 51980774126](https://github.com/gonglei007/GGFramework-Demo/actions/runs/51980774126) | `eb01038` | `0b53b88d59bc` |

Demo 首次作业因执行器失联中止，第二次的四项 Outbox 检查均通过，随后 Editor 在 Hit particles emit 超时。第三次仍使用同一提交、原有 15 秒断言和全部用例，将执行目录移至 SSD，重新导入后通过。尚不能确定超时根因，慢盘冷启动的稳定性仍需跟踪。执行器登记时对 GitHub API 的临时网络失败做了有限重试，未修改测试脚本。

Docs 初次提交 [f56fec9](https://github.com/gonglei007/GGFramework-Docs/commit/f56fec9f30bec581a3689e19677c225d80d62fb6) 的 [公开 API 和源码归属](https://github.com/gonglei007/GGFramework-Docs/actions/runs/51980809605)、[README 检查](https://github.com/gonglei007/GGFramework-Docs/actions/runs/51980809599)、[Pages 部署](https://github.com/gonglei007/GGFramework-Docs/actions/runs/51980810039)通过。回读[线上架构图](https://gonglei007.github.io/GGFramework-Docs/architecture/ggframework-architecture.html)，两份嵌入数据与版本库一致。

## 未计入通过数的尝试

- GGNetwork 冷导入在内置图标导入时达到 30 分钟上限。补齐内嵌包锁，独立复跑仍使用 30 分钟上限。
- 第一组首次升级时，四项 Outbox 检查已经通过，Editor 冒烟在特效加载期间触发 100 秒看门狗。另两次基线分别遇到辅助进程未及时退出、StaleApprovalNeverSwitchesCurrent 在 File.Replace 时发生 IOException。未调整测试断言、超时阈值或吞掉异常。保留失败记录后使用全新报告目录串行复跑。
- 第二组回退时 Unity 报告共享存储状态不可用（FatalUDSInitSharedDataUnusable），未生成启动报告。确认无进程占用后，保留同一 Library 和前两阶段的完整报告，从回退第一项重新跑满 11 阶段，再执行再升级。失败尝试没有计入结果。
- [旧 GGUser 适配器](../architecture/source-copies.md)缺少对话框注入时可能自动接受退出，现有测试约定返回 true。保留旧契约，需单独审查退出语义。GGUI 实体键鼠、Android 真机、真实渠道 SDK 和 R4 签核仍待验收。未发布 1.0.0。
