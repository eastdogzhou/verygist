import { describe, it, expect } from "vitest";
import { buildRevisionPrompt } from "@/lib/comments/revision-prompt";
import type { CommentThreadDetail } from "@/lib/comments/contracts";

function makeThread(overrides: Partial<CommentThreadDetail> = {}): CommentThreadDetail {
  return {
    space: {
      id: "spc_1",
      siteId: "site_1",
      versionId: "ver_1",
      entry: { kind: "main" },
      createdAt: 1700000000000,
    },
    thread: {
      id: "thr_1",
      spaceId: "spc_1",
      createdBy: "usr_1",
      createdAt: 1700000000000,
      updatedAt: 1700000000000,
      resolution: { status: "open" },
      revision: 1,
      anchor: {
        schemaVersion: 1,
        kind: "html",
        filePath: "index.html",
        selector: "article > p:nth-of-type(1)",
        quote: { exact: "Q4 增长目标为 25%", prefix: "本季度", suffix: "，重点在企业客户" },
        viewport: { width: 1280, height: 800 },
      },
      context: {
        schemaVersion: 1,
        excerpt: "Q4 增长目标为 25%",
        originalFilePath: null,
        rendition: null,
        assetIds: [],
      },
    },
    messages: {
      items: [
        {
          id: "msg_1",
          threadId: "thr_1",
          authorUserId: "usr_2",
          authorDisplayName: "李总",
          isRoot: true,
          content: {
            state: "visible",
            body: "请把 25% 调整为 30%，并补充 B 端转化漏斗图。",
          },
          revision: 1,
          createdAt: 1700000001000,
          editedAt: null,
          attachments: [],
          reactions: [],
        },
      ],
      nextCursor: null,
    },
    permissions: {
      canReply: true,
      canResolve: true,
      canReopen: true,
      messages: {},
    },
    ...overrides,
  };
}

describe("buildRevisionPrompt", () => {
  it("generates a structured Chinese revision prompt with slug, version, quote, and feedback", () => {
    const prompt = buildRevisionPrompt({
      slug: "q4-strategy",
      versionId: "ver_1",
      url: "https://verygist.example/s/q4-strategy",
      threads: [makeThread()],
      locale: "zh-CN",
    });
    expect(prompt).not.toBeNull();
    expect(prompt).toContain("q4-strategy");
    expect(prompt).toContain("ver_1");
    expect(prompt).toContain("Q4 增长目标为 25%");
    expect(prompt).toContain("李总");
    expect(prompt).toContain("请把 25% 调整为 30%");
    expect(prompt).toContain("不要新建重复作品");
  });

  it("generates a structured English revision prompt when locale is en", () => {
    const base = makeThread();
    const prompt = buildRevisionPrompt({
      slug: "q4-strategy",
      versionId: "ver_2",
      threads: [
        makeThread({
          thread: {
            ...base.thread,
            anchor: { schemaVersion: 1, kind: "document", filePath: "index.html" },
            context: { schemaVersion: 1, excerpt: null, originalFilePath: null, rendition: null, assetIds: [] },
          },
        }),
      ],
      locale: "en",
    });
    expect(prompt).not.toBeNull();
    expect(prompt).toContain("Artifact slug: q4-strategy");
    expect(prompt).toContain("Whole file");
    expect(prompt).toContain("do not publish a duplicate");
  });

  it("returns null when threads have no active non-deleted messages", () => {
    const empty = makeThread();
    empty.messages.items = [
      {
        ...empty.messages.items[0],
        content: { state: "deleted", deletedAt: 1700000002000, deletedBy: "usr_2" },
      },
    ];
    expect(
      buildRevisionPrompt({
        slug: "s",
        versionId: "ver_1",
        threads: [empty],
        locale: "zh-CN",
      }),
    ).toBeNull();
  });
});
