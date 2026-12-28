[热更新岗位手册](README.md) / 数值与配置策划 · preview.10

# 把金币从 10 调到 20

准备数据源、目标客户端范围和字段说明。Demo 用 `table` 组的 `items.csv` 演示，主键为 1。表里的金币与脚本返回值是两项独立读数。

![配置示意 · 根据 Demo 的 BuildHotReleases.Prepare 生成逻辑绘制。](images/table.png)

*配置示意 · 根据 Demo 的 BuildHotReleases.Prepare 生成逻辑绘制。*

## 准备并交付表格

1. 修改团队维护的数据源，按项目方式导出 CSV。对照 `id,coins` 检查列名、顺序、数字格式、空值和重复主键。把增删的行和改动理由列出来。
2. 在 Demo 中请构建同事先运行 `GGFramework → Demo → Build Sample Bundles`。到 Unity 项目下 `Library/ShowcaseReleaseInputs/v2/table` 对照样例。重建会刷新这里的文件，长期修改保存在自己的数据源。
3. 将 CSV、变更前后值和适用客户端交给构建。用 v1 作基线预览 v2，确认 `items.csv` 列为修改，`shared.txt` 内容不变。v2 样例匹配组根目录的 `*.csv`，子目录里的表要另配规则。

## 只改表时怎么验

- 请构建为新表和新版本集分配新编号，另外两组复用已验证的快照。检查表字段仍兼容旧脚本，且三组支持同一个目标客户端。
- 让 QA 从业务页面读主键 1 的金币，记录升级前、升级后、整套回滚后的值。全组演示是 10 → 20 → 10。表单独升级时，资源与脚本应保持发布单指定的旧值。

> 如果表头变化、旧版客户端读不出或预览里整张表消失，暂停交付，先让客户端确认解析规则和兼容范围。

[样例生成代码](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/Assets/FrameworkShowcase/Editor/BuildHotReleases.cs) · [v2 包含规则](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/HotReleaseProfiles/v2.json)

[填写交接记录](10-forms.md) · [返回岗位目录](README.md)
