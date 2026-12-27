# MyTubeTool: kısa tasarım (2026-12-26)

**Amaç:** YouTube ara reklamlarını, geniş yetki isteyen üçüncü taraf bir eklentiye güvenmeden engellemek.

**Kapsam:** www, m ve music.youtube.com. **Kapsam dışı:** diğer siteler, başka sitelere gömülü YouTube videoları, Web Store yayını, engellenen reklam sayacı.

**Kısıtlar:** Yalnızca YouTube izni; dışarıya hiç istek yok; uzaktan kod veya liste yok; kendiliğinden güncelleme yok.

## Değerlendirilen yollar
1. **Yalnızca adres listesi:** Basit, ancak video reklamları videoyla aynı sunuculardan geldiği için yetmez.
2. **Yalnızca reklamı hızlı geçme:** Dayanıklı, ancak reklam kısa süre görünür.
3. **Reklam verisini temizleme + yedek olarak hızlı geçme (seçilen):** Reklam oynatıcıya hiç bildirilmez; kaçarsa yedek devreye girer.

## Parçalar
- `kurallar.js`: Temizlenecek alanlar ve temizleme işlevi. YouTube değişince önce buraya bakılır.
- `sayfa.js`: Sayfanın içinde çalışır, gelen veriyi oynatıcıdan önce temizler. Reklam silinince YouTube videoyu beklettiği için video isteğini de reklamsız yanıt isteyecek biçimde düzenler.
- `yedek.js`: Reklam yine de başlarsa sesi kapatır, 16x hızlandırır, "Geç" düğmesine basar, sonra eski ayarları geri yükler. Gerçek videoyu atlamamak için **asla ileri sarmaz**.
- `gizle.css`: Sayfadaki reklam kutularını gizler.
- `ag-kurallari.json`: YouTube'un iki reklam adresini engeller.
- `arkaplan.js`, `pencere.*`: Aç/kapat anahtarı.

# Video indirme (2026-12-27)

**Amaç:** Açık olan YouTube videosunu kalitesini seçerek MP4 veya MP3 olarak indirmek.

**Kapsam:** `www.youtube.com/watch` sayfaları. **Kapsam dışı:** Shorts, m. ve music. adresleri, oynatma listesini topluca indirme, canlı yayın, oturum gerektiren videolar.

**Kısıtlar:** Çerez ve hesap kullanılmaz. Araya üçüncü bir site girmez. Araçlar kendiliğinden güncellenmez.

## Değerlendirilen yollar
1. **Yalnızca eklenti:** Kurulum istemez, ancak YouTube akışı parçalı verdiği için çok kırılgandır.
2. **İndirme siteleri:** Kolaydır, ancak izlenen videoyu yabancı siteye bildirir.
3. **yt-dlp + ffmpeg, yerel yardımcı ile (kullanıcının seçtiği):** Dayanıklıdır; bir kez kurulum ister.

## Parçalar
- `eklenti/indir.js`: Videonun altındaki düğme ve panel. Reklam anahtarından bağımsızdır.
- `eklenti/arkaplan.js`: Panel ile yardımcı arasında mesaj taşır. Her işlem için ayrı bir yardımcı süreci açılır.
- `yardimci/yardimci.js`: Mesajları denetler, yt-dlp'yi çalıştırır. Yalnızca video kimliği, tür ve kalite kabul eder; adresi kendisi kurar.
- `yardimci/bicim.js`: Kalite listesi ve biçim seçimi.
- `yardimci/chrome-kaydi.json`: Yardımcıya yalnızca bu eklentinin ulaşmasını sağlar.

# Kurulum ve yayın (2026-12-27)

**Amaç:** Teknik bilgisi olmayan birinin de kurabilmesi ve projenin GitHub'da yayımlanabilmesi.

## Değerlendirilen yollar
1. **Tek tıkla kurulum:** Chrome, yönetilmeyen bilgisayarlarda mağaza dışı eklentiyi otomatik kurdurmaz.
2. **Araçları içinde taşıyan setup:** İnternetsiz kurulur, ancak çok büyüktür ve araçların dağıtım yükümlülüğünü getirir.
3. **Araçları kurulumda indiren küçük setup (seçilen):** Sürümler ve SHA-256 özetleri sabittir; özet tutmazsa kurulum durur.

- Eklentiye `manifest.json` içindeki `key` ile sabit kimlik verildi; yardımcı hangi klasörde olursa olsun yalnızca bu kimliği kabul eder.
- Yasal metnin tek kaynağı `eklenti/kosullar.tr.txt` ve çevirisi `kosullar.en.txt` dosyalarıdır; setup, eklenti penceresi ve README onları kullanır. Metin değişirse `indir.js` içindeki `KOSUL_SURUMU` artırılır.
- Metinler `eklenti/_locales` içindedir ve Chrome'un diline göre seçilir; Türkçe dışındaki dillerde İngilizce görünür. Yardımcı metin değil kod gönderir, çeviriyi eklenti yapar.
- Thanks Claude :)
