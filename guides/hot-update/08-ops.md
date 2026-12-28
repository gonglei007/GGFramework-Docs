[热更新岗位手册](README.md) / 发布与运维 · preview.10

# 先校验候选和稳定版，再更新入口

使用受控发布环境。核对渠道、平台、客户端、三组快照、稳定版、密钥 ID、历史撤回集合和独立台账里的最高序号。普通窗口上传更新 current.json，受保护发布走 protected.json。

![交互图截图 · 入口丢失后先核对独立台账、检查点和不可变授权。](images/checkpoint.png)

*交互图截图 · 入口丢失后先核对独立台账、检查点和不可变授权。*

## 本地校验示例

在 GGResource 仓根用 Bash 执行。由作业注入路径、源站、递增序号和未来的 Unix 秒。示例假定 QA 环境、无历史撤回，10% 仅作演练。

```bash
python Tools/HotUpdate/publish.py "$OUTPUT" release-sets "$SET_ID" "$ORIGIN" \
  --sign-key "$PRIVATE_KEY_PATH" --key-id qa-2026 --channel qa --platform Android \
  --client 1.2.3 --require-group table --require-group bundle --require-group asset \
  --sequence "$SEQUENCE" --expires "$EXPIRES" --rollout 10 \
  --stable-version "$STABLE_ID" --min-validity-seconds 300
```

1. 未加 `--apply` 时仅本地检查并打印摘要。补齐所有历史撤回项。0–99% 必须指定不同 ID 的稳定版。凭据从 `GG_RELEASE_TOKEN` 读取，禁止放进 JSON 或工单。
2. 核实目标及源站强 ETag 条件写支持后，正常发布加 `--apply`。仅全新空环境首次加 `--initialize --apply`。核对授权历史、检查点、公开入口和各边缘摘要，登记序号、有效期及版本集。

> 若入口或检查点丢失，停止放量。核对可信备份与历史摘要，按恢复手册处理。已有环境不得再次初始化。

[恢复手册](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/protected-release.md) · [发布工具](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/Tools/HotUpdate/publish.py)

---

# 按故障范围选择处置动作

先核对影响范围、可用的安全版本集和接收设备的授权序号。发布决策改变时使用更高序号，保留完整历史撤回集合。同序号仅可原样重试。

![交互图截图 · v2 已撤回，客户端恢复经复验的 v1，并清除撤回目标。](images/withdrawal.png)

*交互图截图 · v2 已撤回，客户端恢复经复验的 v1，并清除撤回目标。*

## 四种操作

1. 暂停新增。当前候选使用 `--rollout 0 --stable-version "$STABLE_ID"`。已有健康内容可以继续运行。当前内容等于稳定版且通过复验时，检查 `renewed` 事件，VM 和选择指针应保持不变。
2. 普通回滚。将已核验的旧健康版本集作为发布目标，以新序号重新签发。要覆盖所有分桶就设 100%。检查在线客户端重新选中旧版，冷启动读数一致。
3. 紧急撤回。选择安全版本集，设 `--rollout 100`，逐个追加 `--revoke` 和受影响的版本集 ID。检查共享坏组的其他版本集，阻止再次组合。验证坏版本不能回切。
4. 恢复放量。确认各边缘授权一致，QA 验证首装、老用户、回滚和重启，负责人确认观察结果后再调比例。保留每次授权和回读证据。

> 断网设备收不到新撤回。若出现 withdrawal-storage-failed / both，本进程停用旧对象，先恢复存储并确认补写成功。双写失败后断电可能丢失决定，立即升级给客户端与值班负责人。

[演示稳定版续签](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#renew) · [演示双写失败](https://gonglei007.github.io/GGFramework-Docs/architecture/hot-update-architecture.html#blocked) · [发布与撤回规则](https://github.com/gonglei007/GGFramework-GGResource/blob/fe774dcd30c834811e5b369133f3331c419489f3/documents/protected-release.md)

[填写交接记录](10-forms.md) · [返回岗位目录](README.md)
