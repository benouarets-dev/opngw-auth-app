import { locale, t } from './i18n';

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(locale, { dateStyle: 'medium' });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });
}

/** How long ago, in words: "just now", "5 min ago", "3 h ago", else the date and time. */
export function ago(iso: string, now = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (seconds < 60) return t('time.justNow');
  if (seconds < 3600) return t('time.minutes', String(Math.floor(seconds / 60)));
  if (seconds < 86_400) return t('time.hours', String(Math.floor(seconds / 3600)));
  return formatDateTime(iso);
}
