# Sanatçı Defteri

12 haftalık kişisel yaratıcılık defteri. Program, metinler ve alıştırmalar bu uygulama için özgün olarak yazılmıştır.
React + Vite + Tailwind CSS v4 + Lucide ikonları. Tüm veriler tarayıcıda (LocalStorage) saklanır.

## Başlatma

```bash
npm install      # yalnızca ilk sefer
npm run dev      # http://localhost:5173
```

Yayın derlemesi için `npm run build`, derlenmiş hâli denemek için `npm run preview`.

## Bölümler

- **Yolculuk (panel):** 12 haftalık harita, aktif hafta seçimi, genel ilerleme, her haftanın özeti, notları, soruları, görevleri ve olumlaması; yolculuk resmi.
- **Sabah Yazısı:** Çizgili defter görünümlü editör, 750 kelimelik günlük hedef, günün rengi, "geri dönme yok" modu, tam ekran odak modu, otomatik kayıt, yazma takvimi, arşiv, arama ve `.md` / `.txt` dışa aktarma.
- **Olumlama defteri:** Olumlama, iç itiraz ve itirazdan doğan yeni olumlama.
- **İlham Randevusu:** Haftalık plan kartı (etkinlik, tarih, mekân, bütçe, notlar), "Nasıl hissettirdi?" yansıması ve fikir havuzu.
- **Değerlendirme:** Haftalık sorular, haftanın rengi, haftayı tamamlama ve sonraki haftaya geçiş.
- **Yolculuk resmi:** Seçilen renklerden ve yazılardan üretilen, kişiye özel, indirilebilir boyalı tablo.
- **Yedekleme:** Üst menüdeki indirme simgesinden JSON yedeği / Markdown defter indirme, JSON'dan geri yükleme ve sıfırlama.
- **Karanlık mod:** Üst menüdeki ay/güneş simgesi.

## Dosya yapısı

```
src/
  data/weeks.js        12 haftanın içerikleri (özgün)
  data/guide.js        Defterin araçları ve ilkeleri
  data/ideas.js        İlham Randevusu fikir havuzu
  lib/storage.js       LocalStorage okuma/yazma, veri doğrulama, eski anahtardan taşıma
  lib/painting.js      Yolculuk resmi (canvas)
  lib/themes.js        Yazılardan tema çıkarma (resim için)
  lib/export.js        JSON / Markdown / TXT dışa aktarma
  context/AppContext   Uygulama durumu ve otomatik kayıt
  components/          Panel, Sabah Yazısı, Randevu, Değerlendirme, Yedekleme
```
