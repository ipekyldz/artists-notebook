// Sabah Yazısı için günlük kelime hedefi.
export const DAILY_GOAL = 750;

export const wordCount = (text = '') => {
  const t = String(text).trim();
  return t ? t.split(/\s+/u).length : 0;
};

import { locale } from '../i18n';

export const formatNumber = (n) => new Intl.NumberFormat(locale()).format(n);
