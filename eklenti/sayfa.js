// Sayfanın kendi ortamında, YouTube kodundan önce çalışır.
(() => {
  'use strict';
  const { temizle, istegiDuzenle } = globalThis.__mytubetool;
  delete globalThis.__mytubetool;

  // Temizlik hata verirse sayfa bozulmasın, veri olduğu gibi geçsin.
  const guvenliTemizle = (veri) => {
    try { temizle(veri); } catch { /* veri değiştirilemiyor */ }
    return veri;
  };

  const yamalilar = new WeakSet();

  function yamala(pencere) {
    if (yamalilar.has(pencere.JSON.parse)) return;
    const { JSON, Response, XMLHttpRequest, HTMLIFrameElement } = pencere;

    JSON.parse = new Proxy(JSON.parse, {
      apply: (hedef, bu, arg) => guvenliTemizle(Reflect.apply(hedef, bu, arg)),
    });
    yamalilar.add(JSON.parse);

    JSON.stringify = new Proxy(JSON.stringify, {
      apply(hedef, bu, arg) {
        try { istegiDuzenle(arg[0]); } catch { /* istek olduğu gibi gitsin */ }
        return Reflect.apply(hedef, bu, arg);
      },
    });

    Response.prototype.json = new Proxy(Response.prototype.json, {
      apply: (hedef, bu, arg) => Reflect.apply(hedef, bu, arg).then(guvenliTemizle),
    });

    okuyucuyuSar(XMLHttpRequest.prototype, 'response', function (deger) {
      return this.responseType === 'json' ? guvenliTemizle(deger) : deger;
    });

    // YouTube, yamasız işlevleri boş bir iframe'den alabilir; onu da yamala.
    okuyucuyuSar(HTMLIFrameElement.prototype, 'contentWindow', cerceveyiYamala);
    okuyucuyuSar(HTMLIFrameElement.prototype, 'contentDocument', (belge) => {
      cerceveyiYamala(belge?.defaultView);
      return belge;
    });
  }

  function okuyucuyuSar(prototip, ad, isle) {
    const tanim = Object.getOwnPropertyDescriptor(prototip, ad);
    tanim.get = new Proxy(tanim.get, {
      apply: (hedef, bu, arg) => isle.call(bu, Reflect.apply(hedef, bu, arg)),
    });
    Object.defineProperty(prototip, ad, tanim);
  }

  function cerceveyiYamala(pencere) {
    try { if (pencere) yamala(pencere); } catch { /* başka kökenli çerçeve */ }
    return pencere;
  }

  yamala(window);

  // İlk açılışta video bilgisi sayfanın içine gömülü gelir. İçinde reklam varsa
  // YouTube videoyu bekletir; bu yüzden aynı video yeniden istenir. Bunun iki istisnası var:
  // liste bağlantılarında liste kaybolabilir, ortadan başlayan videolar takılabilir.
  let ilkYanit;
  Object.defineProperty(window, 'ytInitialPlayerResponse', {
    configurable: true,
    enumerable: true,
    get: () => ilkYanit,
    set(yeni) {
      ilkYanit = yeni;
      let silinen = 0;
      try { silinen = temizle(yeni); } catch { /* olduğu gibi kullan */ }
      if (silinen > 0 && location.hostname === 'www.youtube.com'
        && location.pathname === '/watch' && !yeni.videoDetails?.isLive
        && !new URLSearchParams(location.search).has('list')
        && !yeni.playerConfig?.playbackStartConfig?.startSeconds) yenidenIste(yeni);
    },
  });

  function yenidenIste(yanit) {
    const videoId = yanit.videoDetails?.videoId;
    const bitis = Date.now() + 15000;
    const zamanlayici = setInterval(() => {
      const oynatici = document.getElementById('movie_player');
      const yuklenen = oynatici?.getPlayerResponse?.()?.videoDetails?.videoId;
      if (!yuklenen && Date.now() < bitis) return;
      clearInterval(zamanlayici);
      // Video zaten başladıysa veya kullanıcı başka videoya geçtiyse dokunma.
      if (yuklenen !== videoId || oynatici.getCurrentTime() > 0.5) return;
      oynatici.loadVideoById({ videoId });
    }, 50);
  }

  let ilkShorts;
  Object.defineProperty(window, 'ytInitialReelWatchSequenceResponse', {
    configurable: true,
    enumerable: true,
    get: () => ilkShorts,
    set: (yeni) => { ilkShorts = guvenliTemizle(yeni); },
  });
})();
