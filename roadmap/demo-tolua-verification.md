# Demo Android ARM64 ToLua 重建与验收

[许可审查](license-audit.md) · [验收清单](release-acceptance-checklist.md)

2027-01-02 · Demo 基线 `606b2d7`，Unity 6000.7.0f1。验收只覆盖这次重建的 Android ARM64 插件。旧二进制缺少完整来源与授权凭据，旧 APK、其他平台原生库和其他 Demo 商业插件仍单独审查。

## 构建与许可

- 使用 [固定运行时源码](https://github.com/jarjin/tolua_runtime_V2/tree/ae063bb21dc3b782ad788ba1bc5c3c7b538ad97a)、NDK r27c 与 API 23，直接编译 104 个单元。不使用上游预编译的静态库。
- 交付库为 833,944 字节，SHA-256 为 `29a012b1d5bf463fb8059e6e8a2ef1d80c7857f48b12d2168e4b2599e658f48d`。三个全新临时目录独立编译结果一致，其中一次使用最终随仓脚本。
- 声明文件 `libtolua.NOTICE.txt` 的 SHA-256 为 `e502e0c66c4b67af5582e52dfbd4fb8bd75f3194a1cc81e41db3733634f2f39c`。随库附 ToLua、LuaJIT、dlmalloc、Lua、CJSON、struct、pbc、sproto、LuaSocket、MIME、LPeg 等声明。[pb.c](https://github.com/jarjin/tolua_runtime_V2/blob/ae063bb21dc3b782ad788ba1bc5c3c7b538ad97a/pb.c#L1-L15) 单列 [New BSD](https://opensource.org/license/bsd-3-clause) 条款，保留原作者行及免责声明。
- 保留 20 个 `luaopen_*` 入口。旧库中 7 个链接器标记以及 `lua_getexdata`、`lua_setexdata`、`lj_str_indep_hash`、`recff_thread_exdata` 未出现在新库。Demo 源码未检出对这四个扩展的调用。外部依赖仍需单独核实。

## 实测

[Demo 交付提交 10d18db](https://github.com/gonglei007/GGFramework-Demo/commit/10d18db9d1b7497bcd792c4a5a591ded9b3a91b8) · [构建锁](https://github.com/gonglei007/GGFramework-Demo/blob/10d18db9d1b7497bcd792c4a5a591ded9b3a91b8/tools/tolua/lock.json) · [完整第三方声明](https://github.com/gonglei007/GGFramework-Demo/blob/10d18db9d1b7497bcd792c4a5a591ded9b3a91b8/unity_project/Assets/StreamingAssets/libtolua.NOTICE.txt) · [验收数据与报告摘要](evidence/demo-tolua-2027-01-02.json)

测试脚本从本地临时快照 `7c5fa5ff42d4d195c760b883035f4f044042da6c` 克隆，以免带入开发工作区的其他修改。逐文件比较 Git 树后确认，交付提交只额外更新了 `documents/android-regression.md`。以下记录为本地自动化结果，APK 内嵌的是测试快照号。

| 项目 | 结果 |
| --- | --- |
| 工具测试 | 122/122，含库摘要不符、许可缺失和内容变化反例 |
| 默认路径 | 11/11 阶段。EditMode 352/352，PlayMode 15/15。Editor 与 Player 冒烟分别为 308、307 项，启动各 196 项，生命周期各 44 项，Player UGUI 14 项 |
| 不安装 CsAsync 的协程路径 | 6/6 阶段。Editor 与 Player 冒烟分别为 308、307 项，启动各 190 项。双路径跨进程中断续传、换版与回退共 18 次通过 |
| 性能与专项 | D3D11 性能通过。结算、移动、追击、音频、生命周期、资源租约、渠道、Editor 导入恢复、作用域、重命名、交付、候选和启动共 13 项通过 |
| Android ARM64 IL2CPP | 通过。Win64 和 Android 各解析 27/27 个 Git 依赖。ARM64 编译 504 项，峰值并发 1。APK 签名、98 项资源、22 个原生入口和预算适配器的 Lua 导入均通过，解包比对库与声明字节一致 |
| USB 真机 | `NotRun`，暂无可用测试机。待按[真机流程](https://github.com/gonglei007/GGFramework-Demo/blob/10d18db9d1b7497bcd792c4a5a591ded9b3a91b8/documents/android-regression.md#有真机时再运行)核实安装摘要、两次冷启动、196 条启动及 143 条热更相关断言、卸载结果 |

本地 ARM64 开发包共 52,504,134 字节，SHA-256 为 `e647c718308db4daeee3e0ad38399a347d7e4702ae1afdd15c63c209c9d28833`。补验时使用保留的 APK 及对应检出。重新打包后须单独记录摘要与真机报告，不能沿用本轮 APK 结果。

本轮不变更版权主体、签署信息、十轮慢盘并发耐久或 GGUI 实体键鼠的状态。
