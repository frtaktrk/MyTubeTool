const SITELER = chrome.runtime.getManifest().host_permissions;
const BETIKLER = [
  {
    id: 'sayfa', matches: SITELER, js: ['kurallar.js', 'sayfa.js'],
    world: 'MAIN', runAt: 'document_start',
  },
  {
    id: 'yedek', matches: SITELER, js: ['yedek.js'], css: ['gizle.css'],
    runAt: 'document_start',
  },
];

async function uygula(acik) {
  await chrome.scripting.unregisterContentScripts();
  if (acik) await chrome.scripting.registerContentScripts(BETIKLER);
  await chrome.declarativeNetRequest.updateEnabledRulesets(
    acik ? { enableRulesetIds: ['ag'] } : { disableRulesetIds: ['ag'] });
  await chrome.action.setBadgeText({ text: acik ? '' : chrome.i18n.getMessage('kapaliRozeti') });
}

// İşlemler üst üste binmesin diye sıraya konur.
let sira = Promise.resolve();
const sirala = (is) => (sira = sira.catch(() => {}).then(is));

const esitle = () => sirala(async () => {
  const { acik = true } = await chrome.storage.local.get('acik');
  await uygula(acik);
});
chrome.runtime.onInstalled.addListener(esitle);
chrome.runtime.onStartup.addListener(esitle);

chrome.runtime.onMessage.addListener((mesaj, _gonderen, yanitla) => {
  if (typeof mesaj?.acik !== 'boolean') return;
  sirala(async () => {
    await uygula(mesaj.acik);
    await chrome.storage.local.set({ acik: mesaj.acik });
  }).then(() => yanitla({ tamam: true }), (h) => yanitla({ hata: String(h) }));
  return true;
});

// İndirme: panel ile bilgisayardaki yardımcı arasında mesaj taşır.
// Taraflardan biri kapanınca öteki de kapatılır; yardımcı bunu iptal sayar.
chrome.runtime.onConnect.addListener((panel) => {
  if (panel.name !== 'indir') return;
  const yardimci = chrome.runtime.connectNative('mytubetool.yardimci');
  let yanitGeldi = false;
  yardimci.onMessage.addListener((mesaj) => { yanitGeldi = true; panel.postMessage(mesaj); });
  yardimci.onDisconnect.addListener(() => {
    const neden = chrome.runtime.lastError?.message ?? '';
    if (!yanitGeldi) {
      panel.postMessage({
        tur: 'hata',
        kod: /not found|forbidden/i.test(neden) ? 'yardimciYok' : 'baslatilamadi',
        ayrinti: neden,
      });
    }
    panel.disconnect();
  });
  panel.onMessage.addListener((istek) => yardimci.postMessage(istek));
  panel.onDisconnect.addListener(() => yardimci.disconnect());
});
