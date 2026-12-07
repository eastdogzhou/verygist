"use client";

import { ArrowUpRight, Check, Copy } from "lucide-react";
import { useRef, useState, type ReactElement } from "react";
import Link from "next/link";
import { useT } from "@/components/locale-provider";
import styles from "./landing-connect.module.css";

const clients = { workbuddy: "WorkBuddy", codex: "Codex" } as const;
type Client = keyof typeof clients;

/** Gives each tool a copyable, account-scoped setup instruction for this deployment. */
export default function LandingConnect({ base }: { base: string }): ReactElement {
  const t = useT();
  const [client, selectClient] = useState<Client>("workbuddy");
  const [feedback, setFeedback] = useState<{ text: string; copied: boolean } | null>(null);
  const preview = useRef<HTMLParagraphElement>(null);
  const local = /^(?:localhost|.+\.localhost|127\.[\d.]+|\[::1\])$/.test(new URL(base).hostname);
  const text = client === "workbuddy"
    ? t("Help me add {endpoint} as a custom WorkBuddy connector (Streamable HTTP). Guide me through the sign-in or token settings at {setup}. I’ll enter any credentials myself. Use artifact_site_connection to check my account. If no personal account is connected, tell me what’s missing.", {
      endpoint: `${base}/mcp`, setup: `${base}/for-agents#mcp`,
    })
    : t("Read {guide}. If missing, install it as ~/.agents/skills/publish-to-verygist/SKILL.md. Follow this site’s sign-in steps and give me the approval link if needed. Check /api/auth/me here. Tell me which personal account you found, or what’s missing if none is connected.", {
      guide: `${base}/for-agents.md`,
    });
  const result = feedback?.text === text ? feedback : null;

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ text, copied: true });
    } catch {
      const node = preview.current;
      if (node?.textContent !== text) return;
      const range = document.createRange();
      range.selectNodeContents(node);
      node.focus({ preventScroll: true });
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      setFeedback({ text, copied: false });
    }
  }

  return (
    <section id="connect" className={styles.section} aria-labelledby="connect-title">
      <div className={styles.intro}>
        <h2 id="connect-title">{t("Paste this into your AI chat.")}</h2>
        <p>{t("Choose your tool and send it the message. Once connected, try asking “Save this report to my library.”")}</p>
        <Link className={styles.guide} href="/for-agents">
          {t("Connection guide")} <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.composer}>
        <fieldset className={styles.choices}>
          <legend className={styles.srOnly}>{t("Choose your AI tool")}</legend>
          {(Object.keys(clients) as Client[]).map(name => (
            <label key={name} className={styles.choice}>
              <input type="radio" name="connect-agent" value={name} checked={client === name}
                onChange={() => { selectClient(name); setFeedback(null); }} />
              {clients[name]}
            </label>
          ))}
        </fieldset>
        <p data-agent-prompt ref={preview} tabIndex={-1} className={styles.prompt}>{text}</p>
        <div className={styles.actions}>
          <button type="button" onClick={copy} className={styles.copy}>
            {result?.copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {t("Copy for {tool}", { tool: clients[client] })}
          </button>
          <span role="status" className={styles.feedback}>
            {result && (result.copied ? t("Copied. Paste it into your chat.") : t("Copy the selected text manually."))}
          </span>
        </div>
        {local && <p className={styles.local}>{t("This address works on this computer. For a cloud AI, open verygist at an address it can reach.")}</p>}
      </div>
    </section>
  );
}
