// Kullanıcıya verilerinin nerede durduğunu açıkça anlatan gizlilik notu.

import { live } from '../i18n';
import { PRIVACY_EN } from './privacy.en';

const PRIVACY_TR = {
  title: 'Yazdıkların sende kalır',
  short: 'Yazdıkların yalnızca bu cihazda, bu tarayıcıda saklanır; hiçbir sunucuya gönderilmez.',
  points: [
    'Sabah yazıların, randevuların, olumlamaların ve değerlendirmelerin yalnızca bu cihazda, bu tarayıcıda saklanır. Hiçbir sunucuya gönderilmez; sitenin sahibi de dahil kimse göremez.',
    'Defter hesap istemez; izleme aracı, reklam ya da çerez kullanmaz.',
    'Yolculuk resmi için yazılarındaki bazı kelimelere bakılır, ama bu da cihazının içinde olur. Metnin resme yazılmaz.',
  ],
  cautions: [
    'Yazılar şifrelenmez: bu cihazı ve bu tarayıcıyı kullanan biri defterini açabilir. Ortak bir cihaz kullanıyorsan buna dikkat et.',
    'Tarayıcı verilerini silersen, gizli sekmede yazarsan ya da cihaz değiştirirsen yazıların gelmez. Ara sıra yedek al.',
    'İndirdiğin yedek ve metin dosyaları düz metindir; onları güvendiğin bir yerde sakla.',
  ],
};

export const PRIVACY = live(PRIVACY_TR, PRIVACY_EN);
