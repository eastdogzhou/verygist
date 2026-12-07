# Roadmap

The official online edition of verygist is in development. Each running instance already offers the product tour and assistant setup at `/welcome`. The [open-source core](README.md) can be run independently today. This roadmap describes the work leading to launch of the personal AI work library. The [PRD](docs/PRD.md) records the commercial assumptions.

## Available in the core

| User task | What works today |
| --- | --- |
| Collect the result of a desktop AI task | Upload a finished file in the browser or publish with a supported agent connection. Organize work by folder and add a source tool, summary and tags. |
| Read it later | Read Markdown reports with a table of contents, responsive tables and code blocks. The library shows unread work, recent updates and open comments. A new version makes a work unread again. |
| Review and revise | Share a link under the appropriate access policy. Authorized signed-in reviewers can leave anchored comments. A connected assistant can read the comments and their context, or a person can copy a revision prompt into another AI tool. |
| Deliver and reuse | Mark a version as Official, pin a share to that snapshot, find earlier work by content and copy its current version with permission. |

These capabilities build on artifact-site's publishing, document preview, versioning, permissions, feedback and agent interfaces. See the [changelog](CHANGELOG.md) for the release history.

## v1 · Launch the personal online library

- **First visit.** Publish the product tour alongside the online service and test the journey from the first visit to a first report. Make access from China and first-time connection straightforward for people who already use AI assistants.
- **Reading and reuse.** Complete Markdown diagram rendering, math and syntax highlighting. Improve project browsing on phones and make it easier for a connected assistant to find work by project and metadata.
- **First shared review.** Refine sharing previews and mobile reading in WeChat. Add permission-controlled guest comments so external reviewers can leave feedback without registering. Today posting requires a signed-in account.
- **Public access.** Validate a separate preview origin, short-lived authorization, reporting and moderation before opening publication to the public. The core already uses sandboxed previews and CSP. [Security model](SECURITY.md)
- **First payment.** Launch a small free allowance and a low-priced tier based on active works and storage. Connect WeChat Pay and Alipay to order confirmation and quota activation. The planned first-month offer, sample quotas and proposed prices are recorded in the PRD. Actual amounts will appear in the hosted terms.

## v1.5 · Client delivery

The next phase adds custom domains and watermark removal, client reading statistics, notifications for new work and feedback through Feishu, WeCom, web push or email, and a browser capture extension. The core already has an in-app notification inbox. Custom domains for a customer's brand are separate from the service's own preview origin planned for public access.

## v2 · Team libraries and international access

The team phase covers shared libraries with granular permissions, seat-based revenue, cross-tool semantic search and archiving to Feishu or Notion. An English hosted site and international payments follow the Chinese launch. These are product priorities. Release dates and plan entitlements will be published as the service rolls them out.

## Other engineering candidates

Engineering candidates include side-by-side version comparison, signed webhooks and delivery logs, showcases of selected official versions, embedded readers, a consolidated agent view of feedback, broader content search on directory pages, more sign-in providers, a separate extraction worker for larger installations and refinements for long notification inboxes. A per-work storage or forms runtime remains a design question. The supported content model today is finished files. These candidates have no announced release dates or hosted-plan entitlements.

For operation of the current core, see the [single-host guide](SELFHOST.md) and [multi-replica deployment guide](DEPLOY.md).
