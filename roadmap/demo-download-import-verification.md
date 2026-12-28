# Demo 下载失败清理与 Editor 导入恢复验收

2026-12-28 · [Demo 58e01da](https://github.com/gonglei007/GGFramework-Demo/commit/58e01da9bf55a6bc45e460049ed781680bce1b38) 基于 [main b2db774](https://github.com/gonglei007/GGFramework-Demo/commit/b2db7749e5cfdebf2f2dcd21a703b910ff81ff77)。本次只改动下载冒烟用例。两次 Editor 会话验证的是主线已合入的[纹理导入恢复专项](https://github.com/gonglei007/GGFramework-Demo/blob/58e01da9bf55a6bc45e460049ed781680bce1b38/documents/editor-import.md)。

[本地实测数据](evidence/demo-download-import.json) · [远端验收](#远端-unity-ci) · [远端报告摘要](evidence/demo-download-import-ci.json) · [回归清单](https://github.com/gonglei007/GGFramework-Demo/blob/58e01da9bf55a6bc45e460049ed781680bce1b38/ci/unity-regression.json) · [GitHub Actions](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52299077021) · [正式验收清单](release-acceptance-checklist.md)

## 下载失败要同时满足哪些条件

[回环服务](https://github.com/gonglei007/GGFramework-Demo/blob/58e01da9bf55a6bc45e460049ed781680bce1b38/unity_project/Assets/FrameworkShowcase/HotUpdate/ShowcaseServer.FileDownloads.cs#L39)在访问 `/download-check/failed` 时计数并返回空正文 404。[下载测试](https://github.com/gonglei007/GGFramework-Demo/blob/58e01da9bf55a6bc45e460049ed781680bce1b38/unity_project/Assets/FrameworkShowcase/HotUpdate/ShowcaseSmoke.FileDownloads.cs#L53)关闭该客户端的重试，明确单次超时 25 秒，给驱动清理额外 5 秒。此前默认等待 15 秒，可能先于客户端超时。调整仅作用于这一测试的等待窗口。

- 服务端收到一次请求，客户端读取到 Content-Length 为 0。长度从 −1 开始，未收到响应头的超时无法通过。
- 完成回调只执行一次且返回空值。旧文件仍为 `last-good`，目录下无临时分片。
- 404 由固定服务端路由构造，测试断言依据响应头及失败回调。另在两端日志中逐项核对，取消重试检查通过后、失败清理断言通过前，均仅有一条下载日志，内容为 `HTTP 404, ProtocolError`。Editor 和 Windows Player 各通过 8 条文件下载断言，含上述失败清理、大文件落盘、两种取消、独立关闭和重新下载。

## 两次 Editor 会话

[专项入口](https://github.com/gonglei007/GGFramework-Demo/blob/58e01da9bf55a6bc45e460049ed781680bce1b38/tools/ci/import_recovery.py)在两个独立进程运行，第二次重新加载相同的 RawImage 预制体。六次采样中，目标纹理始终为 4×4，GUID 一致，预制体引用有效。

| 会话 | 操作 | 实测像素及 PNG 摘要前 12 位 |
| --- | --- | --- |
| 首次 | 建立绑定，拒绝 8×4 候选图 | 两次均红，`d0c71ce843d2` |
| 首次 | 写入合格绿图并重导，注入验收异常 | 绿，`d288ef5f9ae4` |
| 首次 | 恢复原字节并重新导入 | 红，`d0c71ce843d2` |
| 重开 | 加载同一预制体 | 红，`d0c71ce843d2` |
| 重开 | 重试发布合格绿图 | 绿，`d288ef5f9ae4` |

共写入两次、恢复一次，验证临时目录与 .meta 均消失。范围限于受控单文件异常恢复，未覆盖进程崩溃、并发写入或多文件事务。

## 远端 Unity CI

2026-12-28 · **[主线作业 52299077021](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52299077021) 通过**。验证 [Demo 58e01da](https://github.com/gonglei007/GGFramework-Demo/commit/58e01da9bf55a6bc45e460049ed781680bce1b38)，CI 合约和 [Unity 回归](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52299077021/job/161766474648) 两个作业均成功。Unity 回归用时 32 分 52 秒，17 个步骤全部通过。见[远端报告摘要](evidence/demo-download-import-ci.json)。

首次启动一次性运行器时，GitHub API 请求在注册前失败。临时启动脚本补充网络瞬断重试后成功注册，运行器使用锁定的 Git 依赖镜像。工作流只执行一次，未改动源码、依赖锁或验收条件。核对运行器上的依赖锁、包清单和下载测试文件，三者均与该提交一致。作业结束后已注销临时运行器。

| 复核范围 | 远端结果 |
| --- | --- |
| 桌面回归 | 11/11。Core 326/326，音频 15/15，Editor 和 Player 冒烟 261/261、260/260，生命周期、启动和 UGUI 全部通过 |
| 下载失败清理 | Editor 和 Player 各 8 条断言与本地逐条相同。从取消重试检查通过到失败清理检查通过，两端各记录一次 HTTP 404，分别位于第 2123 和 1242 行 |
| 性能与 Player 专项 | D3D11 性能和结算、移动、追逐、音频、生命周期、租约、渠道 7 项专项全部通过 |
| Editor 导入恢复 | 两次独立会话、6 个检查点通过。重开后仍为原红图，重试后为绿图。每阶段的 PNG 摘要、像素与本地一致，纹理 GUID 在本轮内保持不变，临时资源已清理 |
| Android 开发包 | ARM64 IL2CPP，44,208,343 字节，96 项资源、签名与原生库导出检查通过。真机运行仍为 NotRun |

远端 APK SHA-256 为 `c71b62925c964737962cd60ac9594739914fe7d01ac474f3425a21df7219679c`。回读 [Actions 报告归档](https://github.com/gonglei007/GGFramework-Demo/actions/runs/52299077021/artifacts/18055949728)，核对 ZIP 摘要后复验其中 11 份 JSON 的提交号和报告内容。归档保留 14 天，仓库内另存 ZIP 与逐份报告的 SHA-256。上述日志行号来自本轮运行器的原始日志，归档仅含脱敏报告。

## 本地完整回归

Unity 6000.7.0f1，独立 Windows 与 Android 检出。保留 85 条依赖锁，含 26 条 Git 依赖。两端首次导入均无缺包，核对了 26 个 Git 提交及桌面缓存包描述。使用 Transport 0.1.0-preview.6（[87067bb](https://github.com/gonglei007/GGFramework-GGNetwork/commit/87067bb990c117f3ac656421df4d5353e82c03c8)）。[上轮 pre.2 演练](transport-observer-verification.md)使用另一组依赖，结果分开记录。

| 范围 | 实测结果 |
| --- | --- |
| CI 合约与脚本 | 11 个阶段、69 项 Python 测试和 PowerShell 语法通过。首次沙箱内两项 Windows 路径测试报错，允许临时目录联接后全量重跑通过 |
| 桌面 11/11 | 资源包和 Windows Player 构建成功。Core 326，音频 15 |
| Editor / Player | 冒烟 261 / 260，生命周期 Editor 3 轮各 44，Player 44，启动 97 / 97。Player UGUI 14 |
| 性能及专项 | D3D11 性能通过，结算、移动、追逐、音频、生命周期、共享租约和渠道七项 Player 专项通过，另完成 Editor 导入恢复 |
| Android | ARM64 IL2CPP 开发包 44,208,335 字节，96 项测试资源，版本、签名、ToLua 和奖励校验原生库导出检查通过。未执行真机运行 |

本地 APK SHA-256 为 `4e1f4ab9da17907056291e5094cee772cd0a58041dfb2023307ae4e8ee18c9eb`。首次桌面运行在 Editor 冒烟结束后因 Unity 辅助进程未按时退出而失败。确认进程退出后换用独立 SSD 临时目录，同一提交从资源包构建开始重跑全部阶段，未修改清理超时或跳过用例。证据中的摘要对应本地构建，远端作业独立生成产物。

本次不改变正式发布准备度。GGUI 实体键鼠、Android 真机运行、正式授权和签署仍待验收。
