# 首批三包候选组合验收

**2026-12-09。** 在同一个隔离 Demo 切换已锁定的预览、三包候选和回退组合。资格验证基于 Unity 6000.3.13f1、Windows x64 Mono Player，图形 UGUI 阶段启用 Direct3D 11。三份候选 tarball 按各包验收记录的 SHA-256 校验，其他十个 GGFramework 包沿用 Demo 原锁提交。 [Demo 回归契约](https://github.com/gonglei007/GGFramework-Demo/blob/221a7a0b6d7199e3f734144697f0405271d410dc/ci/unity-regression.json) · [实测结果、锁文件与 SHA-256](evidence/first-wave-combination-rc-results.json)

## 版本与迁移

| 阶段 | Core / Transport / UGUI/TMP |
| --- | --- |
| 预览基线 | 0.4.0-preview.3 / 0.1.0-preview.5 / 0.1.0-preview.4 |
| 三包候选 | 1.0.0-rc.2 / 1.0.0-rc.1 / 1.0.0-rc.1 |
| 回退到预览基线 | 0.4.0-preview.3 / 0.1.0-preview.5 / 0.1.0-preview.4 |

组合演练从 Demo 已接入的 Core 0.4.0-preview.3 出发。Core 对 0.3.0 的独立宿主升级回退已在 Core 专项验收中完成。

Unity 在每个阶段回读三个运行时程序集的实际 UPM 来源与版本。回退后的依赖锁与预览基线逐字节一致。两份现有 Demo 场景、三份既有覆盖层 Prefab 的 GUID、内容哈希和脚本绑定在三个阶段一致，缺失脚本数为零。候选读入预览版生成的 GZip 文件与 CAS 文本配置，并写出新版本的数据。回退后预览版成功读回候选写出的 GZip、配置和预览备份，拒绝过期写入。

## 完整回归

| Demo 阶段 | 预览基线 | 三包候选 | 回退 |
| --- | --- | --- | --- |
| 样例 Bundle | 通过 | 通过 | 通过 |
| Edit Mode | 158 | 158 | 158 |
| Audio Play Mode | 15 | 15 | 15 |
| Editor 冒烟 | 104 | 104 | 104 |
| Editor 生命周期（两轮、汇总、Prefab） | 42 / 42 / 42 / 3 | 42 / 42 / 42 / 3 | 42 / 42 / 42 / 3 |
| Windows Player 构建 | 通过 | 通过 | 通过 |
| Player 通用冒烟 | 103 | 103 | 103 |
| Player 图形 UGUI | 10 | 10 | 10 |
| Player 生命周期 | 42 | 42 | 42 |

表中数字为对应报告的通过数。基线、候选和回退分别运行仓库的完整回归契约与证据校验器。保留每个阶段的报告哈希、生成产物哈希与退出码。

升级与回退的第一次 CI 尝试在样例 Bundle 阶段未产出 showcasegroups-dependency。CI 单独移走输出文件后，Unity 按增量构建复用了其余输出。将隔离目录中的整个 ShowcaseBundles 生成目录归档后，以同一包、锁和原 CI 契约重跑。正式发布流水线应能在重复运行时复验生成产物。

回退演练结束后，将隔离 Demo 重新锁到三包候选。重建 Windows x64 Mono Player，图形 UGUI 专项复验通过 10 项，重新解析的依赖锁与候选验收锁逐字节一致。

## GGUI 键鼠证据

同一组三份候选归档另在独立图形宿主通过 54 项断言。模拟鼠标按下和释放经过 StandaloneInputModule、图形射线检测和 Button 回调，模拟 Submit 经过该输入模块提交给当前选择。另验证 Tab、Shift+Tab、Escape 模态命令及焦点恢复。

原 Player 的实体实测报告 Tab／Shift+Tab 无明显变化。后续前台输入对照确认焦点确实移动，Demo 已补可见焦点描边，修复版通过 14 项图形 UGUI 回归。按用户安排，修复后使用自动化输入复验，实体键鼠仍待在修复版 Player 上复验。 [定位与实测](ggui-physical-keyboard-mouse-verification.md#焦点问题定位与修复) Demo 修复已推送，推送后的 Windows 前台自动复测也通过。 [复测结果](ggui-physical-keyboard-mouse-verification.md#推送后的自动复测)

## 正式放行仍待完成

- 完成尚未通过的实体输入项并复验。
- 维护人确认首发 API、平台、输入范围及回退承诺，签署授权并核对随包许可证与第三方声明。
- 生成正式标签和分发物，回读版本、包 SHA-256、分发说明与依赖锁，更新正式入口。在最终分发组合复跑完整 Demo 回归并记录放行人。
