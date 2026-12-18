// Sabah Yazısı için günlük kelime hedefi.
export const DAILY_GOAL = 750;

export const wordCount = (text = '') => {
  const t = String(text).trim();
  return t ? t.split(/\s+/u).length : 0;
};

const nfInt = new Intl.NumberFormat('tr-TR');

export const formatNumber = (n) => nfInt.format(n);
