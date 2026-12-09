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
