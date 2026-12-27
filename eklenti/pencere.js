const metin = chrome.i18n.getMessage;
document.documentElement.lang = metin('dil');
for (const oge of document.querySelectorAll('[data-metin]')) oge.textContent = metin(oge.dataset.metin);
document.getElementById('kosullar').href = `kosullar.${metin('dil')}.txt`;

const anahtar = document.getElementById('anahtar');
const durum = document.getElementById('durum');
document.getElementById('surum').textContent = chrome.runtime.getManifest().version;

chrome.storage.local.get('acik').then(({ acik = true }) => {
  anahtar.checked = acik;
  anahtar.disabled = false;
});

anahtar.addEventListener('change', async () => {
  anahtar.disabled = true;
  const yanit = await chrome.runtime.sendMessage({ acik: anahtar.checked });
  anahtar.disabled = false;
  if (!yanit?.tamam) {
    anahtar.checked = !anahtar.checked;
    durum.textContent = metin('ayarHatasi', yanit?.hata ?? metin('yanitYok'));
    return;
  }
  // Adres yalnızca YouTube sekmelerinde görünür; diğer sekmelere dokunulmaz.
  const [sekme] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (/^https:\/\/(www|m|music)\.youtube\.com\//.test(sekme?.url)) chrome.tabs.reload(sekme.id);
  durum.textContent = metin(anahtar.checked ? 'acildi' : 'kapatildi');
});
