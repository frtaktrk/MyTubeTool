// YouTube verisinden temizlenecek reklam alanları. YouTube değişirse önce burası güncellenir.
(() => {
  'use strict';
  const REKLAM_ALANLARI = ['adPlacements', 'adSlots', 'playerAds'];
  // YouTube'dan reklamsız yanıt isteyen değer (uBlock uAssets listesinden).
  // Yalnızca reklamı silmek yetmez: YouTube videoyu 20 saniyeye kadar bekletir.
  const REKLAMSIZ_ISTEK = 'eAFgAQ';
  // Fareyle üzerine gelince oynayan önizlemelerin istekleri bununla başlar.
  const ONIZLEME = 'YAHIAQ';
  const duzenlenenler = new Set(); // isteği düzenlenen videoların kimlikleri
  const nesneMi = (x) => x !== null && typeof x === 'object';

  function alanlariSil(yanit) {
    if (!nesneMi(yanit)) return 0;
    let silinen = 0;
    for (const alan of REKLAM_ALANLARI) {
      if (Object.hasOwn(yanit, alan) && delete yanit[alan]) silinen++;
    }
    // Reklamsız istek, videoyu sessiz başlatan bir bayrak da getirir.
    if (duzenlenenler.has(yanit.videoDetails?.videoId)) {
      delete yanit.playerConfig?.audioConfig?.muteOnStart;
    }
    return silinen;
  }

  function shortsReklamlariniSil(kap) {
    if (!nesneMi(kap) || !Array.isArray(kap.entries)) return 0;
    let silinen = 0;
    for (let i = kap.entries.length - 1; i >= 0; i--) {
      if (kap.entries[i]?.command?.reelWatchEndpoint?.adClientParams?.isAd) {
        kap.entries.splice(i, 1);
        silinen++;
      }
    }
    return silinen;
  }

  // Nesneyi yerinde temizler, silinen reklam öğesi sayısını döndürür.
  function temizle(veri) {
    if (!nesneMi(veri)) return 0;
    let silinen = 0;
    for (const parca of Array.isArray(veri) ? veri : [veri]) {
      if (!nesneMi(parca)) continue;
      silinen += alanlariSil(parca);
      silinen += alanlariSil(parca.playerResponse);
      silinen += alanlariSil(
        parca.endpoint?.watchEndpoint?.unserializedPrefetchData?.playerResponse);
      silinen += shortsReklamlariniSil(parca);
      silinen += shortsReklamlariniSil(parca.reelWatchSequenceResponse);
    }
    return silinen;
  }

  // Masaüstü sitenin izleme sayfası isteğini, gönderilmeden önce yerinde düzenler.
  // Shorts ve önizleme isteklerine dokunmaz.
  function istegiDuzenle(istek) {
    if (istek?.context?.client?.clientName !== 'WEB') return false;
    const video = istek.playerRequest ?? istek;
    if (!video.playbackContext) return false;
    const adres = video.playbackContext.contentPlaybackContext?.currentUrl
      ?? istek.context.client.mainAppWebInfo?.graftUrl;
    const izleme = /^(https:\/\/www\.youtube\.com)?\/watch\?/.test(adres);
    if (!izleme || video.params?.startsWith(ONIZLEME)) {
      duzenlenenler.delete(video.videoId);
      return false;
    }
    duzenlenenler.add(video.videoId);
    video.params = REKLAMSIZ_ISTEK;
    return true;
  }

  if (typeof module !== 'undefined') module.exports = { temizle, istegiDuzenle };
  else globalThis.__mytubetool = { temizle, istegiDuzenle }; // sayfa.js alır almaz siler
})();
