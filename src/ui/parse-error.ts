import { t } from '@/lib/i18n';
import type { ParseError } from '@/lib/otp';

/** Why a scanned or typed account was not taken, for the person. */
export function parseError(error: ParseError): string {
  switch (error) {
    case 'not_otpauth':
      return t('parse.notOtpauth');
    case 'hotp':
      return t('parse.hotp');
    case 'secret':
      return t('parse.secret');
    case 'algorithm':
      return t('parse.algorithm');
    case 'digits':
      return t('parse.digits');
    case 'period':
      return t('parse.period');
  }
}
