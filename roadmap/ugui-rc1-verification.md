# GGUI UGUI/TMP 1.0.0-rc.1 验收记录

**2026-12-09。** 本地候选包 com.gonglei.ggframework.ggui.ugui@1.0.0-rc.1 从已分发的 ugui-v0.1.0-preview.4 打包，只更新 package.json 的版本。候选 tarball SHA-256 为 423c96ea85d03fc476fde39953b894503b6e7107a0c29c44be9d89332532b3a6。干净安装、迁移的候选阶段及 Demo 均使用这一归档。 [预览包目录](https://github.com/gonglei007/GGFramework-GGUI/tree/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI) · [结果、锁文件和逐文件校验值](evidence/ugui-1.0.0-rc.1-results.json)

## 首发 API

| 拟稳定承诺 | 接入契约 |
| --- | --- |
| GGFramework.GGUI.Runtime | 消费者 asmdef 引用此程序集。包依赖 com.unity.ugui@2.0.0 和 com.unity.modules.animation@1.0.0；TMP 随该版 Unity UGUI 提供。应用提供 TMP 字体、场景、Prefab 和资源加载。 |
| UIHost、UIHost.Lease | 在现有 Canvas 中显式初始化后端并注册子层。窗口实例须预先挂在对应层下。每层一个当前租约，替换或关闭后销毁实例，旧租约对后续窗口无效。owns: true 时由宿主释放后端。 |
| UISystem、UIBase、UIPage、UIWindow | 激活前调用 Init(implementation, canvasRoot)。用 Create、SetUIBase 注册调用方的 Prefab，再使用页面导航和所属窗口。框架管理层排序和视图生命周期。 |
| UIDialog、UILoading、UIWaiting | 通过 CreateFrameworkUIs 注入应用自己的覆盖层 Prefab。对话框使用 C# 回调和约定子节点，等待层须配置 view。加载层支持用 UGUI Slider 表示进度。 |
| UGUIImplementation、IUIImplementation、IUIText、IUIButton、IUIProgressBar、ModalFocusScope | 接入 UGUI/TMP 绑定与模态指令。两个宿主各自拥有视图和后端，共用场景 EventSystem。排序最高的可见对话框拥有键盘焦点，关闭后恢复原选择。 |

反射清单列出实际导出程序集的 40 个公开类型及公开或受保护成员。UIImplementationResolver、具体控件包装器、辅助控件和旧桥接成员仍可见，稳定承诺暂限定在上表。NGUI、Lua、旧资源加载与完整版 LegacyUIPrefabSource 单独验收。 [公开成员清单](evidence/ugui-1.0.0-rc.1-api.txt) · [宿主归属](https://github.com/gonglei007/GGFramework-GGUI/blob/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI/Runtime/Hosting/UIHost.cs) · [模态排序](https://github.com/gonglei007/GGFramework-GGUI/blob/e9fd344bde99ac684ffe63c7fc21e8a278a23066/UGUI/Runtime/Implementation/UGUI/ModalFocusScope.cs)

## Prefab 兼容范围

- 候选导出包含 77 个文件、43 个唯一的 .meta GUID。运行时文件和全部 .meta 与预览归档逐字节一致。导出内容为运行时代码、元数据及文档，场景和 Prefab 由调用方提供。
- 兼容基线为使用 0.1.0-preview.4 导出组件制作的 UGUI/TMP Prefab。迁移工程在预览版创建场景和六个 Prefab，候选和回退沿用同一批资产。实际核对资产 GUID、文件字节、脚本引用、TMP 字体和宿主序列化字段。报告另列 Unity 实际解析的七个包 MonoScript GUID。
- 旧版 NGUI Prefab、完整版专属脚本、Lua 序列化绑定及自定义脚本改名或迁移分别验收。应用管理 TMP 字体、Shader 和自有资源。

## 支持矩阵

| 维度 | RC.1 实测范围 |
| --- | --- |
| Unity / 平台 / 后端 | Windows、Unity 6000.3.13f1、Windows x64 Mono Player。独立宿主和 Demo UGUI 专项使用 Direct3D 11。 |
| 界面宿主 | Screen Space Overlay Canvas，场景自备 EventSystem。两个 Canvas 共用 StandaloneInputModule。窗口、页面栈和后端按宿主隔离，模态焦点由共享 EventSystem 协调。 |
| 输入 | 启用 Legacy Input Manager。验证 Tab、Shift+Tab、Escape 的模态命令和 EventSystem 鼠标命中与分发。实体键鼠到输入模块的整条路径待补测。 |
| 扩展平台 | Input System UI Input Module、触屏、手柄、多 EventSystem、Camera/World Space Canvas、IL2CPP、其他平台和 Unity 版本单列，缺候选实测。 |

## 同一候选实测

| 路径 | 结果 |
| --- | --- |
| 干净安装 | 空工程从候选 tarball 解析并编译，记录实际 UPM 锁与程序集引用。独立 Player 启动两次，每次通过 52 项断言。 |
| 升级和回退 | 同一迁移工程完成 0.1.0-preview.4 → 1.0.0-rc.1 → 0.1.0-preview.4，各阶段均构建并启动 Player，各通过 52 项断言。场景、六个 Prefab 与配置字节一致，回退后的锁文件与预览基线一致。 |
| 独立宿主与多宿主 | 实测页面前进和回退、窗口替换、覆盖层、TMP 字形、嵌套层排序、焦点恢复及指针命中。两个宿主共用 EventSystem，连续开关 12 轮并卸载及重建其中一个宿主。核对对端窗口、焦点，以及拥有者的点击监听和后端释放。 |
| Demo 回归 | 固定 Demo 提交 221a7a0b6d7199e3f734144697f0405271d410dc，只换 GGUI UGUI/TMP，其他 12 个框架包维持原锁定提交。通过 Edit Mode 158/158、Windows Player 通用冒烟 103 项和图形 UGUI 专项 10 项。 |

首轮独立夹具漏配 UIWaiting.view，Player 触发覆盖层注册校验。补齐消费者 Prefab 后用原归档重跑，候选包字节和 SHA-256 一致。

## 正式放行仍待完成

- 维护人签署稳定契约、首发支持矩阵和分发授权，核对依赖及随包授权材料。
- 补实体键鼠到 StandaloneInputModule 的端到端验证，再确认首发输入承诺。新增输入后端、渲染模式或平台时补对应 Player 实测。
- 回读正式标签的分发包、SHA-256 与 UPM 锁。Core、Transport、UGUI/TMP 固定为最终组合后，执行路线图要求的完整 Demo 回归。

复验时从固定标签提取 UGUI/，将预览版和候选版各自制成 UPM tarball。独立项目安装候选，导入 Unity UGUI 2.0.0 附带的 TMP Essentials，准备项目自有的 Canvas、EventSystem 和视图 Prefab。迁移项目先在预览版保存 Prefab 和场景，切换 UPM 依赖，再回退同一预览包。结果 JSON 包含锁文件、各 Player 断言、序列化资产指纹及夹具源码哈希。Demo 锁中的绝对路径已归一化，另保留原锁文件哈希。
