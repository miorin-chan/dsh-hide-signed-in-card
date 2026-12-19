# 隐藏侧栏账号卡片

[English](README.md)

把侧栏底部的「更多」或账号菜单和桌面更新入口移到插件详情，登录前后都生效。

在源码目录运行 `pnpm install`，再从 **插件** → **添加插件** 选择本目录。
适用于 DeepSeek Harness 0.3.0 系列的原生设置界面。

在 **插件** → **隐藏侧栏账号卡片** → **快捷操作** 中，点 **更多** 或账号按钮即可打开设置、登录或退出登录。
设置快捷键仍可使用。点 **前往反馈** 可直接打开问卷。
有新版本时，**桌面端更新** 会单独显示一行。

打开 **同时在「账号与余额」中显示**，登录后即可在 **设置** → **账号与余额** 的余额下方直接反馈、
退出登录或查看更新，不重复显示账号按钮。
此选项默认关闭。停用插件会恢复原生侧栏入口。

[项目文档](docs/README.md)

## 实拍截图

以下截图来自 DSH Web 的本地演示账号，未使用真实账号。

<picture> <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/main-dark.png"> <img
width="800" alt="插件详情中的登录状态、账号菜单、反馈入口和设置页开关" src="docs/assets/screenshots/main-light.png"> </picture>

