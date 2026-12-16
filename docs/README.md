# 项目文档

[产品设计与验收标准](../DESIGN.md) · [使用说明](../README.zh.md)

## 实现边界

DSH 0.3.0-rc.3 的设置外壳将侧栏按钮分为两个来源，
见 `@deepseek-ai/dsh-client-ui-settings-general/src/client/SettingsRoot.tsx`。
插件按来源复用入口，不搬动宿主管理的 DOM 节点。

- **账号菜单**：`src/client/launcher.tsx` 只在原生 `settings.launcher` 的注册和账号数据源可识别时，
  以插槽优先级接入同一个 `AccountMenu`。
  详情页的账号行通过 React Portal 接收按钮，按 `account-ui/change` 事件更新 `accountUi` 提供的登录状态。
  关闭详情时隐藏入口，保留宿主的账号刷新、过期通知和登录对话框。
  菜单与独立反馈链接使用同一个去除预填参数的 HTTPS 问卷地址。
- **桌面更新**：更新按钮没有独立插槽。
  `src/client/desktop-update.tsx` 订阅 `sidebar.settings` 提供的更新状态，使用宿主翻译并调用 `openDesktopUpdate`。
  仅在该接口可用时隐藏原位更新按钮，不覆盖连接提示。
- **账号与余额**：`src/client/settings.tsx` 用 `plugins.bundle.config` 提供开关，
  通过 `configForms` 保存 `showInAccount`。
  账号页没有尾部插槽，因此仅在开关开启且设置对话框存在时，
  从 `settings.action` 跟踪对话框内的原生账号 `settings.section` 条目，用 Portal 在余额后挂载额外操作。
  切换页面或关闭设置时撤下。`src/client/account-actions.tsx` 复用反馈链接，在退出前检查权限和任务影响。

上游代码及资源归属见 [DSH 许可](../LICENSE.deepseek-harness) 和 [Host 依赖声明](../THIRD_PARTY_NOTICES)。

## 验证

升级 DSH 后，运行 `npm test`、`npm run check` 和 `npm pack --dry-run --json`。
在独立详情和外观 Atlas 成员设置中按[验收标准](../DESIGN.md#成功标准)核对菜单、开关及停用恢复。
特别检查窄屏、账号页切换、连接异常和桌面更新窗口。

2026-12-16 在 DSH 0.3.0-rc.3 的一次性 Web 环境中验证了未登录菜单、模拟账号退出、开关持久化、余额下方操作及停用恢复。
核对了明暗主题下的按钮对齐、390 px 窄屏折行和中英文切换。
桌面更新通过模拟接口验证按钮、进度和操作转发，未执行真实更新或使用真实账号。
