# 独立包公开 API 基线

[按包查阅签名](../package-names.md) · [程序集索引](index.json) · [版本和源码](../framework-inventory.md) · [检查器](../../tools/api/)

每个程序集保留一份按序排列的签名文件。索引中的 `namespaces` 为公开类型的命名空间，空字符串表示全局命名空间。`forwardedNamespaces` 单列兼容转发的目标。版本和 Git 来源沿用 [framework-architecture.json](../framework-architecture.json)，多个仓库更新时无需另维护版本表。

[包治理工作流](../../.github/workflows/package-governance.yml) 在 Docs 推送、拉取请求、定时检查和手动触发时运行。对推送与拉取请求，已有基线时额外显示相对旧提交的签名差异。

## 如何复验

在 GGFramework-Docs 根目录运行。需要 Git、Node.js 22 和 .NET 10 SDK，使用 SDK 自带 Roslyn，不加载 Unity 或上游程序集。示例假定上级目录已包含 [锁定的 Git 对象](../framework-sources.json)。空白环境可先运行 `node tools/fetch-framework-sources.mjs ../framework`，将下列命令中独立的 `..` 参数换成 `../framework`。

```sh
node tools/generate-framework-architecture.mjs --check ..
dotnet run --project tools/api -- --test
dotnet run --project tools/api -- --check ..
node tools/generate-package-names.mjs --check
```

- `--check` 按架构数据的分发提交和 asmdef 路径取源码。任一清单增加、删除、签名改变或索引漂移时返回非零。日志中 `-` 标出可能破坏兼容性的旧声明，`+` 标出新增声明。改签名通常同时出现两条记录。
- `--heads .. refs/remotes/origin/main` 使用已拉取的各仓同名引用预检待发布变更，省略引用时检查各仓 `HEAD`。只读提交，不读取尚未提交的源码。可用 `node tools/fetch-framework-sources.mjs ../current --governance` 新建带主线引用的目录，再运行 `dotnet run --project tools/api -- --heads ../current`。
- Transport、HttpDNS、GGUI UGUI 的独立包由导出脚本从宿主选取文件。预检读取 [映射](../../tools/api/Inventory.cs)及发布用 asmdef。脚本 Git 对象变化时，先复核选取规则和对应对象 ID。固定版本检查始终读实际导出包。
- `--compare ../old-api` 用上一个版本的 `architecture/api` 目录与当前目录比较，即使基线已经刷新也能展示差异。此命令只报告，合并前仍须通过 `--check`。

## 更新规则

1. 在维护仓评估删除、可见性收窄、抽象成员增加、重载冲突、参数名和默认值变化。必要时保留旧入口、提供迁移步骤和调用侧回归。先确认独立包来源，更新框架锁和架构数据，再审阅 `--check` 的实际差异。
2. 确认变更可接受后执行 `dotnet run --project tools/api -- --write ..` 和 `node tools/generate-package-names.mjs`。程序集被移除时须单独审查并删除旧签名文件，工具不会自动删除。提交前重新执行复验命令，连同签名差异与验收证据一起审阅。
3. 回退时同时还原包来源、架构快照、签名与命名对照表。若仅切换消费端 Demo 的依赖锁，独立包基线保持不变。

## 检查范围

- 提取公开类型、可供继承访问的成员、构造器、接口、委托、事件、字段、属性访问器、泛型约束、枚举值和类型转发。保留部分兼容性相关属性，例如 `Obsolete`。私有实现和函数体不参与比较。
- 解析程序集自包 `versionDefines`。模拟 Windows Editor、Windows Player、Android、iOS 的源码条件分支，共同开启 `UNITY_2017_1_OR_NEWER` 和传统输入宏。仅部分组合出现的声明带平台前缀。条件解析不代表产品承诺支持该平台。新增平台约束和不同的版本条件需先更新检查器。
- 这是源码声明层面的比较。外部 Unity、TMP 和其他未引用的类型可能只呈现源码中的短名。未覆盖完整的条件编译组合、程序集二进制布局、反射行为、运行时语义、Prefab 序列化或第三方 DLL 加载。签名相同的行为变化仍需独立包、宿主和升级回退验证。
