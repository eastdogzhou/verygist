# How to describe verygist

Use this guide when writing the README, maintaining the public website or introducing the product inside the app. The [product brief](../PRODUCT.md) defines the audience and the [PRD](PRD.md) records the commercial plan.

## Audience and promise

Write for a person who already makes things with AI. A student has lecture notes on a laptop; a podcast host has an outline to discuss with a guest; a developer has a prototype made with a different assistant. Start with the file, name the moment they need it again and show the action they can take. Use a relationship that fits the story, such as a classmate, hiking partner or guest. Explain server setup in the operator guide.

**English introduction** · Keep notes, pages and prototypes from different AI tools in one personal library. Read on your phone, share a version with a friend and ask another assistant to pick up the next edit.

**Chinese introduction** · 把不同 AI 做的笔记、网页和原型收进同一个作品库。出门用手机读，发给朋友一起看，换个 AI 也能接着改。

Use lowercase **verygist** in English and **verygist（非常吉思特）** on first mention in Chinese. The name combines “very” and “gist”. The Chinese name keeps the sound of “gist” and the association of 吉思 with good ideas.

## What changed at the fork

| Question | LexMount’s artifact-site at the fork | verygist |
| --- | --- | --- |
| Who comes first? | People and teams who want a workspace for finished files, often on their own infrastructure. LexMount also offered a hosted version. | People who want to keep their AI work across devices, conversations and projects. The official online service is the primary product. |
| Where does the story begin? | Upload a finished page or folder, get a link, edit it and keep its history. | Leave the laptop, pick up the report on a phone, then share that version with someone who can help improve it. |
| What brings someone back? | Manage and update published files from a browser, CLI or agent. | Read the next report, respond to a comment or consult an official version on another assignment. |
| Why open the repository? | Deploy and operate a copy of the workspace. | Inspect how work is stored and shared, connect tools through documented interfaces, contribute improvements or run the core independently. |

Credit the inherited publishing, review, permissions, versioning and agent interfaces. The fork builds on those capabilities and develops a personal library for reading and revising work across tools. Preserve the attribution and third-party notices. [Upstream README at the fork](https://github.com/lexmount/artifact-site/blob/4a433214b4f5fe38513b40cbfbeaaba2b81722c1/README.md) · [NOTICE](../NOTICE)

## Show a complete journey through one report

| Moment | What the reader needs to see | What the copy should explain |
| --- | --- | --- |
| Save the work | A trail journal in its project folder, with a recognizable title and source tool | Ask a connected assistant to save the finished journal, or drop the file into the browser. |
| Pick it up later | The report in Unread on a phone, followed by a legible chart or paragraph | Open the project away from the desktop. Come back to it on the next hike. |
| Get a specific change | One comment beside a real passage, such as “How high is the peak?” | The owner chooses access. An authorized, signed-in reviewer can point to the passage on that version. |
| Hand it back | The quoted feedback and the revised chart in v2 | Ask a connected assistant to read the feedback, or copy a revision prompt into the tool that produced the report. The owner can mark v2 as Official and share a link pinned to it. |
| Start the next project | The original report in search results and a separate copy for the next hike | Find an earlier report by its contents and, with the appropriate permissions, make an independent copy of the current version. |

Show the action, who takes it and the visible result. Use “report” or “prototype” in the example, “work” or “project library” for the collection, and exact UI labels in instructions. In Chinese, use “作品库”, “稍后阅读”, “批注”, “改稿” and “正式版”. Introduce MCP or an agent skill when explaining how to connect a tool. Keep API terms such as `site`, `slug` and `artifact_site_*` in integration documentation.

## Website, README and app

- **Public website.** Open with a page from the finished report that a visitor can read on a phone. The North Ridge example links a question on the relief map to a hiking partner’s comment. Follow it into the revised journal. Put the tool-specific setup prompt within reach of the first screen. Then give readers a few more ways in, from uploading a first file to reusing past work with another AI. Use the existing wordmark, near-white background, dark system sans text and restrained green accent. Give the report, comment anchor and version labels room to be legible on a narrow screen. Identify sample work as an example.
- **Primary action.** Once official public access is confirmed, link directly to the live service with “Open verygist” / “打开非常吉思特”. The official online edition is in development. Each running instance includes an interactive product tour at `/welcome`. Visitors can explore the sample report and copy an instruction for WorkBuddy or Codex. Each instruction uses that instance’s address and tells the user how to check which account connected. The current README action is “See the roadmap” / “查看路线图”, linking to the [roadmap](../ROADMAP.md) or its [Chinese milestones](PRD.md#6-分阶段演进). A waitlist, demo or checkout earns its own action when its destination works. An invitation-only release should describe who can use the link.
- **README.** Lead with what the person gets from the service. Explain what the open-source core already does, show how to try it and link to the agent and operator guides. Keep the fork credit and Apache-2.0 license easy to find.
- **App and shared pages.** Offer the next action available to the current reader. The owner can publish, choose a share policy or mark a version as Official. A reader opening a shared link should see the work, its version and the review actions they can take.
- **Commercial explanation.** Repeated reading and revision give individuals a reason to keep a library. A friend or collaborator can discover the product through a shared work. As a library grows, the commercial plan charges for active works and storage above a small free allowance. Publish prices, trials, allowances and payment methods after the service confirms the terms.

### Copy for the first Chinese website

| Placement | Copy |
| --- | --- |
| Headline | 电脑上做的报告，路上接着读。 |
| Introduction | 把不同 AI 做的笔记、网页和原型收进同一个作品库。出门用手机读，发给朋友一起看，换个 AI 也能接着改。 |
| Transition from reading to review | 同伴问起山顶的海拔。看看这条批注怎样改了行记。 |
| Product tour action before launch | 翻看示例报告 |
| Agent setup | 接入 WorkBuddy 或 Codex |
| Primary action once public access opens | 打开非常吉思特 |

Use the same chart in the phone view and in the hiking partner’s review, including the peak elevation and distance added in the revised version. Show the signed-in reviewer in examples of today’s core.

## Check claims before publication

| Claim | Evidence and wording |
| --- | --- |
| Read on a phone | The Markdown reader has responsive layout, a table of contents and a home-screen entry. Describe an online reading experience. [Markdown reader coverage](../test/markdown-site.test.ts) |
| Reader access | A permitted public link can open without an account. Posting feedback requires sign-in and comment permission. [Comment permissions](COMMENTS.md#scope-and-identity) |
| Sharing a final version | Official is a designation by an authorized manager. A fixed-version share keeps pointing at its selected snapshot. [Official versions](OFFICIAL-VERSIONS.md) |
| AI compatibility | Name the connection method a tool supports. Browser upload and the copyable revision prompt also work with tools that produce files and accept text. [Agent connections](MCP.md) |
| Open source and hosted service | The Apache-2.0 repository can be inspected, integrated and self-hosted. Cite the repository for core features and the official service for access and billing. Keep prospective offers, integrations and delivery dates in the [roadmap](../ROADMAP.md) and PRD. |

The brand mark and horizontal lockup are in [the brand asset directory](assets/brand/). The [asset generator](../scripts/readme-banner.mjs) produces the app icon, header logo, social card and light/dark README banners. Update image text, alt text and localized descriptions together when the introduction changes.
