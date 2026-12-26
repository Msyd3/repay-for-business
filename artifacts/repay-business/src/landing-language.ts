export type Lang = 'ar' | 'en';

const LANGUAGE_KEY = 'repay-landing-language';

export function initialLanguage(): Lang {
  try {
    const saved = globalThis.localStorage.getItem(LANGUAGE_KEY);
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    // Storage can be denied in private or embedded browsing sessions.
  }
  const device = globalThis.navigator?.languages?.[0] || globalThis.navigator?.language || '';
  return /^ar(?:-|$)/i.test(device) ? 'ar' : 'en';
}

export function rememberLanguage(lang: Lang): void {
  try {
    globalThis.localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    // The explicit choice still applies for this page session.
  }
}

export function applyDocumentLanguage(lang: Lang): void {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}
