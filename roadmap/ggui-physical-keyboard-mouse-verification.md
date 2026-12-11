# GGUI 实体键鼠验收

**2026-12-09。** 在首批三包候选组合保留的 Windows x64 Mono Player 中，由操作者使用实体键盘和鼠标进行实测。运行环境为 Unity 6000.3.13f1 和 Direct3D 11。Core 1.0.0-rc.2、GGNetwork Transport 1.0.0-rc.1 和 GGUI UGUI/TMP 1.0.0-rc.1 的归档校验值与前次组合回归一致。 [组合实测与构件摘要](evidence/first-wave-combination-rc-results.json)

| 核验项 | 操作者观察 | 结果 |
| --- | --- | --- |
| 鼠标进入 UGUI 首页，再打开对话框 | 日志确认 UGUI 首页已启动。对话框打开和初始焦点未单独确认。 | 未确认 |
| Tab / Shift+Tab 模态焦点循环 | 操作者报告第二步「没有效果」。用 Enter 核对焦点的补测尚无结果。 | 未通过 |
| Esc 关闭、Cancel 和焦点归还 | 尚无逐项结果。 | 未确认 |
| 鼠标 Yes 确认 | 尚无逐项结果。 | 未确认 |

首轮操作者报告 Tab / Shift+Tab「没有效果」，焦点循环未通过本轮验证。仍需确认按键是否改变选中按钮，并补齐 Esc、焦点归还和鼠标 Yes 的逐项结果。

验收使用保留的 Player 原始构建。Player 日志快照确认 Direct3D 11 与 UGUI 首页载入，焦点移动、物理按键和对话框结果由操作者逐项确认。硬件型号未记录。

| 构件 | SHA-256 |
| --- | --- |
| GGFrameworkDemo.exe | 47b23bfad0dbb1200a41daae299396c49924b87c0222e2e4258687a3505334a0 |
| UPM 依赖锁 | 6be07bd8c8d52a3e8a322e070f463b14beca97d0da3af99e3f7bda9b6bc29c87 |
| Player 日志快照 | 070a2f0bdfd991f7c6dfa944e75a71d43623fe8e1701f0a141e5d2a4d74c25fa |

实体输入证据适用于 Windows x64 Mono Player 的 Legacy Input Manager、StandaloneInputModule、Overlay Canvas 和单 EventSystem 组合。最终分发包、授权和发布签署沿用正式放行清单。 [验收清单](release-acceptance-checklist.md)

## 焦点问题定位与修复

以原版 Player 前台窗口为目标，通过 Windows SendInput 注入按键并读取界面。直接 Enter 得到 Cancel，Tab 后 Enter 得到 Yes，Tab 后按 Shift+Tab 再 Enter 得到 Cancel。原版选中与普通按钮底色分别为 RGB (31, 101, 173) 和 (32, 105, 180)，不足以让操作者辨认焦点移动。

Demo 使用现有 UGUIFocusRing 为 EventSystem 选中的按钮绘制 3 像素描边，描边不接收鼠标射线。Tab、Shift+Tab 和 Esc 处理沿用 GGUI 包。修复源码已推送至 GGFramework-Demo 的 main，提交 0db41e3。三包归档、UPM 锁和 GGUI 程序集与原测试一致。 [Demo 修复提交](https://github.com/gonglei007/GGFramework-Demo/commit/0db41e3f17a689894dc97eeeb48cce56e9865893)

修复版 Windows Player 通过 103 项通用冒烟和 14 项图形 UGUI 回归，新增覆盖描边、正反向切换和关闭后描边归还。修复版 Windows 前台输入复验再次得到 Cancel / Yes / Cancel，描边按关闭按钮 → Yes → 关闭按钮移动。Esc 关闭后描边回到 Open dialog，用 Enter 可重新打开，鼠标点击 Yes 正常关闭。按用户安排，修复后使用自动化输入复验，实体键鼠仍待在修复版 Player 上复验。

## 2026-12-11 复验夹具

在公开 Demo 提交 `367e754` 和首批待分发 1.0.0 组合上重新构建 Windows x64 Mono Player。D3D11 图形 UGUI 自动复验通过 14 项。实体鼠标打开及初始描边、Tab 与 Shift+Tab、Esc 与焦点归还、鼠标 Yes 均待操作者确认。 [本轮 Player 与锁哈希、逐步验收口径](first-wave-p0-recheck.md#a4-自动复验与实体输入夹具)

## 推送后的自动复测

2026-12-09，回读远端修复提交后，在同一修复版 Windows Player 再次注入系统键鼠事件并核对界面。直接 Enter、Tab 后 Enter、Tab 后按 Shift+Tab 再 Enter，分别得到 Cancel、Yes、Cancel。Esc 显示 Cancel 且描边回到 Open dialog，用 Enter 可重新打开。鼠标点 Yes 后关闭并显示 Yes。原三包候选与 UPM 锁一致。按操作者安排，本轮跳过修复版的实体键鼠，验收项继续开放。
