// Chrome'un başlattığı yerel yardımcı. Eklentiden tek bir istek alır, yt-dlp ile yerine getirir.
// stdout yalnızca Chrome mesajları içindir; buraya console.log yazılmaz.
const { spawn, execFile, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { MP3_KALITELERI, mp4Listesi, mp3Kaynagi } = require('./bicim.js');

const ARACLAR = path.join(__dirname, 'araclar');
const ORTAK = [
  '--ignore-config', '--no-playlist', '--encoding', 'utf-8', '--no-warnings',
  '--js-runtimes', `node:${process.execPath}`, '--ffmpeg-location', ARACLAR,
];
const GECICI_ON_EK = 'mytubetool-';

let cocuk = null;
let gecici = null;
let bitti = false;

function gonder(mesaj, sonra) {
  const govde = Buffer.from(JSON.stringify(mesaj));
  const baslik = Buffer.alloc(4);
  baslik.writeUInt32LE(govde.length);
  process.stdout.write(Buffer.concat([baslik, govde]), sonra);
}

function temizle() {
  if (gecici) fs.rmSync(gecici, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}

function bitir(mesaj) {
  if (bitti) return;
  bitti = true;
  try { temizle(); } catch { /* sonraki çalıştırmada silinir */ }
  gonder(mesaj, () => process.exit(0));
}

// Panel kapanınca veya iptalde Chrome bağlantıyı keser: yt-dlp ve ffmpeg birlikte durdurulur.
function vazgec() {
  if (bitti) return;
  bitti = true;
  const kapat = () => {
    try { temizle(); } catch { /* sonraki çalıştırmada silinir */ }
    process.exit(0);
  };
  if (!cocuk) return kapat();
  execFile('taskkill', ['/PID', String(cocuk.pid), '/T', '/F'], { windowsHide: true }, kapat);
}

// Yardımcı aniden kapatıldıysa geride kalan geçici klasörler bir gün sonra silinir.
function eskileriSil() {
  for (const ad of fs.readdirSync(os.tmpdir())) {
    if (!ad.startsWith(GECICI_ON_EK)) continue;
    const yol = path.join(os.tmpdir(), ad);
    try {
      if (Date.now() - fs.statSync(yol).mtimeMs > 864e5) fs.rmSync(yol, { recursive: true, force: true });
    } catch { /* kullanımda olabilir */ }
  }
}

function calistir(secenekler, satirGeldi) {
  return new Promise((tamam, hata) => {
    cocuk = spawn(path.join(ARACLAR, 'yt-dlp.exe'), [...ORTAK, ...secenekler], { windowsHide: true });
    let cikti = '', hatalar = '', kalan = '';
    cocuk.stdout.setEncoding('utf8').on('data', (parca) => {
      if (!satirGeldi) { cikti += parca; return; }
      const satirlar = (kalan + parca).split(/\r?\n/);
      kalan = satirlar.pop();
      satirlar.forEach(satirGeldi);
    });
    cocuk.stderr.setEncoding('utf8').on('data', (parca) => { hatalar += parca; });
    cocuk.on('error', hata);
    cocuk.on('close', (kod) => {
      cocuk = null;
      if (kod === 0) tamam(cikti);
      else hata(new Error(/ERROR: (.*)/.exec(hatalar)?.[1] ?? `yt-dlp exit code ${kod}`));
    });
  });
}

// Panele metin değil kod gönderilir; çeviri eklentidedir (_locales, "hata_" ile başlayanlar).
const hataYap = (kod) => Object.assign(new Error(kod), { kod });

function hataMesaji({ kod, message }) {
  const bulunan = kod in { canli: 1, kaliteYok: 1, dosyaYok: 1 } ? kod
    : /not a bot/i.test(message) ? 'dogrulama'
    : /Sign in|members|private video|age.restricted/i.test(message) ? 'oturum'
    : /HTTP Error 403|nsig|challenge|Requested format/i.test(message) ? 'reddetti'
    : /getaddrinfo|timed out|Unable to download/i.test(message) ? 'baglanti'
    : 'genel';
  return { tur: 'hata', kod: bulunan, ayrinti: message.slice(0, 200) };
}

function indirilenler() {
  try {
    const cikti = execFileSync('reg', ['query',
      'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders',
      '/v', '{374DE290-123F-4565-9164-39C4925E467B}'], { encoding: 'utf8', windowsHide: true });
    const yol = /REG_(?:EXPAND_)?SZ\s+(.+?)\s*$/m.exec(cikti)[1]
      .replace(/%([^%]+)%/g, (_, ad) => process.env[ad] ?? '');
    if (fs.existsSync(yol)) return yol;
  } catch { /* varsayılan klasöre düşülür */ }
  return path.join(os.homedir(), 'Downloads');
}

async function bilgiAl(id) {
  const bilgi = JSON.parse(await calistir(['-J', '--', `https://www.youtube.com/watch?v=${id}`]));
  if (['is_live', 'is_upcoming', 'post_live'].includes(bilgi.live_status)) {
    throw hataYap('canli');
  }
  return bilgi;
}

async function listele({ id }) {
  const bilgi = await bilgiAl(id);
  return {
    tur: 'liste',
    baslik: bilgi.title,
    mp4: mp4Listesi(bilgi).map(({ kalite, etiket, boyut }) => ({ kalite, etiket, boyut })),
    mp3: mp3Kaynagi(bilgi) ? MP3_KALITELERI : [],
  };
}

async function indir({ id, bicim, kalite }) {
  gonder({ tur: 'ilerleme', asama: 'hazirlik' });
  const bilgi = await bilgiAl(id);
  const mp4 = bicim === 'mp4' && mp4Listesi(bilgi).find((k) => k.kalite === kalite);
  const secim = bicim === 'mp4' ? mp4?.bicim : mp3Kaynagi(bilgi);
  if (!secim) throw hataYap('kaliteYok');

  gecici = fs.mkdtempSync(path.join(os.tmpdir(), GECICI_ON_EK));
  const bilgiDosyasi = path.join(gecici, 'bilgi.json');
  fs.writeFileSync(bilgiDosyasi, JSON.stringify(bilgi));

  const etiket = bicim === 'mp4' ? mp4.etiket : `${kalite}kbps`;
  let dosya = null;
  let sonGonderim = '';
  await calistir([
    '--load-info-json', bilgiDosyasi, '-f', secim,
    ...(bicim === 'mp4'
      ? ['--merge-output-format', 'mp4']
      : ['-x', '--audio-format', 'mp3', '--audio-quality', `${kalite}K`]),
    '--embed-metadata', '--windows-filenames', '--no-mtime', '--force-overwrites',
    '-P', indirilenler(), '-P', `temp:${gecici}`,
    '-o', `%(title).120B [%(id)s] ${etiket}.%(ext)s`,
    '--newline', '--progress',
    '--progress-template', 'download:ILERLEME|%(info.vcodec)s|%(progress._percent)s',
    '--print', 'after_move:DOSYA|%(filepath)s',
  ], (satir) => {
    const [tur, a, b] = satir.split('|');
    if (tur === 'DOSYA') dosya = satir.slice('DOSYA|'.length);
    if (tur !== 'ILERLEME') return;
    const yuzde = Math.floor(Number(b)) || 0;
    // Ses en son iner; tamamlanınca ffmpeg işlemi başlar.
    const mesaj = a === 'none' && yuzde >= 100
      ? { tur: 'ilerleme', asama: bicim === 'mp4' ? 'birlestirme' : 'mp3' }
      : { tur: 'ilerleme', asama: a === 'none' ? 'ses' : 'video', yuzde };
    const metin = JSON.stringify(mesaj);
    if (metin !== sonGonderim) { sonGonderim = metin; gonder(mesaj); }
  });
  if (!dosya || !fs.existsSync(dosya)) throw hataYap('dosyaYok');
  return { tur: 'bitti', dosya: path.basename(dosya) };
}

function gecerli(istek) {
  if (!/^[\w-]{11}$/.test(istek?.id)) return false;
  if (istek.is === 'liste') return true;
  if (istek.is !== 'indir') return false;
  return istek.bicim === 'mp4' ? Number.isInteger(istek.kalite)
    : istek.bicim === 'mp3' && MP3_KALITELERI.includes(istek.kalite);
}

let gelen = Buffer.alloc(0);
let alindi = false;
process.stdin.on('data', (parca) => {
  if (alindi) return;
  gelen = Buffer.concat([gelen, parca]);
  if (gelen.length < 4 || gelen.length < 4 + gelen.readUInt32LE(0)) return;
  alindi = true;
  let istek = null;
  try { istek = JSON.parse(gelen.subarray(4, 4 + gelen.readUInt32LE(0)).toString('utf8')); } catch { /* geçersiz sayılır */ }
  if (!gecerli(istek)) { bitir({ tur: 'hata', kod: 'gecersiz' }); return; }
  (istek.is === 'liste' ? listele(istek) : indir(istek))
    .then(bitir, (h) => bitir(hataMesaji(h)));
});
process.stdin.on('end', vazgec);
process.stdout.on('error', vazgec);
eskileriSil();
