import type { Translator } from "@/lib/i18n";

/** One entry prompt for the homepage and connection guide, including mounted deployments. */
export function agentPrompt(base: string, t: Translator): string {
  return t("Read {url} and help me save my work to verygist. Use this conversation to identify the work. If it is unclear, ask which file or project I mean. If authorization is needed, show me the authorization link and continue after I approve. Only share the work when I ask.", { url: `${base.replace(/\/$/, "")}/for-agents.md` });
}
