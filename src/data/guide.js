// Sanatçı Defteri'nin araçları ve ilkeleri (özgün metin).

import { live } from '../i18n';
import { GUIDE_EN } from './guide.en';

const GUIDE_TR = {
  title: 'Defterin nasıl çalışır?',
  summary:
    'Sanatçı Defteri, on iki hafta boyunca yaratıcılığına her gün biraz yer açman için tasarlandı. Hepsi birkaç basit araca dayanıyor; hiçbirini kusursuz yapmak zorunda değilsin.',
  tools: [
    {
      id: 'yazi',
      title: 'Sabah Yazısı',
      text: 'Uyanınca aklından geçenleri durmadan yaz. Hedef yaklaşık 750 kelime; amaç güzel yazmak değil, zihnini boşaltıp güne hafiflemiş başlamak.',
    },
    {
      id: 'randevu',
      title: 'İlham Randevusu',
      text: 'Haftada bir, yalnız başına, seni meraklandıran bir yere git: bir sergi, bir pazar, bir yürüyüş. Bir şey üretmek için değil, ilham toplamak için.',
    },
    {
      id: 'olumlama',
      title: 'Olumlama Defteri',
      text: 'Bir olumlama yaz, içinden yükselen itirazı da not et, sonra o itirazı yeni ve nazik bir cümleye çevir.',
    },
    {
      id: 'bakis',
      title: 'Haftalık Değerlendirme',
      text: 'Her haftanın sonunda birkaç soruyla nerede olduğuna bak ve haftanı bir renkle özetle.',
    },
  ],
  remember: [
    'Yanlış yapmanın bir yolu yok; sadece devam et.',
    'Görevlerin hepsini yapmak zorunda değilsin; sana seslenenleri seç.',
    'Bazı haftalar zor geçebilir; kendine nazik ol.',
    'Yazdıkların yalnızca bu tarayıcıda kalır.',
  ],
};

export const GUIDE = live(GUIDE_TR, GUIDE_EN);
