# MyTubeTool

**Türkçe** · [English](README.en.md)

YouTube reklamlarını engelleyen ve açık olan videoyu MP4 veya MP3 olarak indiren Chrome eklentisi. Windows 10 ve 11 (64 bit) içindir.

**Geliştirici: Fırat AKTÜRK**

- Yalnızca YouTube adreslerinde çalışır, veri toplamaz.
- İndirmeyi bilgisayardaki yt-dlp yapar. Doğrudan YouTube'a bağlanır, çerezlerini ve hesabını kullanmaz.
- Türkçe ve İngilizce destekler. Eklenti Chrome'un dilini kullanır; kurulumda dil seçilir.
- Kendiliğinden güncellenmez.

![Videonun altındaki İndir düğmesi](kurulum/rehber/tr/4-indir.png)

> [!WARNING]
> **Yasal uyarı ve sorumluluk reddi.** İndirme özelliği yalnızca telif hakkı kullanıcının kendisine ait olan videoları **test amacıyla** indirmek içindir. Başkasına ait bir eseri izinsiz çoğaltmak, dağıtmak veya kullanmak suçtur. Yazılımın amacı dışında veya hukuka aykırı kullanılmasından doğan bütün sorumluluk kullanana aittir; geliştirici sorumluluk kabul etmez. Metnin tamamı: [Yasal uyarı ve kullanım koşulları](eklenti/kosullar.tr.txt)

## Kurulum
1. **Releases** sayfasından `MyTubeTool-Setup-1.2.0.exe` dosyasını indirip çalıştır. Yönetici izni istemez. Kurulum sırasında yaklaşık 87 MB araç indirilir; kurulu hâli yaklaşık 350 MB yer kaplar.
2. Kurulum bitince açılan resimli rehberi izle: `chrome://extensions` › **Geliştirici modu** › **Paketlenmemiş öğe yükle** › gösterilen klasör.
3. Açık YouTube sekmelerini yenile.

Chrome, mağaza dışındaki eklentilerin otomatik kurulmasına izin vermediği için 2. adım elle yapılır.

setup.exe dijital olarak imzalı değildir; Windows "bilinmeyen yayımcı" uyarısı gösterebilir. Dosyayı yalnızca bu deponun Releases sayfasından indir ve orada yazan SHA-256 özetiyle karşılaştır:
```powershell
Get-FileHash .\MyTubeTool-Setup-1.2.0.exe
```

**Kaldırmak için** önce `chrome://extensions` sayfasında eklentiyi, sonra Windows'un Uygulamalar listesinde MyTubeTool'u kaldır.

## İndirme
Videonun altındaki **İndir** düğmesine bas, kaliteyi seç, **İndirmeyi başlat**'a bas. İlk kullanımda yasal uyarıyı onaylaman istenir. Dosya Windows'un İndirilenler klasörüne kaydedilir. İndirme sürerken sekmeyi kapatmak veya yenilemek indirmeyi iptal eder; aynı sekmede başka videoya geçmek etmez.

- Listede yalnızca videonun gerçekten sunduğu kaliteler görünür.
- 1080p ve altında, varsa, her oynatıcıda açılan H.264 seçilir. 1440p ve 4K genellikle AV1 olur; Windows'un oynatıcısı açmazsa VLC kullan.
- YouTube'un sesi genelde 130-160 kbps civarındadır. 320 kbps MP3 dosyayı büyütür, sesi iyileştirmez.
- Shorts, `m.` ve `music.` adresleri, canlı yayınlar ve oturum isteyen videolar desteklenmez.

