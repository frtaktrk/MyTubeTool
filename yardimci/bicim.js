// yt-dlp'nin biçim listesinden sade bir kalite listesi çıkarır ve indirilecek biçimi seçer.
const MP3_KALITELERI = [128, 192, 320];

const var_ = (kodek) => Boolean(kodek) && kodek !== 'none';

// Dikey ve geniş videolarda yükseklik yanıltır; YouTube'un kendi etiketi esas alınır.
const kaliteOku = (b) =>
  Number(/^(\d+)p/.exec(b.format_note ?? '')?.[1]) || Math.min(b.width, b.height);

function videoPuani(b) {
  const kodek = b.vcodec.startsWith('avc1') ? 2 : b.vcodec.startsWith('av01') ? 1 : 0;
  // Önem sırası: SDR, ayrı ses (daha iyi ses seçilebilir), yaygın kodek, kare hızı, bit hızı.
  return [b.dynamic_range === 'SDR' ? 1 : 0, var_(b.acodec) ? 0 : 1, kodek, b.fps ?? 0, b.tbr ?? 0];
}

function sesPuani(b) {
  // Çok dilli videolarda özgün dil en yüksek tercihi alır.
  return [b.language_preference ?? -1, /drc/i.test(b.format_id) ? 0 : 1, b.abr ?? 0];
}

function enIyi(liste, puan) {
  return liste.reduce((a, b) => {
    if (!a) return b;
    const pa = puan(a), pb = puan(b);
    const i = pa.findIndex((x, n) => x !== pb[n]);
    return i >= 0 && pb[i] > pa[i] ? b : a;
  }, null);
}

const dogrudan = (bilgi) => (bilgi.formats ?? []).filter((b) => b.protocol === 'https');

// Beş ve üzeri kanallı sesler her oynatıcıda çalışmadığı için yalnızca stereo/mono alınır.
const sesler = (bilgi) => dogrudan(bilgi).filter((b) =>
  !var_(b.vcodec) && var_(b.acodec) && (b.audio_channels ?? 2) <= 2);

const mp4Sesi = (bilgi) =>
  enIyi(sesler(bilgi).filter((b) => b.acodec.startsWith('mp4a')), sesPuani);

const boyut = (b) => b?.filesize ?? b?.filesize_approx ?? 0;

function mp4Listesi(bilgi) {
  const ses = mp4Sesi(bilgi);
  const gruplar = new Map();
  for (const b of dogrudan(bilgi)) {
    if (!var_(b.vcodec) || !b.height) continue;
    if (!var_(b.acodec) && !ses) continue;
    const kalite = kaliteOku(b);
    gruplar.set(kalite, [...(gruplar.get(kalite) ?? []), b]);
  }
  return [...gruplar].sort((a, b) => b[0] - a[0]).map(([kalite, adaylar]) => {
    const video = enIyi(adaylar, videoPuani);
    const ayri = !var_(video.acodec);
    return {
      kalite,
      etiket: `${kalite}p${video.fps > 30 ? Math.round(video.fps) : ''}`,
      boyut: boyut(video) + (ayri ? boyut(ses) : 0),
      bicim: ayri ? `${video.format_id}+${ses.format_id}` : video.format_id,
    };
  });
}

function mp3Kaynagi(bilgi) {
  const ses = enIyi(sesler(bilgi), sesPuani);
  // Ayrı ses yoksa görüntülü dosyanın sesi ayıklanır.
  return ses?.format_id
    ?? enIyi(dogrudan(bilgi).filter((b) => var_(b.vcodec) && var_(b.acodec)), videoPuani)?.format_id
    ?? null;
}

module.exports = { MP3_KALITELERI, mp4Listesi, mp3Kaynagi };
