// Yedek: reklam yine de başlarsa sessize alıp hızlandırır.
// Reklam videonun içine gömülü olabileceği için asla ileri sarmaz.
(() => {
  'use strict';
  const GEC = '.ytp-skip-ad-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button';
  let onceki = null; // { video, sessiz, hiz }

  function kontrol() {
    const oynatici = document.querySelector('#movie_player.ad-showing');
    const video = oynatici?.querySelector('video');
    if (video) {
      if (onceki && onceki.video !== video) geriYukle();
      onceki ??= { video, sessiz: video.muted, hiz: video.playbackRate };
      video.muted = true;
      video.playbackRate = 16;
      oynatici.querySelector(GEC)?.click();
    } else if (onceki) {
      geriYukle();
    }
  }

  function geriYukle() {
    onceki.video.muted = onceki.sessiz;
    onceki.video.playbackRate = onceki.hiz;
    onceki = null;
  }

  setInterval(kontrol, 200);
})();
