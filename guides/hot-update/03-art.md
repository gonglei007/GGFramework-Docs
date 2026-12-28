[热更新岗位手册](README.md) / 美术与资源制作 · preview.10

# 把资源包和清单成对交付

以 Demo 的 `bundle` 组为例。美术交付源资源、依赖和对照图，资源构建人员用产品的 Unity 构建流程生成目标平台的 AssetBundle。

![配置示意 · 两份 JSON 的 bundle.include，清单同名也要检查来源。](images/bundle.png)

*配置示意 · 两份 JSON 的 bundle.include，清单同名也要检查来源。*

## 从源文件到发布输入

1. 记录改变的资源路径、加载名、引用场景和预期效果。涉及材质、贴图或依赖包时一并列出。保留旧版截图，供 QA 回滚后比对。
2. 确认 Unity 当前目标平台。Demo 在 `GGFramework → Demo → Build Sample Bundles` 生成样例。实际项目用自己的打包流水线，Release Manager 接收已构建文件。
3. 取同一次构建的包和 `manifest.dat`。对照 `Library/ShowcaseReleaseInputs/v2/bundle` 核对大小写、非零大小、文件摘要和发布配置。不同平台分目录交付。
4. 预览 v1 到 v2 的差异。确认新增 `showcasehotfix-v2`、旧包退出候选、清单仍包含在内。请构建保留 v1 不可变快照供整套回滚。

## 验收和退回

- 请 QA 在目标平台加载实际资源，检查标识、外观和依赖，再回滚并重开。演示应从 Bundle v1 变成 Bundle v2，再恢复 Bundle v1。
- 将平台、构建批次、成对文件摘要和前后截图交给 QA。加载失败或出现缺材质时，先复核平台、依赖与清单批次，再决定是否重打。

> 摘要匹配只能说明字节符合清单。加载失败时停止激活整套候选，保留当前可用版本。

[v1 文件清单](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/HotReleaseProfiles/v1.json) · [v2 文件清单](https://github.com/gonglei007/GGFramework-Demo/blob/eb01038309f4ec10a67b3988ed2b817cf055a0b8/unity_project/HotReleaseProfiles/v2.json)

[填写交接记录](10-forms.md) · [返回岗位目录](README.md)
