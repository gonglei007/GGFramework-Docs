# preview.11 岗位补充 · 如何选择运行时与验收回滚

主包决定能运行什么代码。由客户端和构建人员先定下 runtime、host、activation，写入版本集并签名。运营不能靠下发新清单把已安装的纯资源客户端变成 HybridCLR 客户端。版本集选择始终覆盖表、Bundle 和本次绑定的全部代码。

| 项目选择 | 构建交付 | QA 要观察的现象 |
| --- | --- | --- |
| [None 纯资源](../../architecture/hot-update-architecture.html#assets) | 只交付 table、bundle，主包不装代码适配器 | 金币 10 → 20 → 10，Bundle v1 → v2 → v1，Grant(7) 一直是 7 |
| [ToLua](../../architecture/hot-update-architecture.html#tolua) | Demo 使用 asset 脚本组、GGLua 和匹配 ABI 的原生库 | 在独立 VM 试算，Immediate 模式下通过后整套切换，Grant(7) 为 7 → 14 → 7 |
| [HybridCLR](../../architecture/hot-update-architecture.html#hybrid) | IL2CPP 主包、配套 AOT 元数据和桥接代码，code 组交付白名单 DLL | 更新后先保持 10 / v1 / 7，重启变为 20 / v2 / 14，登记回滚再重启恢复 10 / v1 / 7 |

## 从开发到发布

1. **负责人、策划和美术**在发布单中同时记录目标主包、分组版本、预期读数和是否需要重启。纯资源方案修改业务算法需发新主包。
2. **客户端和构建**在 Release Manager 选择适配器、兼容 ID 与激活策略。按平台分别构建。HybridCLR 的入口类型和依赖顺序由主包指定。变更裁剪结果、接口或 ABI 时评估并更新 host。ToLua 必须验证原生库和预算插件。
3. **测试**用 Demo 的 tools/runtime-matrix 复现 Windows 三次启动。记录当前版本、排队版本、重启后的版本及首次健康确认。另测错误 host、错误运行时、篡改、过期和撤回。Android APK 静态检查不覆盖真机加载。
4. **发布和运维**对照渠道、平台、签名和稳定版本的绑定。统计下载、排队、实际激活、健康确认各自的人数。暂停新放量时还要考虑离线授权有效期。延迟激活可取消排队。已加载的 HybridCLR 程序集通过整套回滚排队并重启恢复。
5. **客服**先记录主包构建号、当前版本、排队状态和上一次完整退出时间。NextLaunch 可等自然重启，RestartRequired 按客户端提示退出再启动。返回登录页不会创建新进程。重启仍异常时转交 QA，附脱敏日志，保留缓存和恢复记录。

[返回岗位索引](README.md) · [运行时接入](https://github.com/gonglei007/GGFramework-GGResource/blob/main/documents/runtime-adapters.md) · [Demo 复现](https://github.com/gonglei007/GGFramework-Demo/tree/main/tools/runtime-matrix)