## Bilinen sınırlar
- Doğrudan açılan oynatma listesi ve `t=60s` gibi bağlantılarda video 20 saniye veya biraz daha geç başlayabilir. Bu, YouTube'un reklam engelleyicilere uyguladığı bekletmedir.
- 60 saniyeden uzun oynatma ve uzağa sarma otomatik testte doğrulanamadı: test tarayıcısı eklenti kapalıyken de "Bir hata oluştu" verip 60. saniyede duruyor.
- Oturum açılmış hesap ve canlı yayınlar ayrıntılı denenmedi.
- `m.` ve `music.` adreslerinde yalnızca reklam silinir, istek düzenlenmez; orada da geç başlama beklenebilir. Bu adresler denenmedi.
- Kendiliğinden güncellenmez; YouTube değişince elle düzeltmek gerekir.

## Bozulursa
Önce eklenti düğmesinden kapatıp dene. Sorun eklentideyse:
- Reklam çıkıyorsa: `eklenti/kurallar.js` içindeki `REKLAM_ALANLARI`.
- Video geç başlıyor veya hata veriyorsa: aynı dosyadaki `REKLAMSIZ_ISTEK`.
- Sayfada reklam kutusu kalıyorsa: `eklenti/gizle.css`.
- İndirme "reddetti" diyorsa Başlat menüsünden **MyTubeTool › İndirme aracını güncelle**'yi çalıştır. Bu, yt-dlp'nin resmî son sürümünü indirir.
- "Yardımcı tanıtılmamış" diyorsa setup.exe'yi yeniden çalıştır, sonra Chrome'u kapatıp aç.

Güncel değerler için kaynak: uBlock uAssets `filters/quick-fixes.txt`. Değişiklikten sonra `chrome://extensions` içinde eklentiyi yenile.

## Geliştirenler için
| Yol | Görevi |
|---|---|
| `eklenti/` | Chrome eklentisi. Reklam kuralları `kurallar.js`, indirme paneli `indir.js` |
| `yardimci/` | yt-dlp'yi çalıştıran yerel yardımcı (Chrome native messaging) |
| `kurulum/` | setup.exe'nin kaynağı ve resimli rehber |
| `eklenti/_locales/` | Türkçe ve İngilizce metinler |
| `test/` | Birim testleri: `node --test test/*.test.js` |
| `TASARIM.md` | Değerlendirilen yollar ve kararlar |

setup.exe'yi üretmek için [Inno Setup](https://jrsoftware.org/isinfo.php) 7.1 veya üstüyle `kurulum/kurulum.iss` dosyasını derle; sonuç `kurulum/cikti/` içindedir. Yeni sürümde numarayı hem `eklenti/manifest.json` hem `kurulum/kurulum.iss` içinde değiştir.

## Hakkında
MyTubeTool, **Fırat AKTÜRK** tarafından geliştirildi. YouTube veya Google ile bağlantısı yoktur; YouTube, Google LLC'nin ticari markasıdır.

## Lisans
[GNU GPL-3.0](LICENSE). © 2026 Fırat AKTÜRK

## Kaynaklar
Kod bu proje için yazıldı. Alan adları ve istek değeri [uBlock uAssets](https://github.com/uBlockOrigin/uAssets) (GPL-3.0, 335b488), gizleme seçicileri ve iki ağ adresi [EasyList](https://easylist.to) listelerinden uyarlandı. Opera'nın kullandığı Anti-circumvention listesi de incelendi (2026-12-27): iki gizleme seçicisi alındı; masaüstü video reklamı kurallarının çoğu burada zaten silinen alanları hedefliyor. Yalnızca `m.` ve `music.` için olan `adBreakHeartbeatParams` ve `ssapConfig` kuralları, o adresler denenmediği için eklenmedi. Opera'nın kendi "Site Fixes" listesinin açık adresi bulunamadı.

İndirme araçları depoda bulunmaz; kurulum sırasında yayımcılarından indirilir ve SHA-256 özetleri doğrulanır: [yt-dlp](https://github.com/yt-dlp/yt-dlp) 2026.12.12, [ffmpeg](https://github.com/GyanD/codexffmpeg) 9.1 (gyan.dev derlemesi, GPL-3.0), [Node.js](https://nodejs.org) 26.15.1.
