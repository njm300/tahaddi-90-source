import type { Language } from "@/lib/i18n";
import { localizedCategory, localizedDifficulty, localizedOptionLetter, localizedStatus } from "@/lib/i18n";

export const categoryLabel = (value: string, language: Language) => localizedCategory(value, language);
export const difficultyLabel = (value: string, language: Language) => localizedDifficulty(value, language);
export const statusLabel = (value: string, language: Language) => localizedStatus(value, language);
export const optionLetter = (index: number, language: Language) => localizedOptionLetter(index, language);

export const fmt = (n: number | null | undefined) => (n ?? 0).toLocaleString("en-US");
export const pct = (n: number | null | undefined) => {
  const v = n ?? 0;
  const p = v <= 1 ? v * 100 : v;
  return `${p.toFixed(1).replace(/\.0$/, "")}%`;
};
export const pctNum = (n: number | null | undefined) => {
  const v = n ?? 0;
  return v <= 1 ? v * 100 : v;
};

export function errMsg(e: unknown, fallback = "حدث خطأ غير متوقع، حاول مرة أخرى", language: Language = "ar") {
  const d = (e as { data?: { error?: string } } | null)?.data;
  if (language === "en") {
    const message = d?.error;
    if (message && message in EN_ERROR_MESSAGES) return EN_ERROR_MESSAGES[message];
    return fallback === "حدث خطأ غير متوقع، حاول مرة أخرى" ? "Something went wrong. Please try again." : fallback;
  }
  return d?.error || fallback;
}

const EN_ERROR_MESSAGES: Record<string, string> = {
  "اسم المتسابق مستخدم بالفعل": "That player name is already in use.",
  "رمز الدعوة غير صالح": "The invite code is invalid.",
  "الغرفة غير متاحة": "This room is unavailable.",
  "لا يمكن تنفيذ العملية": "This action could not be completed.",
};

export function fmtDate(s: string, language: Language = "ar") {
  try {
    return new Date(s).toLocaleDateString(language === "ar" ? "ar-SA-u-nu-latn" : "en-US", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return s;
  }
}
