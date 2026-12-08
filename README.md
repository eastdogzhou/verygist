<p align="center"><img src="src/app/icon.png" width="64" height="64" alt=""></p>

# verygist

[简体中文](docs/README.zh-CN.md) · English · [日本語](docs/README.ja.md) · [Deutsch](docs/README.de.md) · [Français](docs/README.fr.md) · [Español](docs/README.es.md)

**A personal library for the things you make with AI.** Revisit your study notes on the train, send a trail journal to a friend, or open last month’s prototype with a different assistant.

Bring a finished file from any of your tools, or ask a connected assistant to save it for you. Read it on your phone afterwards. If someone suggests a change, take their comment back to your AI and keep the next version alongside the first.

**The official online service is in development.** We’re building verygist so you can use your library without running a server. We plan a free allowance and paid plans for more active works and storage. Public sign-up is not yet open. On a running instance, `/welcome` includes the interactive tour and instructions for connecting an assistant. [Roadmap](ROADMAP.md) · [Product brief](PRODUCT.md)

## A trail journal, from the first draft to the next hike

1. **Read it on the way home.** After a hike, ask your AI to turn your notes into a trail journal. Drop the Markdown file into verygist, or ask a connected assistant to save it. Open **Unread (Read later)** on your phone to read the draft on the train.
2. **Ask a hiking buddy to check it.** Share a link with commenting enabled. Lin can read an unlisted link without an account. After signing in, she can mark the line about the summit and ask, “How high was it?”
3. **Revise with the AI of your choice.** Copy Lin’s question into another assistant or ask a connected one to fetch her comment. Add the summit elevation to the journal and mark the revised version **Official**. A link pinned to that version gives your hiking group the same edition even after your next edit.
4. **Pick it up again for your next hike.** Find the journal by searching for the ridge name. Make a copy of its current version to plan another route. Your friends can still open the first journal at the link you sent them.

## Bring a file or connect your AI

| What you have | What the reader gets |
| --- | --- |
| A Markdown report | A formatted reading view with a table of contents for navigating sections on a phone or desktop. |
| An HTML dashboard or prototype | An interactive page. For a folder or an archive, browse its files and open the HTML pages. Build web projects into static files before uploading. |
| A PDF or Office document | An online PDF reader. Office files retain their originals and gain an online preview when the service has Gotenberg enabled. |

On a running instance, drop a file into the browser or open `/welcome#connect`. Choose **WorkBuddy** or **Codex**, copy the instructions into your chat, and follow the authorization steps to connect your own account. Then ask, “Save this report to my library.” Other assistants can use remote MCP at `/mcp` or read `/for-agents.md`. New work is private by default. Choose its audience before sharing. [Connection guide](docs/MCP.md) · [Agent skill](skills/verygist/SKILL.md) · [CLI](cli/README.md)

## The open-source project

verygist builds on [artifact-site](https://github.com/lexmount/artifact-site), which made it easy to publish finished files, share links and keep versions. This repository contains the library, readers, review tools and integrations behind the upcoming online service. You can inspect how your work is stored and shared, connect your own tools, contribute a fix, or run the software yourself under Apache-2.0.

**Try it locally.** With Git, Make, Bash, Docker 24+ and Compose 2.24+ installed, run the following commands. On Windows, use WSL2 with Docker integration.

```bash
git clone https://github.com/eastdogzhou/verygist.git
cd verygist
cp .env.example .env
make build up
```

Open **http://127.0.0.1:4300** and drop in a report. This local address works on the host computer. To read it on your phone, share it with a friend or connect a cloud assistant, configure a reachable address and access controls using the self-hosting guide.

- **Run an instance** · [Single-host setup and backups](SELFHOST.md) · [Multi-replica deployment](DEPLOY.md) · [Configuration](.env.example)
- **Understand the implementation** · [Architecture](ARCHITECTURE.md) · [Preview isolation and security](SECURITY.md) · [Hosting limits](src/content/publish-skill.md)
- **Contribute** · [Development and DCO sign-off](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Report an issue](https://github.com/eastdogzhou/verygist/issues)

## License and attribution

© 2026 Victor Zhou. Licensed under [Apache-2.0](LICENSE). Based on artifact-site, © 2025–2026 LexMount. See [NOTICE](NOTICE) for upstream and third-party credits.
