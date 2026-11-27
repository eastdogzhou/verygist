<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/verygist-banner-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/verygist-banner.png">
    <img src="docs/assets/verygist-banner.png" alt="verygist — A shared home for AI-generated pages and documents, on your own server. Open source, self-hosted, agent-ready." width="1000">
  </picture>
</p>

<h1 align="center">verygist</h1>

<p align="center">
  <strong>English</strong> |
  <a href="docs/README.zh-CN.md">简体中文</a> |
  <a href="docs/README.ja.md">日本語</a> |
  <a href="docs/README.de.md">Deutsch</a> |
  <a href="docs/README.fr.md">Français</a> |
  <a href="docs/README.es.md">Español</a>
</p>

<p align="center">
  <a href="https://github.com/eastdogzhou/verygist/actions/workflows/ci.yml"><img src="https://github.com/eastdogzhou/verygist/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="#license"><img src="https://img.shields.io/badge/license-Apache--2.0-blue.svg" alt="License: Apache-2.0"></a>
  <a href=".nvmrc"><img src="https://img.shields.io/badge/node-%E2%89%A5%2024-brightgreen.svg" alt="Node 24"></a>
  <a href="ROADMAP.md"><img src="https://img.shields.io/badge/roadmap-what's%20next-8a5a2b.svg" alt="Roadmap"></a>
  <a href="https://www.npmjs.com/package/@verygist/cli"><img src="https://img.shields.io/npm/v/@verygist/cli" alt="npm"></a>
  <a href="https://github.com/eastdogzhou/verygist/releases/latest"><img src="https://img.shields.io/github/v/release/eastdogzhou/verygist" alt="GitHub Release"></a>
</p>

There are now so many AI agents to choose from, but their output is scattered across your computer, chat histories and different platforms’ clouds, making it hard to organize, share and revisit.

**verygist is a self-hosted workspace for individuals and teams, similar to Claude Artifacts or OpenAI Sites.** Your various agents create the work; verygist brings it together, turning pages and documents into links for sharing, comments and feedback, access control and version history. The agents you already use can keep editing, publishing, searching and updating that work through the CLI or MCP.

## Why verygist

- **Keep work in one place.** Organize pages and documents in folders and find them with full-text search, including Chinese. Team members and agents can find the work they have permission to access.
- **Drop it in and share it.** Upload HTML, a build folder, a ZIP or a document to get a link. Large sites upload in chunks. Share with everyone, signed-in users, named people or passcode holders.
- **Keep improving published work.** Edit HTML text or source in the browser, or let an agent update the whole site. Each change keeps a version, with rollback and the option to save a copy.
- **Let agents pick up where they left off.** Publish and update through the guide, CLI or MCP, then search by content and read extractable text. For example, find a previous report and update it at the same address for your team to view.

## How it compares

| For your team | Claude Artifacts / Claude Code Artifacts | ChatGPT Sites (OpenAI) | verygist |
| --- | --- | --- | --- |
| Hosting | Anthropic-managed | OpenAI-managed | **Your server**, with local or S3-compatible file storage |
| Publishing workflow | Within Claude / Claude Code | Within ChatGPT Sites | **Any tool** via file upload, CLI or remote MCP |
| Content focus | Interactive artifacts | Hosted websites and apps | Static HTML, build folders, ZIPs, PDF and Office documents¹ |
| Identity | Claude accounts | ChatGPT accounts | **Your OIDC provider**, such as Google, Keycloak or Okta |

¹ Office online preview requires Gotenberg. verygist hosts finished files; it does not run application backends or build jobs.

Claude Artifacts and ChatGPT Sites combine creation and hosted sharing. verygist complements those workflows with a shared home on your own infrastructure for pages and documents produced by different tools.

