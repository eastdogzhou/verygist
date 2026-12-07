# Product

verygist is a personal library for reports, notes, interactive pages and prototypes made with AI. Someone can save a trail journal after a hike, read it on their phone and share it with a friend. The next time they use a different assistant, the journal and its feedback are already in one place.

## Who uses it

- **People who use AI for study, hobbies or independent work** want to bring together files made in different tools, read them away from the computer and find them again when they need them.
- **People who make things with others** want to share a particular version with a friend, classmate or collaborator and understand exactly what to change.
- **Invited readers** open the link the author shares. The share policy determines who can read the work. Posting comments also requires sign-in and permission to participate.

## From a first draft to a shared version

1. Finish a report in the tool that made it. Ask a connected assistant to publish the result or upload the finished file in the browser.
2. Open the library on a phone and choose an unread or recently updated report. Folders, tags and search help the author return to the right project.
3. Share the report with the intended audience. Reviewers can attach their feedback to a specific passage or region on the version they saw.
4. Ask a connected assistant to read the relevant discussion, or copy the revision prompt into another AI tool. Publish the revision to the same work, keeping both snapshots.
5. An authorized manager can mark a chosen version as Official. Share a fixed-version link with the group. For a new project, consult the official snapshot or, with the appropriate permission, make a separate copy of the current version.

## Consumer SaaS and open source

The official online service is the primary commercial product and is in development. Each running instance serves the product introduction and assistant connection instructions at `/welcome`. The initial audience is Chinese-speaking individuals. They should be able to use the service in China without setting up a server. Reading on the go and returning to past creations give people a reason to keep their library. Sharing a piece of work introduces friends and collaborators to the product. The commercial plan starts with a small free allowance and a low-priced tier based on active works and storage. WeChat Pay and Alipay order activation are planned for the first public release. Specific allowances and prices await published service terms.

The Apache-2.0 core gives developers and users a way to inspect how files and permissions are handled, connect desktop tools, contribute fixes and self-host. Improvements to reading, review and agent access serve both the online service and independent installations. The release priorities and SaaS milestones are recorded in the [roadmap](ROADMAP.md) and [commercial PRD](docs/PRD.md).

## Product and design principles

- Put the work first. In a viewer, lead with the report and its version. In the library, make unread and recently updated work easy to reach. Place share and review actions where the reader needs them.
- Keep creation in the user's chosen tool. verygist accepts finished files, including static interactive pages and documents. Its runtime hosts those files in a sandbox and leaves builds, application backends and model execution to their respective tools.
- Make the audience and version visible. Independent links can follow updates or pin a snapshot. An Official designation identifies a version and preserves the existing access policy. [Official versions](docs/OFFICIAL-VERSIONS.md)
- Use the existing interface palette and typography. Dark system sans text, a light surface, thin rules and a restrained green accent keep controls legible beside different kinds of work. Support keyboard operation, visible focus, textual state labels and narrow screens. WCAG 2.1 AA is the design target.
- Use the same example and vocabulary across product introductions. The [messaging and visual guide](docs/BRANDING.md) translates this workflow into the public website, README and app.
