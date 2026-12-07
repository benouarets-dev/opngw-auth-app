import { router } from 'expo-router';

import type { Challenge } from '@/lib/challenges';
import { ago } from '@/lib/format';
import { t } from '@/lib/i18n';

import { Row } from './native';

/** Whether a request can still be answered (pending and within its two minutes). */
export function isOpen(c: Challenge, now = Date.now()): boolean {
  return c.status === 'pending' && Date.parse(c.expires_at) > now;
}

/** How a sign-in request ended, in words, with a symbol and colour. */
export function requestLook(c: Challenge) {
  if (isOpen(c)) {
    return {
      label: t('history.pending'),
      sf: 'hourglass',
      md: 'hourglass_top',
      color: '#FF9F0A',
    } as const;
  }
  switch (c.status) {
    case 'approved':
      return {
        label: t('history.approved'),
        sf: 'checkmark.circle.fill',
        md: 'check_circle',
        color: '#34C759',
      } as const;
    case 'denied':
      return {
        label: t('history.denied'),
        sf: 'xmark.circle.fill',
        md: 'cancel',
        color: '#FF3B30',
      } as const;
    default:
      return {
        label: t('history.expired'),
        sf: 'clock.badge.xmark',
        md: 'timer_off',
        color: '#8E8E93',
      } as const;
  }
}

/** Where a request came from, as far as the console saw it: browser, system, place. */
export function requestFrom(c: Challenge): string {
  return [c.client.browser, c.client.os, c.client.location].filter(Boolean).join(' · ');
}

/** One sign-in request in a history list; a tap opens it (an open one can be answered there). */
export function HistoryRow({ origin, request }: { origin: string; request: Challenge }) {
  const look = requestLook(request);
  return (
    <Row
      title={look.label}
      subtitle={[ago(request.created_at), requestFrom(request)].filter(Boolean).join(' · ')}
      icon={{ sf: look.sf, md: look.md, color: look.color }}
      chevron
      onPress={() => router.push({ pathname: '/request', params: { origin, id: request.id } })}
    />
  );
}