Product scope and sharing vary by plan and evolve; see the official [Claude Artifacts](https://support.claude.com/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them) and [ChatGPT Sites](https://learn.chatgpt.com/docs/sites) guides.

## Contents

- [What you can publish](#what-you-can-publish)
- [Quick start (local deployment)](#quick-start-local-deployment)
- [Connect a coding agent](#connect-a-coding-agent)
- [Deploy for your team](#deploy-for-your-team)
- [How it works](#how-it-works)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [License](#license)

## What you can publish

| Content | What you can do |
| --- | --- |
| HTML, static site folders, ZIPs | Upload and preview single-page or multi-page sites, including build output such as `dist/`. HTML pages support visual text editing and source editing. |
| PDF | Read online, search and extract text. |
| Office documents, such as PPTX and DOCX | Store and download originals; enable Gotenberg for online preview. |

Build web projects into static files before uploading; the platform does not run application backends or build jobs. PDF and Office documents do not support visual HTML editing, and scanned images are not automatically OCRed.

Hosted pages run in a sandbox and cannot use the platform's login session. External API connections require an origin allowlist. See the [runtime limits](src/content/publish-skill.md) and [security design](SECURITY.md).

## Quick start (local deployment)

To deploy locally, run the three commands below. You need Git, Make, Bash, Docker 24+ and the Compose plugin 2.24+. On macOS, use Docker Desktop; on Windows, run the commands inside WSL2 with Docker Desktop’s WSL integration enabled. No Node installation, domain or identity provider is needed.

```bash
git clone https://github.com/eastdogzhou/verygist.git && cd verygist
cp .env.example .env
make build up
```

Once started, open **http://127.0.0.1:4300** and drop in HTML, a static site folder or a PDF to view your work. New sites are private by default; change main-link access in Sharing before sending it to someone else.

The first run downloads dependencies and builds the image, then starts the app and Postgres. Use these commands in a fresh clone. The service is local-only by default; `make down` stops it and retains data. To make it reachable by your team, follow [Deploy for your team](#deploy-for-your-team).

<details>
<summary>Need a file to try? Create a sample page</summary>

```bash
printf '<!doctype html><meta charset="utf-8"><title>Hello</title><h1>Hello, verygist!</h1>' > hello.html
```

Drop `hello.html` onto the home page (or choose **Upload**). You should see “Hello, verygist!”. Copy a link from the sharing settings; local-deployment links only open on the same machine.

</details>

## Connect a coding agent

Choose the entry point that fits your agent:

- **Skill**: `npx skills add eastdogzhou/verygist` — install the [agent skill](skills/verygist/SKILL.md) and give your agent your server URL.
- **CLI**: `npm install -g @verygist/cli` — requires Node 24+; use the commands below.
- **MCP**: `https://your-server/mcp` — connect ChatGPT, Claude or another MCP client through the server’s OAuth sign-in; no CLI installation required. A client that only starts local MCP servers can run the CLI’s `verygist mcp` instead.

**CLI and MCP create private artifacts by default, without independent share links.** Use `verygist visibility <slug> unlisted` or MCP `artifact_site_set_visibility` when the user asks to share the main link.

Give this instruction to Claude Code, Cursor, Codex or another coding agent that can read URLs, using a server address it can reach. The home page also provides a copy button with your server address filled in:

```text
Publish this project's output to verygist. Publishing guide: https://your-server/for-agents.md
```

CLI examples (`login` requires OIDC):

```bash
verygist login --base https://your-server        # one-time device sign-in
verygist publish dist/ --title "Q3 dashboard"    # publish and return links
verygist find "quota"                            # search by content
verygist read YOUR_SITE_SLUG                     # replace with a site slug to read its text
```

<details>
<summary>Authentication details</summary>

Open **Agent guide** on your deployment to choose the prompt, CLI or MCP path. `/for-agents#cli` and `/for-agents#mcp` provide server-specific commands, authentication steps and client configuration. Remote MCP authenticates every request: ChatGPT, Claude and other OAuth-capable clients sign in through the server's own consent page, other clients carry a personal token.  Publishing is private by default; open main-link access explicitly with the visibility operation. Advanced independent links are opt-in.

Team deployments with OIDC support device sign-in approval; the anonymous local setup above does not require it. The agent follows the guide and the server's publishing policy to choose authentication. A cloud agent cannot directly reach `127.0.0.1` on your computer.

The login example requires OIDC. Remote MCP is a separate, complete entry point at
`https://your-server/mcp`: no CLI installation is required. ChatGPT, Claude and any client that
implements MCP authorization connect with the address alone and sign in through the server's
OAuth consent page; for other clients, the deployment's `/for-agents#mcp` page creates a
personal token and copies the authenticated configuration. It supports publishing, updating,
search, read, sharing, versions, export and deletion, including binary files and directory
uploads through MCP tools.

See [CLI commands](cli/README.md) and [remote MCP setup and tools](docs/MCP.md).

</details>

## Deploy for your team

Start from [.env.example](.env.example) and follow [SELFHOST.md](SELFHOST.md) for a production deployment. Use a stable public address for `ARTIFACT_PUBLIC_URL`: sign-in callbacks, request-origin checks and the address given to agents derive from it:

- Set a reachable `ARTIFACT_PUBLIC_URL` and configure a reverse proxy, or set `ARTIFACT_WITH_CADDY=on` with `ARTIFACT_DOMAIN` to enable Caddy and automatic certificates.
- Choose a publishing policy. `login` requires OIDC; `token` serves scripts or agents with a Bearer token; `open` lets anyone who can reach the service publish and suits trusted internal networks. Anonymous publishing supports separate quotas and expiry.
- Connect Google or an OIDC provider such as Keycloak, Logto, Authentik, Okta or Auth0. Accounts own sites and folders; agents can receive long-lived tokens through device sign-in. The default `ARTIFACT_ENFORCE_OWNERSHIP=on` enables account-based access control once OIDC is configured. Add administrators' verified sign-in emails to `ARTIFACT_ADMIN_EMAILS` to enable the admin console.
- Enable Office preview with `ARTIFACT_WITH_GOTENBERG=on`. The admin console manages take-downs, quotas, anonymous-site expiry and policy switches. Choose default visibility and schedule backups.

The app ships as one Docker image with bundled Postgres in the single-host setup. To use an available prebuilt image, set `ARTIFACT_IMAGE` and run `make pull`. `make doctor` checks configuration; `make backup` and `make restore` handle backups and recovery. For multiple replicas, external Postgres and S3-compatible storage, see [DEPLOY.md](DEPLOY.md).

## How it works

- **Application and storage.** Next.js serves the UI and API, Postgres stores metadata, and files live on local disk or S3-compatible storage. External database and object storage support multiple app replicas.
- **Immutable versions.** Each upload or edit writes a new file version, preserving historical content. Optimistic locking (`expected_version`) detects concurrent update conflicts.
- **Content isolation.** Previews use sandboxed iframes without `allow-same-origin` and a restrictive CSP to isolate uploaded content from the platform. Path checks and decompression limits defend against path traversal and ZIP bombs.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the architecture, data model and request flows.

## Documentation

| Document | What it covers |
| --- | --- |
| [SELFHOST.md](SELFHOST.md) | Single-machine deployment with `make up`, backups, upgrades, FAQ |
| [DEPLOY.md](DEPLOY.md) | Multi-replica deployment: external Postgres, object storage, OIDC |
| [.env.example](.env.example) | Every setting, grouped and explained |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System shape, data model, request paths, the sandbox |
| [SECURITY.md](SECURITY.md) | Threat model and how to report a vulnerability |
| [cli/README.md](cli/README.md) | The CLI |
| [src/content/publish-skill.md](src/content/publish-skill.md) | The API contract and hosting limits, as served to agents |
| [ROADMAP.md](ROADMAP.md) | What comes next: semantic search, comments on sites, and more |
| [CHANGELOG.md](CHANGELOG.md) | What changed, release by release |

## Contributing

Local development requires Node 24+ and Docker:

```bash
npm install
make dev          # start a disposable Postgres and the development server
npm test          # unit tests, no external services needed
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution process, DCO sign-off and CI requirements. Report bugs and ideas in [issues](https://github.com/eastdogzhou/verygist/issues); ask questions in [discussions](https://github.com/eastdogzhou/verygist/discussions).

If verygist is useful to you, a ⭐ helps others find it. Using it with your team? Say hi in [Discussions](https://github.com/eastdogzhou/verygist/discussions) — we’d love to list you.

## License

Licensed under the Apache License, Version 2.0 ([LICENSE](LICENSE)).

Unless you explicitly state otherwise, any contribution intentionally submitted for inclusion in this project by you shall be licensed under Apache-2.0, without any additional terms or conditions.

© 2026 Victor Zhou. Based on [artifact-site](https://github.com/lexmount/artifact-site) (© 2025–2026 LexMount, Apache-2.0). Third-party components and attribution notices are listed in [NOTICE](NOTICE).

### File packages

Folder and ZIP/RAR/7z/TAR/TAR.GZ/TGZ uploads now open a file directory; click an HTML/HTM file to render it
in the sandbox. Archive uploads default to a 50 MiB compressed limit and retain the original
bytes for downloads by users with source-export permission. Ordinary readers cannot download
the package. Folder downloads are ZIPs and preserve empty directories when the upload client
can enumerate them. Existing website versions and legacy API modes keep their original behavior.
See [deployment and archive runtime details](SELFHOST.md#file-packages-and-the-archive-reader).
