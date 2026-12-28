[热更新岗位手册](README.md) / Lua 开发 · preview.10

# 验证一次奖励调用

Demo 将 `Hotfix/Reward_HF.lua` 放在 `asset` 组。以 `Reward_HF.Grant(7)` 为探针，v1 返回 7，v2 返回 14。候选失败后要再次调用原规则。

![交互图截图 · 候选超过预算被丢弃，旧 VM 仍返回 7。](images/budget.png)

*交互图截图 · 候选超过预算被丢弃，旧 VM 仍返回 7。*

## 制作和预检

1. 按 v2 样例导出文本。规则示例为 `Reward_HF = { Grant = function(n) return n * 2 end }`。检查路径大小写和 `Hotfix/**/*.lua`，确认删除 `obsolete.txt` 符合预期。
2. 在独立虚拟机中加载并试调。Demo 预算适配器关闭 JIT，不开放标准库或 Unity 绑定。结果须为 0 至 2147483647 之间的整数。小数、数字字符串和 nil 都应失败。
3. Windows x64 配好原生库后，在 Demo 仓根执行 `python tools/reward-guard/test_budget.py`。另用冒烟用例核对语法错误、超限和业务失败后旧规则及磁盘选择未变。

## 交付边界

样例文本上限 256 KiB，单 VM 分配器上限 4 MiB。初始化、查找和一次调用各限 100 万条指令及 250 ms，每 1000 条检查一次。适配器覆盖 Windows x64 与 Android ARM64。

> 这些是 Demo 的协作式限制，无法随时抢占原生调用。新增绑定或平台时，交给客户端补齐预算和独立进程回归，再提交脚本与输入输出样例。

[预算与构建说明](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/tools/reward-guard/README.md) · [演示超限](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#budget)

[填写交接记录](10-forms.md) · [返回岗位目录](README.md)
