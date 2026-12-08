<p align="center"><img src="../src/app/icon.png" width="64" height="64" alt=""></p>

# verygist（非常吉思特）

简体中文 · [English](../README.md) · [日本語](README.ja.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · [Español](README.es.md)

**把不同 AI 做的东西，收进自己的作品库。** 上学路上翻昨天的错题，把周末的徒步行记发给朋友，或让另一个 AI 接着改上个月做的原型。

你可以直接放进一份文件，也可以让连好的助手替你保存。离开电脑，用手机接着读。朋友在某段文字旁留了意见，就把这条批注带回 AI，改好的版本也留在同一份作品里。

**官方在线版正在筹备中。** 上线后，你就能直接使用个人作品库。计划提供免费用量，作品和存储空间需要扩容时可选择付费。目前尚未开放注册。现在可以在已运行的实例中打开 `/welcome`，翻看示例报告或复制 AI 接入指令。[查看路线图](PRD.md#6-分阶段演进) · [了解产品定位](PRD.md#1-产品定位与用户)

## 一份徒步行记，从初稿到下次出发

1. **回家路上读初稿。** 徒步归来，请 AI 把笔记整理成行记。把 Markdown 文件拖进作品库，或请已连接的助手存好。在手机上打开「未读 · 稍后阅读」，就能在车上读完。
2. **请同行的朋友看一眼。** 把链接发给林悦，打开评论权限。设为持链接可读后，她可以直接看行记。登录后，她在写到山顶的那句旁边问「最高点海拔多少？」
3. **用顺手的 AI 改稿。** 把林悦的问题复制给另一个 AI，或让已连接的助手读取批注。补上海拔，把改好的版本标为「正式版」，再将这一版的固定链接发到徒步群。以后继续改，群里的朋友仍会打开这次选好的那一版。
4. **下次出发前再翻出来。** 按山脊名字搜到上次的行记，从当前版本另存一份，接着规划新路线。朋友手里那条链接仍能打开原来的行记。

## 把文件放进来，或让 AI 直接发布

| 手里的作品 | 读者打开后能做什么 |
| --- | --- |
| Markdown 报告 | 在手机或电脑上阅读排好版的正文，按目录跳到关心的章节。 |
| HTML 看板或交互原型 | 直接操作页面。上传文件夹或压缩包后，可以浏览目录、打开其中的 HTML 页面。需要构建的网页项目请先导出静态文件。 |
| PDF 或 Office 文档 | 在线阅读 PDF。Office 文件保留原件，服务启用 Gotenberg 后也能在线预览。 |

在已运行的 verygist 里，可以直接拖入文件，也可以打开 `/welcome#connect`，选择 **WorkBuddy** 或 **Codex**，把指令复制到对话里，按提示授权连接自己的账号。接好后试着说「把这份报告存进我的作品库」。其他助手可通过 `/mcp` 接入远程 MCP，或读取 `/for-agents.md`。作品默认私有，分享前可设置谁能打开。[MCP 连接指南](MCP.md) · [Agent Skill](../skills/verygist/SKILL.md) · [CLI](../cli/README.md)

## 关于这个开源项目

verygist 源自 [artifact-site](https://github.com/lexmount/artifact-site)，继承了成品文件发布、链接分享和版本管理能力。官方在线版使用的作品库、阅读器、批注工具和 AI 接口都在这里开源。你可以了解自己的作品如何保存和分享，接入常用工具、参与改进，也可以按 Apache-2.0 许可自行部署。

**在自己的电脑上试用。** 准备好 Git、Make、Bash、Docker 24+ 和 Compose 2.24+ 后，执行以下命令。Windows 请在启用 Docker 集成的 WSL2 中运行。

```bash
git clone https://github.com/eastdogzhou/verygist.git
cd verygist
cp .env.example .env
make build up
```

在这台电脑上打开 **http://127.0.0.1:4300**，拖入一份报告即可体验。要在手机上阅读、发给朋友或连接云端 AI，请参考自托管指南设置它们能访问的地址和相应权限。

- **运行实例** · [单机部署与备份](../SELFHOST.md) · [多副本部署](../DEPLOY.md) · [配置项](../.env.example)
- **了解实现** · [系统架构](../ARCHITECTURE.md) · [预览隔离与安全](../SECURITY.md) · [托管内容的运行限制](../src/content/publish-skill.md)
- **参与贡献** · [本地开发与 DCO 签署](../CONTRIBUTING.md) · [更新日志](../CHANGELOG.md) · [反馈问题](https://github.com/eastdogzhou/verygist/issues)

## 许可与署名

© 2026 Victor Zhou，以 [Apache-2.0](../LICENSE) 许可发布。项目基于 artifact-site（© 2025–2026 LexMount）衍生开发。上游及第三方组件署名见 [NOTICE](../NOTICE)。
