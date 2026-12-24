import dayjs from "dayjs";
import "dayjs/locale/vi";
import "dayjs/locale/ja";
import { useSyncExternalStore } from "react";
import { messages } from "./messages";

export const languages = { vi: "Tiếng Việt", en: "English", ja: "日本語" };
type Preferences = { language: keyof typeof languages; dark: boolean };

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

const saved = read("bm.language");
let current: Preferences = {
  language: saved === "en" || saved === "ja" ? saved : "vi",
  dark: read("bm.theme") === "dark",
};
const listeners = new Set<() => void>();

function apply() {
  document.documentElement.lang = current.language;
  document.documentElement.dataset.theme = current.dark ? "dark" : "light";
  dayjs.locale(current.language);
  document.title = "BlueMoon-FMS · " + t("Hệ thống Quản lý Thu phí & Dân cư");
}

export function setPreferences(change: Partial<Preferences>) {
  current = { ...current, ...change };
  apply();
  try {
    localStorage.setItem("bm.language", current.language);
    localStorage.setItem("bm.theme", current.dark ? "dark" : "light");
  } catch { /* Storage may be disabled in private browsing. */ }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
}

export function usePreferences() {
  return useSyncExternalStore(subscribe, () => current);
}

export function t(text: string, ...values: unknown[]): string {
  const translation = Object.prototype.hasOwnProperty.call(messages, text) ? messages[text] : undefined;
  const pattern = current.language === "vi" || !translation
    ? text : translation[current.language === "en" ? 0 : 1];
  let index = 0;
  return values.length ? pattern.replace(/\{\}/g, () => String(values[index++])) : pattern;
}

apply();

// Match only known server templates, leaving names and other supplied values intact.
const detailKeys = [
  "Email '{}' đã tồn tại trong hệ thống.",
  "Mã căn hộ '{}' đã tồn tại.",
  "Biển số '{}' đang được đăng ký gửi tại chung cư.",
  "Căn hộ {} đã có hộ khẩu đang hiệu lực (BR01).",
  "Lập hộ khẩu {} tại căn hộ {}, chủ hộ {}.",
  "Đổi chủ hộ sang {}. {}",
  "Lập hộ khẩu {} (tách từ {}).",
  "Tách {} nhân khẩu sang hộ mới {} ({}).",
  "Import {} nhân khẩu từ Excel cho {}.",
];

export function translateDetail(text: string): string {
  if (!text || current.language === "vi") return text;
  for (const key of detailKeys) {
    const parts = key.split("{}");
    if (!text.startsWith(parts[0])) continue;
    let offset = parts[0].length;
    const values = [];
    for (const separator of parts.slice(1)) {
      const end: number = values.length === parts.length - 2 && text.endsWith(separator)
        ? text.length - separator.length : text.indexOf(separator, offset);
      if (end < 0) break;
      values.push(text.slice(offset, end));
      offset = end + separator.length;
    }
    if (offset === text.length && values.length === parts.length - 1) return t(key, ...values);
  }
  return t(text);
}
