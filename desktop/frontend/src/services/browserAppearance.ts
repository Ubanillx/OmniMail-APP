import type { AppSettings } from "../types/settings";
import { readStoredLanguage } from "../i18n";
import {
  THEME_PREF_STORAGE_KEY,
  readStoredDarkHtmlMode,
  resolveThemeFromPref,
} from "../state/storageHelpers";

// 浏览器演示只在本机记录界面偏好。桌面端由各工作空间的设置文件管理。
export function readBrowserAppearance(profile: string): Partial<AppSettings> {
  const language = readStoredLanguage();
  try {
    const saved = window.localStorage.getItem(THEME_PREF_STORAGE_KEY);
    const themePreference =
      saved === "light" || saved === "dark" ? saved : "system";
    const key = "omnimail:appearance:" + profile;
    const stored = JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
    return {
      language,
      themePreference,
      theme: resolveThemeFromPref(themePreference),
      darkHtmlMode: readStoredDarkHtmlMode(),
      cornerRadius:
        stored.cornerRadius === "large" || stored.cornerRadius === "small"
          ? stored.cornerRadius
          : "medium",
      spamTrashPosition:
        stored.spamTrashPosition === "bottom" ? "bottom" : "archive",
      threadOrder: stored.threadOrder === "asc" ? "asc" : "desc",
      mailListStyle: stored.mailListStyle === "divider" ? "divider" : "card",
      density: stored.density === "compact" ? "compact" : "comfortable",
    };
  } catch {
    return { language, threadOrder: "desc" };
  }
}

export function saveBrowserAppearance(profile: string, settings: AppSettings) {
  const { cornerRadius, spamTrashPosition, mailListStyle, density } = settings;
  try {
    localStorage.setItem(
      "omnimail:appearance:" + profile,
      JSON.stringify({
        cornerRadius,
        spamTrashPosition,
        threadOrder: settings.threadOrder,
        mailListStyle,
        density,
      }),
    );
  } catch {
    /* 受限环境沿用当前会话设置。 */
  }
}
