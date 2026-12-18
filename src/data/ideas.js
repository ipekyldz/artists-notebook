// "İlham Ver" butonu için tek başına yapılabilecek İlham Randevusu fikirleri.
// budget: 'ucretsiz' | 'dusuk' | 'orta'

import { live } from '../i18n';
import { BUDGETS_EN, IDEAS_EN } from './ideas.en';

const BUDGETS_TR = {
  ucretsiz: 'Ücretsiz',
  dusuk: 'Düşük bütçe',
  orta: 'Orta bütçe',
};

const IDEAS_TR = [
  { title: 'Farklı bir semtte fotoğraf yürüyüşü', desc: 'Hiç gitmediğin bir semte git; yalnızca kapıları, pencereleri ya da gölgeleri fotoğrafla.', budget: 'ucretsiz', time: '1,5 saat' },
  { title: 'Sahaf turu', desc: 'Bir sahafta acele etmeden gez; kapağı ya da ilk cümlesi seni çağıran bir kitap seç.', budget: 'dusuk', time: '1 saat' },
  { title: 'Yeni bir kafede suluboya eskiz', desc: 'Küçük bir suluboya seti al, pencere kenarında gördüğün bir köşeyi boya. Güzel olmak zorunda değil.', budget: 'dusuk', time: '1,5 saat' },
  { title: 'Sergi gezisi', desc: 'Bir galeri ya da müzede yalnızca üç esere uzun uzun bak ve her biri için birer cümle yaz.', budget: 'dusuk', time: '2 saat' },
  { title: 'Botanik bahçesinde yaprak avı', desc: 'Farklı biçimlerde yaprak topla ya da çiz; evde onlarla küçük bir kompozisyon kur.', budget: 'ucretsiz', time: '1,5 saat' },
  { title: 'Semt pazarında renk avı', desc: 'Pazarı yalnızca renklere bakarak dolaş; en sevdiğin üç rengi aklında eve taşı.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Tek kişilik sinema', desc: 'Kimseye danışmadan, sadece afişine bakarak bir film seç ve tek başına izle.', budget: 'orta', time: '2,5 saat' },
  { title: 'Kırtasiye keşfi', desc: 'Kendine küçük bir bütçe belirle ve içindeki çocuğun seçeceği malzemeleri al.', budget: 'dusuk', time: '45 dk' },
  { title: 'Vapurda martı eskizi', desc: 'Bir vapura bin, defterini çıkar; martıları, dalgaları ya da yolcuları hızlı çizgilerle çiz.', budget: 'dusuk', time: '1 saat' },
  { title: 'Antika ve eskici pazarı', desc: 'Bir nesnenin geçmişini hayal et ve ona küçük bir hikâye yaz.', budget: 'ucretsiz', time: '1,5 saat' },
  { title: 'Kütüphanede rastgele raf', desc: 'Hiç bakmadığın bir bölümden rastgele üç kitap seç ve birer sayfa oku.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Çömlek atölyesi deneme dersi', desc: 'Elinle çamura dokun; ortaya çıkan şeyin biçimsiz olmasına izin ver.', budget: 'orta', time: '2 saat' },
  { title: 'Gün batımı ritüeli', desc: 'Şehrin yüksek bir noktasında gün batımını izle; renkleri kelimelerle tarif et.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Plakçıda dinleme saati', desc: 'Bir plak dükkânında bilmediğin bir türden albüm dinle.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Çocuk kitapları bölümü', desc: 'Bir kitapçının çocuk bölümünde resimli kitaplara bak; en sevdiğin illüstrasyonu not et.', budget: 'ucretsiz', time: '45 dk' },
  { title: 'Dergi kolajı', desc: 'Eski dergilerden seni çeken görüntüleri kes ve bir kolaj yap — plan yapmadan.', budget: 'dusuk', time: '1,5 saat' },
  { title: 'Bilmediğin bir mutfak', desc: 'Hiç denemediğin bir ülkenin mutfağından yemek ye; tatları bir şiir gibi yaz.', budget: 'orta', time: '1,5 saat' },
  { title: 'Baharatçıda koku keşfi', desc: 'Gözlerini kapat, baharatları kokla; her kokunun sende uyandırdığı anıyı yaz.', budget: 'dusuk', time: '45 dk' },
  { title: 'Planetaryum ya da gece gökyüzü', desc: 'Yıldızları izlemek için şehir ışıklarından biraz uzaklaş ya da bir planetaryuma git.', budget: 'dusuk', time: '2 saat' },
  { title: 'Deneme dans dersi', desc: 'Hiç denemediğin bir dans türünde tek bir derse katıl.', budget: 'orta', time: '1,5 saat' },
  { title: 'Tek başına piknik ve şiir', desc: 'Bir park köşesine örtünü ser, sevdiğin bir şiir kitabını yüksek sesle oku.', budget: 'dusuk', time: '2 saat' },
  { title: 'Yağmurda yürüyüş', desc: 'Şemsiyeni al, yağmurun şehrin seslerini nasıl değiştirdiğini dinle.', budget: 'ucretsiz', time: '45 dk' },
  { title: 'Akvaryum ziyareti', desc: 'Bir akvaryumda en uzun süre izlediğin canlıyı çiz ya da tarif et.', budget: 'orta', time: '2 saat' },
  { title: 'Şehir sesleri kaydı', desc: 'Telefonunla şehrin beş farklı sesini kaydet ve hepsine bir başlık ver.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Kumaşçılar çarşısı', desc: 'Dokuları, desenleri ve renkleri hisset; bir parça kumaş al ve onunla bir şey yap.', budget: 'dusuk', time: '1 saat' },
  { title: 'Mimari detay avı', desc: 'Tarihî bir yapının süslemelerini incele ve bir motifini defterine kopyala.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Tek bir çiçek', desc: 'Çiçekçiden tek bir çiçek al; onu farklı açılardan üç kez çiz.', budget: 'dusuk', time: '1 saat' },
  { title: 'İstasyonda hikâye avı', desc: 'Bir tren ya da otobüs garında insanları izle ve üç yolcuya hayali hikâyeler yaz.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Çay bahçesinde haiku', desc: 'Bir çay bahçesinde otur ve gördüklerinden üç haiku (5-7-5) yaz.', budget: 'dusuk', time: '1 saat' },
  { title: 'Kendine kartpostal', desc: 'Bir müze dükkânından kartpostal al ve gelecekteki kendine yazıp postala.', budget: 'dusuk', time: '45 dk' },
  { title: 'Ebru atölyesi', desc: 'Suyun üzerinde boyaların dansını izlemek için bir ebru deneme dersine katıl.', budget: 'orta', time: '2 saat' },
  { title: 'Sokak müzisyeni molası', desc: 'Bir sokak müzisyeninin önünde bir şarkı boyunca dur, gözlerini kapatıp dinle.', budget: 'ucretsiz', time: '30 dk' },
  { title: 'Oyuncakçı ziyareti', desc: 'Bir oyuncakçıda dolaş; çocukken çok istediğin oyuncağı hatırla ve onu yaz.', budget: 'ucretsiz', time: '45 dk' },
  { title: 'Doku frotajı', desc: 'İnce kâğıt ve kurşun kalemle ağaç kabuklarının, rögar kapaklarının dokusunu çıkar.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Sabah fırını', desc: 'Erken saatte bir fırına git, sıcak bir şey al ve şehrin uyanışını izle.', budget: 'dusuk', time: '45 dk' },
  { title: 'Hat ya da tezhip sergisi', desc: 'Bir harfin nasıl bir resme dönüştüğünü yakından incele.', budget: 'dusuk', time: '1,5 saat' },
  { title: 'Kör çizim egzersizi', desc: 'Bir kafede kâğıda bakmadan karşındaki nesneleri çiz. Sonuca gül.', budget: 'dusuk', time: '45 dk' },
  { title: 'Bitki fidanı al', desc: 'Bir fidancıya git, sana göz kırpan bir bitki seç ve ona bir isim ver.', budget: 'dusuk', time: '1 saat' },
  { title: 'Eski fotoğraf albümü', desc: 'Ailenin eski fotoğraflarından birini seç ve o anın içinden bir hikâye yaz.', budget: 'ucretsiz', time: '1 saat' },
  { title: 'Kısa tren/otobüs kaçamağı', desc: 'Yakın bir kasabaya git, haritaya bakmadan yürü ve kaybolmanın tadını çıkar.', budget: 'orta', time: 'Yarım gün' },
];

export const BUDGETS = live(BUDGETS_TR, BUDGETS_EN);
export const IDEAS = live(IDEAS_TR, IDEAS_EN);
