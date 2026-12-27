// Videonun altındaki "İndir" düğmesi ve paneli. İşi bilgisayardaki yardımcı yapar.
(() => {
  // Koşullar değişirse bu değer artırılır; kullanıcıdan yeniden onay istenir.
  const KOSUL_SURUMU = 1;

  const metin = chrome.i18n.getMessage;
  // Eklenti yenilenince chrome.i18n kullanılamaz; o anda gereken metinler önceden alınır.
  const YENILENDI = metin('eklentiYenilendi');
  const KOPTU = metin('baglantiKoptu');
  const IPTAL_EDILDI = metin('iptalEdildi');

  const videoKimligi = () =>
    location.pathname === '/watch' ? new URLSearchParams(location.search).get('v') : null;

  const olustur = (etiket, ozellikler = {}, ...cocuklar) => {
    const oge = Object.assign(document.createElement(etiket), ozellikler);
    oge.append(...cocuklar);
    return oge;
  };

  const stil = olustur('style', { textContent: `
    :host { display: block; margin: 12px 0; font: 14px Roboto, Arial, sans-serif; color: #0f0f0f; }
    :host([koyu]) { color: #f1f1f1; }
    button, select { font: inherit; color: inherit; border: 0; border-radius: 18px; height: 36px; padding: 0 16px; background: rgba(128,128,128,.2); }
    button { font-weight: 500; cursor: pointer; }
    button:hover { background: rgba(128,128,128,.35); }
    :focus-visible { outline: 2px solid #3ea6ff; outline-offset: 2px; }
    option, optgroup { color: #0f0f0f; background: #fff; }
    #panel { margin-top: 8px; padding: 12px; border-radius: 12px; background: rgba(128,128,128,.12); }
    #secim { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
    progress { display: block; width: 100%; margin-bottom: 8px; }
    #durum { margin: 0; overflow-wrap: anywhere; }
    #iptal { margin-top: 8px; }
    #onay p, #onay label { display: block; margin: 0 0 10px; line-height: 1.45; max-width: 70ch; }
    #not { margin: 8px 0 0; font-size: 12px; opacity: .75; }
    button:disabled { opacity: .5; cursor: default; }
    [hidden] { display: none !important; }
  ` });
  const ac = olustur('button', { id: 'ac', textContent: metin('indir') });
  const kaliteler = olustur('select', { id: 'kalite', ariaLabel: metin('bicimKalite') });
  const baslat = olustur('button', { id: 'baslat', textContent: metin('indirmeyiBaslat') });
  const secim = olustur('div', { id: 'secim', hidden: true }, kaliteler, baslat);
  const cubuk = olustur('progress', { max: 100, hidden: true, ariaLabel: metin('indirmeIlerlemesi') });
  const durum = olustur('p', { id: 'durum', role: 'status' });
  const iptal = olustur('button', { id: 'iptal', textContent: metin('iptal'), hidden: true });
  const not = olustur('p', { id: 'not', textContent: metin('kisaUyari') });

  // İlk kullanımda bir kez gösterilen yasal uyarı. Metnin tamamı kosullar.*.txt dosyalarındadır.
  const beyan = olustur('input', { type: 'checkbox', id: 'beyan' });
  const kabul = olustur('button', { id: 'kabul', textContent: metin('kabulEt'), disabled: true });
  const onay = olustur('div', { id: 'onay', hidden: true },
    olustur('p', {}, olustur('strong', { textContent: metin('onayBaslik') })),
    olustur('p', { textContent: metin('onayMetni') }),
    olustur('p', { textContent: metin('onayTamMetin') }),
    olustur('label', {}, beyan, ` ${metin('onayBeyan')}`),
    kabul);
  const islem = olustur('div', { id: 'islem', hidden: true }, secim, cubuk, durum, iptal, not);
  const panel = olustur('div', { id: 'panel', hidden: true }, onay, islem);
  const kutu = olustur('div', { id: 'mytubetool' });
  kutu.attachShadow({ mode: 'open' }).append(stil, ac, panel);
  ac.setAttribute('aria-expanded', 'false');

  let baglanti = null;
  let indiriyor = false;
  let listelenen = null; // panelde kaliteleri duran videonun kimliği
  let baslik = '';

  const boyutYaz = (bayt) => {
    if (!bayt) return '';
    const mb = bayt / 1e6;
    return mb >= 1000 ? ` (${(mb / 1000).toLocaleString(metin('dil'), { maximumFractionDigits: 1 })} GB)` : ` (${Math.max(1, Math.round(mb))} MB)`;
  };

  function kapat() {
    baglanti?.disconnect();
    baglanti = null;
    indiriyor = false;
    cubuk.hidden = iptal.hidden = true;
  }

  // Kaliteler hâlâ açık olan videoya aitse yeniden seçilebilir.
  const secimiGoster = () => { secim.hidden = !listelenen || listelenen !== videoKimligi(); };

  function iste(istek, mesajGeldi) {
    kapat();
    let yeni;
    try {
      yeni = chrome.runtime.connect({ name: 'indir' });
    } catch {
      durum.textContent = YENILENDI;
      return false;
    }
    baglanti = yeni;
    yeni.onMessage.addListener((mesaj) => {
      if (baglanti !== yeni) return;
      if (mesaj.tur !== 'ilerleme') kapat();
      if (mesaj.tur === 'hata') { durum.textContent = metin(`hata_${mesaj.kod}`, mesaj.ayrinti ?? ''); secimiGoster(); }
      else mesajGeldi(mesaj);
    });
    yeni.onDisconnect.addListener(() => {
      if (baglanti !== yeni) return;
      kapat();
      durum.textContent = KOPTU;
      secimiGoster();
    });
    yeni.postMessage(istek);
    return true;
  }

  function listele(id) {
    listelenen = null;
    secim.hidden = true;
    durum.textContent = metin('kalitelerAliniyor');
    iste({ is: 'liste', id }, (liste) => {
      const grup = (ad, ogeler) => ogeler.length
        ? [olustur('optgroup', { label: ad }, ...ogeler)] : [];
      kaliteler.replaceChildren(
        ...grup(metin('grupVideo'), liste.mp4.map((k) =>
          olustur('option', { value: `mp4-${k.kalite}`, textContent: `MP4 ${k.etiket}${boyutYaz(k.boyut)}` }))),
        ...grup(metin('grupSes'), liste.mp3.map((k) =>
          olustur('option', { value: `mp3-${k}`, textContent: `MP3 ${k} kbps` }))),
      );
      if (!kaliteler.length) { durum.textContent = metin('bicimYok'); return; }
      // Çok büyük dosya yanlışlıkla inmesin diye başlangıç seçimi en fazla 1080p'dir.
      const uygun = liste.mp4.find((k) => k.kalite <= 1080);
      if (uygun) kaliteler.value = `mp4-${uygun.kalite}`;
      baslik = liste.baslik;
      listelenen = id;
      durum.textContent = baslik;
      secim.hidden = false;
    });
  }

  function indir() {
    const [bicim, kalite] = kaliteler.value.split('-');
    const id = listelenen;
    const tamam = iste({ is: 'indir', id, bicim, kalite: Number(kalite) }, (mesaj) => {
      if (mesaj.tur === 'bitti') {
        durum.textContent = metin('kaydedildi', mesaj.dosya);
        secimiGoster();
        return;
      }
      if (mesaj.yuzde === undefined) cubuk.removeAttribute('value');
      else cubuk.value = mesaj.yuzde;
      durum.textContent = `${metin(`asama_${mesaj.asama}`)}${
        mesaj.yuzde === undefined ? '' : ` ${metin('yuzde', String(mesaj.yuzde))}`} · ${baslik}`;
    });
    if (!tamam) return;
    indiriyor = true;
    secim.hidden = true;
    cubuk.hidden = iptal.hidden = false;
    cubuk.removeAttribute('value');
    durum.textContent = `${metin('asama_hazirlik')} · ${baslik}`;
  }

  async function panelAc() {
    let kabulEdilen;
    try {
      ({ kosullarKabul: kabulEdilen } = await chrome.storage.local.get('kosullarKabul'));
    } catch {
      islem.hidden = false;
      durum.textContent = YENILENDI;
      return;
    }
    const tamam = kabulEdilen === KOSUL_SURUMU;
    onay.hidden = tamam;
    islem.hidden = !tamam;
    const id = videoKimligi();
    if (tamam && !panel.hidden && !indiriyor && id && listelenen !== id) listele(id);
  }

  ac.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    ac.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) panelAc();
  });
  beyan.addEventListener('change', () => { kabul.disabled = !beyan.checked; });
  kabul.addEventListener('click', async () => {
    await chrome.storage.local.set({ kosullarKabul: KOSUL_SURUMU });
    panelAc();
  });
  baslat.addEventListener('click', indir);
  iptal.addEventListener('click', () => {
    kapat();
    durum.textContent = IPTAL_EDILDI;
    secimiGoster();
  });

  // YouTube sayfayı yenilemeden video değiştirir ve bölümleri sonradan çizer; yer ve video düzenli denetlenir.
  let sonVideo = null;
  setInterval(() => {
    const id = videoKimligi();
    if (!id) return;
    kutu.toggleAttribute('koyu', document.documentElement.hasAttribute('dark'));
    const yer = document.querySelector('ytd-watch-metadata #above-the-fold #top-row');
    if (yer && yer.nextElementSibling !== kutu) yer.after(kutu);
    if (id === sonVideo) return;
    sonVideo = id;
    // Süren indirme video değişse de devam eder ve görünür kalır.
    if (indiriyor) return;
    kapat();
    listelenen = null;
    secim.hidden = panel.hidden = true;
    ac.setAttribute('aria-expanded', 'false');
  }, 500);
})();
