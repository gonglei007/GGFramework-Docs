# 首批 1.0.0 待分发包验收

**2026-12-09。** Core、GGNetwork Transport 和 GGUI UGUI/TMP 的 1.0.0 归档已生成并在隔离 Demo 实测。公开分发仍待授权和签署。 [机器可读证据与 UPM 锁](evidence/first-wave-1.0.0-qualification.json)

## 分发文件清点与授权核对

| 包 | 实际包内内容 | 依赖 |
| --- | --- | --- |
| Core | Runtime、Tests、Documentation~、安装说明和变更记录，共 74 个文件 | 包清单无依赖声明 |
| GGNetwork Transport | 独立 Runtime、安装说明和变更记录，共 22 个文件 | `com.unity.modules.unitywebrequest@1.0.0` |
| GGUI UGUI/TMP | 独立 Runtime、安装说明和变更记录，共 79 个文件 | `com.unity.ugui@2.0.0`、`com.unity.modules.animation@1.0.0` |

三个 GitHub 仓库为公开仓库，许可证检测字段均为空。核对了包清单、逐文件导出清单和导出源码的许可证标记。本轮三份归档均缺少包级许可证或授权链接，当前未找到适用于这三份分发物的公开分发授权凭据。Transport 仓库的 WebSocket 声明和 GGUI 完整工程的 Loxodon 声明各自适用于其组件目录。 [GitHub 仓库授权说明](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository) · [Unity UPM 清单中的许可证字段](https://docs.unity3d.com/6000.3/Documentation/Manual/upm-manifestPkg.html)

UGUI/TMP 引用 Unity UGUI 2.0.0 的程序集，组件许可证在 Unity 包缓存中明确为 Unity Companion License。GGUI 归档由脚本、程序集定义、说明和元数据组成，Unity 的 UGUI/TMP 源码资源、字体和 DLL 由其自己的 UPM 依赖提供。Transport 则依赖 Unity 内置 UnityWebRequest。请维护人核实来源、授权主体、应附声明及分发方式。 [Unity Companion License](https://unity.com/legal/licenses/unity-companion-license)

## 版本、归档与锁回读

| 包 | 文件 | SHA-256 | Unity 回读 |
| --- | --- | --- | --- |
| Core | `com.gonglei.ggframework.core-1.0.0.tgz` | `80bcc79242cda91371960f9614f08df71e0da399551822d70dafa4527b179089` | `1.0.0` / LocalTarball |
| GGNetwork Transport | `com.gonglei.ggframework.ggnetwork.transport-1.0.0.tgz` | `d31851f3ed574ec35164b735848e995df749d33816c876d7312fb06a5b2facd2` | `1.0.0` / LocalTarball |
| GGUI UGUI/TMP | `com.gonglei.ggframework.ggui.ugui-1.0.0.tgz` | `8179b9bcf683cac1c5df56d1ec1ca4b57011dbe9eadf8a0c3ede2a5ff18cfa00` | `1.0.0` / LocalTarball |

每份归档重新解包并逐文件比对。与已验收候选相比，差异集中在 package.json 的版本、安装说明、变更记录、新增变更记录的 .meta，以及 Core 示例文档中的源码链接。五个原先指向包外文件的链接已改为对应源码提交的固定链接。运行时、测试、原有 .meta 和依赖声明逐字节一致。Unity 实际从 LocalTarball 解析三个 1.0.0 程序集，Unity 会为缓存清单加入 _fingerprint。去除该字段后清单内容与归档一致，缓存中的运行时源码、程序集定义及 README 哈希也与归档一致。

Demo 从已推送的 `0db41e3f17a689894dc97eeeb48cce56e9865893` 检出。首轮 Edit Mode 有一项失败，UGUI 共跑出 14 条证据，但旧断言要求恰好 10 条。隔离检出的本地提交 `641a8b70728ce31b838858950f9b0d47c0082043` 仅修正该测试期望，逐项检查四条焦点证据。十个其他 GGFramework 包保持此前锁定提交。回归前后的 UPM 锁字节一致，SHA-256 为 `60ac7bbf43cb94cad7d2b261ee67a4ec8d11170e70026e47cc9a65841015b398`。 [Demo 回归契约](https://github.com/gonglei007/GGFramework-Demo/blob/0db41e3f17a689894dc97eeeb48cce56e9865893/ci/unity-regression.json)

### 仍声明旧依赖下限的消费者

| 消费包 | 声明的依赖 | Demo 实际解析 |
| --- | --- | --- |
| `com.gonglei.ggframework.ggnetwork.httpdns` | `com.gonglei.ggframework.ggnetwork.transport@0.1.0-preview.5` | `1.0.0` |
| `com.gonglei.ggframework.gguser.auth.ggnetwork` | `com.gonglei.ggframework.ggnetwork.transport@0.1.0-preview.3` | `1.0.0` |
| `com.gonglei.ggframework.gguser.channels` | `com.gonglei.ggframework.core@0.2.0` | `1.0.0` |

以上组合通过了直接固定 1.0.0 的 Demo 回归。对外发布前，由维护人决定相应消费包的最低依赖版本与发布顺序。

## 完整 Demo 回归

Unity `6000.3.13f1`，Windows x64 Mono Player。仓库契约校验了所有九阶段的退出码、报告和产物。

| 阶段 | 实测结果 |
| --- | --- |
| 样例 Bundle | 通过 |
| Edit Mode | 158/158 |
| Audio Play Mode | 15/15 |
| Editor 冒烟 | 104 项 |
| Editor 生命周期与 Prefab | 42 / 42 / 42 / 3（两轮、汇总、Prefab） |
| Windows Player 构建 | 通过 |
| Player 通用冒烟 | 103 项 |
| Player 图形 UGUI | 14 项 |
| Player 生命周期 | 42 项 |

图形 UGUI 运行了带焦点描边的专项检查。实体键鼠按本轮安排暂留待验。

## 仍需人工确认

- 权利人确认各包现有源码和贡献来源的可分发范围，确定对外许可，随最终包加入经批准的 LICENSE 或对应清单字段及适用的第三方声明。
- 各维护人签署首发 API、支持矩阵和维护责任，确认 GGUI 实体键鼠验收和下游三处旧依赖声明的发布策略。将已验证的 Demo 测试修正纳入正式回归基线。
- 授权文件进入包后重算 SHA-256。创建正式标签或分发入口后，从该入口回读版本、最终字节和依赖锁，以实际分发组合通过完整 Demo 回归后签署放行。
