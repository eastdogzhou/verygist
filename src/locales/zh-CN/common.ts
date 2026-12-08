import type { Messages } from "@/lib/i18n";

/** Shared chrome: app title, navigation, generic buttons. Feature areas keep their own files. */
export const common: Messages = {
  "About verygist": "了解 verygist",
  "My artifacts": "我的作品",
  "verygist | A library for your AI work": "非常吉思特 verygist｜你的 AI 作品库",
  "Keep notes, reports and prototypes from different AI tools together. Read them on your phone, share a version with a friend and return to it for your next idea.": "把不同 AI 做的笔记、报告和原型收进同一个作品库。在手机上接着读，发给朋友看，下次有了新想法还能找回来。",

  // Counts (countText): Chinese has no plural, so both keys share one value.
  "{n} version": "{n} 个版本",
  "{n} versions": "{n} 个版本",
  "{n} file": "{n} 个文件",
  "{n} files": "{n} 个文件",
  "{n} sites": "{n} 个站点",
  "{n} token": "{n} 个令牌",
  "{n} tokens": "{n} 个令牌",
  // Language switch
  "Choose a language": "选择语言",
};
