import type { Messages } from "@/lib/i18n";

export const landingConnect: Messages = {
  "Paste this into your AI chat.": "把这段话粘给你的 AI。",
  "Choose your tool and send it the message. Once connected, try asking “Save this report to my library.”": "选好工具，把指令发给它。接好后，你就能在对话里说「把这份报告存进我的作品库」。",
  "Connection guide": "查看接入指南",
  "Choose your AI tool": "选择你的 AI 工具",
  "Help me add {endpoint} as a custom WorkBuddy connector (Streamable HTTP). Guide me through the sign-in or token settings at {setup}. I’ll enter any credentials myself. Use artifact_site_connection to check my account. If no personal account is connected, tell me what’s missing.": "请带我在 WorkBuddy 添加自定义 MCP 连接器，地址是 {endpoint}，方式选 Streamable HTTP。参照 {setup} 引导我登录或在设置里填写令牌。用 artifact_site_connection 核对账号。如果还没连上我的个人账号，请告诉我缺哪一步。",
  "Read {guide}. If missing, install it as ~/.agents/skills/publish-to-verygist/SKILL.md. Follow this site’s sign-in steps and give me the approval link if needed. Check /api/auth/me here. Tell me which personal account you found, or what’s missing if none is connected.": "请读取 {guide}。若尚未安装，把它保存为我的 Codex 技能 ~/.agents/skills/publish-to-verygist/SKILL.md。按本站指南连接账号，需要我登录时发来授权链接。检查本站 /api/auth/me，告诉我连上了哪个个人账号。没有账号信息时，请说明还缺哪一步。",
  "Copy for {tool}": "复制给 {tool}",
  "Copied. Paste it into your chat.": "已复制，粘到对话里即可。",
  "Copy the selected text manually.": "请手动复制选中的指令。",
  "This address works on this computer. For a cloud AI, open verygist at an address it can reach.": "这是本机地址。使用云端 AI 时，请从它能访问的地址打开 verygist。",
};
