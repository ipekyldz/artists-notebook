// Sanatçı Defteri'nin 12 haftalık programı. Temalar, özetler, görevler, notlar,
// sorular ve olumlamalar bu uygulama için özgün olarak yazılmıştır.
//
//  theme / title  · haftanın kısa adı ve başlığı
//  summary        · haftanın kısa tanıtımı
//  tasks          · isteğe bağlı alıştırmalar (kullanıcı istediklerini seçer)
//  notes          · "akılda tut" notları; Sabah Yazısı'ndaki hatırlatma kartında da görünür
//  prompts        · sabah yazısı için ilham soruları
//  affirmation    · haftanın olumlaması

import { live } from '../i18n';
import { WEEKS_EN } from './weeks.en';

const WEEKS_TR = [
  {
    n: 1,
    theme: 'Merak',
    title: 'Merakla Başlamak',
    summary:
      'İlk hafta bir alışkanlık kurmakla ilgili: her sabah yazmak ve haftada bir kendinle randevuya çıkmak. Ne yaratacağını bilmek zorunda değilsin; yalnızca neyin ilgini çektiğini fark etmeye başlıyorsun.',
    tasks: [
      'Merak listesi: Son zamanlarda "bunu bir denesem" dediğin on şeyi yaz.',
      'Evinde hiç dikkatle bakmadığın bir köşeyi seç ve orada gördüğün beş ayrıntıyı not et.',
      'Çocukken saatlerce kendini kaptırdığın üç uğraşı hatırla; birini bu hafta on dakikalığına dene.',
      'Defterinin ilk sayfasına bu yolculuktan ne beklediğini bir paragrafla yaz.',
      'Her akşam günün en güzel anını tek bir cümleyle not et.',
      'İlk İlham Randevunu planla ve takvimine yaz.',
    ],
    notes: ['Başlamak için hazır hissetmen gerekmiyor.', 'Sabah yazısının doğru ya da yanlış bir biçimi yok.', 'Merak, yetenekten önce gelir.'],
    prompts: ['Bugün neyi daha yakından görmek isterdim?', 'Çocukken hangi oyunlarda zamanı unutuyordum?', 'Yaratıcı hayatım için tek bir dileğim olsa ne olurdu?'],
    affirmation: 'Merakımın peşinden gitmeye izin veriyorum.',
  },
  {
    n: 2,
    theme: 'Göz',
    title: 'Bakmayı Yeniden Öğrenmek',
    summary:
      'Yaratmak, görmekle başlar. Bu hafta acele etmeden bakmayı; renkleri, gölgeleri ve sıradan nesnelerdeki biçimleri fark etmeyi çalışıyorsun. Gördüklerin, yaratacaklarının hammaddesi.',
    tasks: [
      'Renk avı: Bir gün boyunca tek bir rengin peşine düş; gördüğün her yerde not al ya da fotoğrafla.',
      'Kör çizim: Bir nesneye bak ve kâğıda hiç bakmadan, kalemi kaldırmadan beş dakika çiz.',
      'Pencerenden görünen manzarayı üç farklı saatte birer cümleyle anlat.',
      'Yalnızca gölgeleri ya da yalnızca dokuları fotoğrafladığın bir yürüyüş yap.',
      'Seni etkileyen bir resim, afiş ya da fotoğraf bul; neden etkilediğini üç kelimeyle yaz.',
      'Gün içinde gözünden kaçan bir ayrıntıyı her akşam not et.',
    ],
    notes: ['Dikkatle bakmak da yaratmaktır.', 'Sıradan olan, yakından bakınca sıradan değildir.', 'Her şeyi kaydetmen gerekmiyor; fark etmen yeter.'],
    prompts: ['Bugün gördüğüm en güzel renk neydi, nerede?', 'Her gün önünden geçtiğim ama hiç bakmadığım şey ne?', 'Gözlerimi kapatınca aklıma gelen ilk görüntü ne?'],
    affirmation: 'Dünyaya her gün yeni gözlerle bakıyorum.',
  },
  {
    n: 3,
    theme: 'Oyun',
    title: 'Oyunu Hatırlamak',
    summary:
      'Sonuç kaygısı oyunu boğar. Bu hafta hiçbir şey üretmek zorunda olmadan malzemelerle oynuyor, saçma ve renkli denemelere izin veriyorsun. Amaç güzel bir şey yapmak değil, eğlenmek.',
    tasks: [
      'Beş dakikalık karalama: Kalemi hiç kaldırmadan kâğıtta gezdir, sonra çıkan şekillerde bir yüz ya da hayvan ara.',
      'Pastel boya, oyun hamuru ya da parmak boyasıyla yarım saat oyna.',
      'Bilerek "kötü" üç çizim yap ve en çok güldüğünü sakla.',
      'Sevdiğin bir melodiye kendi saçma sözlerini yaz ve yüksek sesle söyle.',
      'Kâğıttan bir şey katla, kes ya da yapıştır; ne olacağını önceden planlama.',
      'Bir öğleden sonra boyunca "neden olmasın?" de: farklı bir yoldan yürü, hiç denemediğin bir yemeği dene.',
    ],
    notes: ['Oyun, ciddi işin hazırlığıdır.', 'Kötü bir deneme de bir denemedir.', 'Eğleniyorsan doğru yoldasın.'],
    prompts: ['Son ne zaman sonucu düşünmeden bir şey yaptım?', 'İçimdeki çocuk bugün ne yapmak isterdi?', 'Yapmaktan utandığım ama aslında hoşuma giden şey ne?'],
    affirmation: 'Kusursuz olmak zorunda değilim; oynamaya izin veriyorum.',
  },
  {
    n: 4,
    theme: 'Ses',
    title: 'Kendi Sesini Duymak',
    summary:
      'Başkalarının beklentileri, kendi isteklerinin üstünü örtebilir. Bu hafta neyi gerçekten sevdiğini, neyi alışkanlıkla yaptığını ayırt ediyor; kendi zevkini ve sesini adlandırıyorsun.',
    tasks: [
      'Bir hafta boyunca "burada zamanı unuttum" dediğin anları topla; hangisi en çok sana benziyor?',
      'Sevdiğin beş eseri (şarkı, film, resim, kitap) yan yana koy; ortak noktaları ne?',
      'Bir gün boyunca "evet" dediğin ama aslında istemediğin şeyleri not et.',
      'Çoğu kişinin aksine düşündüğün bir konuda fikrini bir sayfa boyunca savun.',
      'Aynı cümleyi beş farklı el yazısıyla yaz; hangisi sana benziyor?',
      'Zevk haritanı çıkar: sevdiğin renkler, kokular, sesler ve dokular.',
    ],
    notes: ['Zevkin bir pusuladır.', 'Herkesin sevdiğini sevmek zorunda değilsin.', 'Kendi sesin ilk başta fısıltı gibi gelebilir.'],
    prompts: ['Kimse görmeyecek olsa ne yaratırdım?', 'Hangi konuda fikrimi söylemekten çekiniyorum?', 'Bana ait olduğunu hissettiğim bir şey ne?'],
    affirmation: 'Kendi sesim değerli; onu duymaya hazırım.',
  },
  {
    n: 5,
    theme: 'Ritim',
    title: 'Kendi Ritmini Bulmak',
    summary:
      'Yaratıcılık büyük boşlukları beklemez; küçük ve düzenli anlarla büyür. Bu hafta günün hangi saatlerinde canlı olduğunu keşfediyor ve yaratmak için kendine küçük ama sabit bir yer açıyorsun.',
    tasks: [
      'Enerji haritası: Üç gün boyunca birkaç saatte bir enerjini 1 ile 5 arasında puanla; en canlı saatlerini bul.',
      'Her gün on beş dakikalık bir "yaratma molası" belirle ve takvimine yaz.',
      'Kısa bir başlama ritüeli kur: bir içecek, bir şarkı, ardından beş dakika çizim ya da yazı.',
      'Seni en çok oyalayan üç dikkat dağıtıcıyı yaz ve birini bu hafta sınırla.',
      'Yirmi dakika yürü ve adımlarının ritmine uyan bir cümle ya da melodi bul.',
      'Haftanın sonunda en akışta hissettiğin anı yaz: nerede, ne zaman, kiminle?',
    ],
    notes: ['Küçük ve düzenli, büyük ve ara sıradan iyidir.', 'Ritmin başkasınınkine benzemek zorunda değil.', 'Dinlenmek de ritmin bir parçasıdır.'],
    prompts: ['Günün hangi saatinde kendim gibi hissediyorum?', 'Yaratıcılığıma yer açmak için neyi azaltabilirim?', 'Kendime ayırdığım on beş dakika neye benzerdi?'],
    affirmation: 'Kendi ritmime güveniyorum.',
  },
  {
    n: 6,
    theme: 'Malzeme',
    title: 'Elleriyle Düşünmek',
    summary:
      'Bazı fikirler kafada değil, ellerde doğar. Bu hafta farklı malzemelere dokunuyor; dokuları, ağırlıkları, kokuları keşfediyor ve bir şeyi elle yapmanın sakinleştirici gücünü deniyorsun.',
    tasks: [
      'Evde bulduğun on farklı dokuyu (kumaş, kâğıt, ip, kabuk) bir kutuda topla.',
      'Topladığın malzemelerle bir sayfalık doku kolajı yap.',
      'Yeni bir el işine bir saat ver: örgü, kil, nakış ya da hamur.',
      'Bir yaprağı ya da taşı yakından incele ve büyütülmüş halini çiz.',
      'Yalnızca tek bir renk ve beyazla bir sayfayı baştan sona boya.',
      'Atacağın bir ambalajı küçük bir esere dönüştür.',
    ],
    notes: ['Eller, aklın bulamadığını bulabilir.', 'Malzemenin pahalı olması gerekmez.', 'Sürecin keyfi, sonuçtan önemlidir.'],
    prompts: ['Hangi dokuya dokunmak beni sakinleştiriyor?', 'Elimle yaptığım ve gurur duyduğum son şey neydi?', 'Hangi malzemeyi hep denemek istedim?'],
    affirmation: 'Ellerim yaratmayı biliyor.',
  },
  {
    n: 7,
    theme: 'Cesaret',
    title: 'Görünmeye Cesaret Etmek',
    summary:
      'Yaptığını göstermek, yapmaktan zor gelebilir. Bu hafta küçük riskler alıyor, yarım kalmış bir işe geri dönüyor ve başkalarının ne diyeceği kaygısıyla nazikçe yüzleşiyorsun.',
    tasks: [
      'Yarım kalmış bir işini seç ve bitirmek için ilk küçük adımı at.',
      'Bir çalışmanı (bir çizim, bir paragraf, bir fotoğraf) güvendiğin bir kişiye göster.',
      'En büyük yaratıcı kaygını yaz; ardından olabilecek en kötü şeyin gerçekte ne olacağını yaz.',
      'Daha önce hiç yapmadığın küçük bir şeyi açık alanda yap; örneğin bir parkta çizim.',
      'Bu hafta aldığın her küçük risk için defterine bir yıldız çiz.',
      'Hayran olduğun bir sanatçının ilk, acemi işlerini araştır.',
    ],
    notes: ['Cesaret, korkuyla birlikte yürümektir.', 'Bitmiş, mükemmelden iyidir.', 'Göstermek, büyümenin bir parçasıdır.'],
    prompts: ['Başkalarının ne düşüneceğini önemsemeseydim ne yapardım?', 'Hangi işimi saklıyorum, neden?', 'Bugün atabileceğim en küçük cesur adım ne?'],
    affirmation: 'Görünür olmaya izin veriyorum.',
  },
  {
    n: 8,
    theme: 'Hafıza',
    title: 'Hikâyeni Malzemeye Çevirmek',
    summary:
      'Anıların, tükenmeyen bir malzeme kutusu. Bu hafta eski fotoğrafları, aile hikâyelerini, tarifleri ve sevdiğin yerleri yaratıcılığın için bir kaynak olarak kullanıyorsun.',
    tasks: [
      'Eski bir fotoğrafını seç ve o günün kokusunu, sesini, havasını yaz.',
      'Ailenden birine bir hikâye anlatmasını iste ve kendi kelimelerinle yaz.',
      'Sevdiğin bir yemeğin hikâyesini yaz, sonra onu pişir.',
      'Yaşadığın sokakların basit bir haritasını çiz ve önemli yerleri işaretle.',
      'Bir şarkının seni götürdüğü anıyı küçük bir sahne gibi anlat.',
      'Bir anından ilham alan küçük bir eser yap: bir çizim, bir şiir ya da bir kolaj.',
    ],
    notes: ['Her hikâye anlatıldıkça yeniden yaratılır.', 'Sıradan bir anı bile iyi bir başlangıçtır.', 'Geçmişin, bugün yarattığını besleyebilir.'],
    prompts: ['Çocukluğumun rengi ne?', 'Hangi koku beni hemen bir yere götürüyor?', 'Ailemden hangi yaratıcı izi taşıyorum?'],
    affirmation: 'Hikâyem yaratıcılığımı besliyor.',
  },
  {
    n: 9,
    theme: 'Doğa',
    title: 'Dışarıda Yaratmak',
    summary:
      'Doğa sabırla ve döngülerle çalışır. Bu hafta dışarıda vakit geçiriyor, mevsimi gözlemliyor ve doğadan biçim, renk ve ritim ödünç alıyorsun.',
    tasks: [
      'Bir saatini telefonsuz olarak bir parkta, sahilde ya da bahçede geçir.',
      'Gördüğün yapraklardan ve çiçeklerden bir renk paleti çıkar ve defterine boya.',
      'Bir ağacı dört farklı açıdan çiz.',
      'Dal, yaprak ve taşlarla yere geçici bir desen kur ve fotoğrafla.',
      'Bir hafta boyunca gökyüzünü her gün aynı saatte tek cümleyle anlat.',
      'Bir bitki yetiştirmeye başla ya da bir bitkinin bakımını üstlen.',
    ],
    notes: ['Yavaş büyümek de büyümektir.', 'Her şeyin bir mevsimi var.', 'Dışarı çıkmak, içeri bakmanın yollarından biridir.'],
    prompts: ['İçimde şu an hangi mevsim var?', 'Doğada beni en çok ne sakinleştiriyor?', 'Bir bitki olsaydım neye ihtiyaç duyardım?'],
    affirmation: 'Kendi mevsimlerime saygı duyuyorum.',
  },
  {
    n: 10,
    theme: 'Bağ',
    title: 'Birlikte Büyümek',
    summary:
      'Yaratıcılık çoğu zaman yalnız başlar ama paylaşıldıkça büyür. Bu hafta birlikte üretebileceğin insanları, ilham aldığın sanatçıları ve parçası olabileceğin toplulukları düşünüyorsun.',
    tasks: [
      'Bir arkadaşınla birlikte bir şey yap: birlikte çizin, pişirin ya da yazın.',
      'İlham aldığın beş sanatçıyı yaz; her birinden öğrenmek istediğin bir şeyi not et.',
      'Yakınındaki bir atölyeyi, sergiyi ya da buluşmayı araştır ve birine katıl.',
      'Birine el yapımı küçük bir hediye hazırla.',
      'Bir arkadaşına küçük bir eser takası öner: ikiniz de bir şey yapın ve değiştirin.',
      'Yaratıcı hayallerini rahatça anlatabileceğin biriyle uzun bir sohbet planla.',
    ],
    notes: ['Seni anlayan bir kişi bile yeter.', 'Paylaşmak, işi büyütür.', 'İlham almak, taklit etmek değildir.'],
    prompts: ['Yanında en yaratıcı hissettiğim kişi kim?', 'Hangi topluluğun parçası olmak isterdim?', 'Birine hangi yaratıcı hediyeyi verirdim?'],
    affirmation: 'Beni besleyen insanlarla birlikte büyüyorum.',
  },
  {
    n: 11,
    theme: 'Dönüşüm',
    title: 'Yeniden Yorumlamak',
    summary:
      'Bu noktada epey malzeme biriktirdin. Bu hafta eski yazılarına, çizimlerine ve fikirlerine geri dönüp onları yeniden kuruyor, değiştiriyor ve beklenmedik birleşimler deniyorsun.',
    tasks: [
      'Eski sabah yazılarından sevdiğin üç cümleyi seç ve onlardan kısa bir şiir kur.',
      'Eski bir çiziminin üzerine yeniden çiz, boya ya da onu kesip yeniden birleştir.',
      'İlgisiz iki fikri birleştir ("deniz + mutfak" gibi) ve ortaya çıkanı çiz ya da yaz.',
      'Bir çalışmanı başka bir türe çevir: şiiri resme, resmi bir melodiye.',
      'Odanın bir köşesini aynı eşyalarla yeniden düzenle.',
      'Birinci haftada yazdığın beklentileri yeniden oku; neler değişti?',
    ],
    notes: ['Hiçbir şey boşa gitmez; her şey malzemedir.', 'Yeni fikir çoğu zaman iki eski fikrin buluşmasıdır.', 'Değişmek de kendine sadık kalmanın bir yolu olabilir.'],
    prompts: ['Eski bir işimde bugün neyi farklı yapardım?', 'Hangi iki ilgimi hiç birleştirmedim?', 'Bu yolculukta bende en çok ne değişti?'],
    affirmation: 'Her şey yeni bir şeye dönüşebilir.',
  },
  {
    n: 12,
    theme: 'Hasat',
    title: 'Toplamak ve Sürdürmek',
    summary:
      'Son hafta, on iki haftada ektiklerini toplama zamanı. Yaptıklarını bir araya getiriyor, kendini kutluyor ve yaratıcı alışkanlıklarını nasıl sürdüreceğine dair küçük ve gerçekçi bir plan yapıyorsun.',
    tasks: [
      'On iki haftada yaptığın her şeyi (yazı, çizim, fotoğraf) bir masada ya da klasörde topla.',
      'Kendine küçük bir sergi yap: en sevdiğin beş işi duvara as.',
      'Yolculuk resmini indir ve sana ne anlattığını birkaç cümleyle yaz.',
      'Önümüzdeki üç ay için üç küçük yaratıcı hedef belirle.',
      'Sürdürmek istediğin alışkanlıkları seç ve takvimine yerleştir.',
      'Bu yolculuğu tamamladığın için kendine bir ödül ver.',
    ],
    notes: ['Yolculuğun sonu, yeni bir başlangıçtır.', 'Ne kadar yol aldığını görmek için arada bir geriye bak.', 'Küçük adımlar uzun yolları tamamlar.'],
    prompts: ['Bu on iki haftada kendim hakkında ne öğrendim?', 'Hangi alışkanlığı bırakmak istemiyorum?', 'Bir yıl sonraki halime ne söylemek isterim?'],
    affirmation: 'Yaratıcı yolculuğum devam ediyor.',
  },
];

/** Etkin dildeki 12 hafta. */
export const WEEKS = live(WEEKS_TR, WEEKS_EN);

export const getWeek = (n) => WEEKS[Math.min(12, Math.max(1, n)) - 1];
