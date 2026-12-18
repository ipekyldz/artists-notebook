import { t } from '../i18n';
import { CalendarHeart, ClipboardCheck, Compass, PenLine } from 'lucide-react';

export const TABS = [
  {
    id: 'yolculuk',
    icon: Compass,
    get label() {
      return t('Yolculuk');
    },
    get short() {
      return t('Yolculuk');
    },
  },
  {
    id: 'sayfalar',
    icon: PenLine,
    get label() {
      return t('Sabah Yazısı');
    },
    get short() {
      return t('Yazı');
    },
  },
  {
    id: 'bulusma',
    icon: CalendarHeart,
    get label() {
      return t('İlham Randevusu');
    },
    get short() {
      return t('Randevu');
    },
  },
  {
    id: 'degerlendirme',
    icon: ClipboardCheck,
    get label() {
      return t('Değerlendirme');
    },
    get short() {
      return t('Değerlendir');
    },
  },
];
