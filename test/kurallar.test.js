const test = require('node:test');
const assert = require('node:assert');
const { temizle, istegiDuzenle } = require('../eklenti/kurallar.js');
const reklamli = () => ({ adPlacements: [1], adSlots: [2], playerAds: [3], videoDetails: { videoId: 'x' } });
const temiz = { videoDetails: { videoId: 'x' } };

test('kökteki reklam alanlarını siler, videoya dokunmaz', () => {
  const v = reklamli(); assert.equal(temizle(v), 3); assert.deepEqual(v, temiz);
});
test('playerResponse, dizi ve ön yükleme içini temizler', () => {
  const v = [{ playerResponse: reklamli() }, { endpoint: { watchEndpoint: { unserializedPrefetchData: { playerResponse: reklamli() } } } }];
  assert.equal(temizle(v), 6);
  assert.deepEqual(v[0].playerResponse, temiz);
});
test('yalnızca reklam olan Shorts girdilerini siler', () => {
  const r = { command: { reelWatchEndpoint: { adClientParams: { isAd: true } } } };
  const n = { command: { reelWatchEndpoint: { videoId: 'a' } } };
  const v = { entries: [r, n, r] }; temizle(v); assert.deepEqual(v.entries, [n]);
  const w = { reelWatchSequenceResponse: { entries: [n, r] } }; temizle(w);
  assert.deepEqual(w.reelWatchSequenceResponse.entries, [n]);
});
test('ilgisiz değerlerde hata vermez', () => {
  for (const v of [null, 1, 'a', [], [null, 2], {}, { entries: [null] }, { playerResponse: 'metin' }]) assert.equal(temizle(v), 0);
});
const istek = (videoId, currentUrl, ek = {}, clientName = 'WEB') => ({
  context: { client: { clientName } }, videoId,
  playbackContext: { contentPlaybackContext: { currentUrl } }, ...ek,
});
const sessiz = (videoId) => ({ videoDetails: { videoId }, playerConfig: { audioConfig: { muteOnStart: true, loudnessDb: 1 } } });

test('izleme isteğini düzenler', () => {
  const a = istek('a', '/watch?v=a', { params: 'ygUJ' });
  assert.equal(istegiDuzenle(a), true); assert.equal(a.params, 'eAFgAQ');
  const y = istek('y', undefined);
  y.context.client.mainAppWebInfo = { graftUrl: 'https://www.youtube.com/watch?v=y' };
  assert.equal(istegiDuzenle(y), true);
  const { context, ...video } = istek('b', '/watch?v=b');
  const b = { context, playerRequest: video };
  assert.equal(istegiDuzenle(b), true); assert.equal(b.playerRequest.params, 'eAFgAQ'); assert.equal(b.params, undefined);
});
test('önizleme, Shorts, mobil ve arama isteklerine dokunmaz', () => {
  for (const v of [istek('c', '/watch?v=c', { params: 'YAHIAQGi' }), istek('c', '/shorts/c', { params: '8AEB' }),
    istek('c', undefined), istek('c', '/watch?v=c', { params: 'x' }, 'MWEB'), { context: { client: { clientName: 'WEB' } }, params: 'filtre' }]) {
    const once = structuredClone(v); assert.equal(istegiDuzenle(v), false); assert.deepEqual(v, once);
  }
  for (const v of [null, undefined, 1, 'a', [], {}]) assert.equal(istegiDuzenle(v), false);
});
test('sessiz başlatmayı yalnızca düzenlenen videoda kaldırır', () => {
  istegiDuzenle(istek('d', '/watch?v=d'));
  const d = [{ playerResponse: sessiz('d') }]; temizle(d);
  assert.deepEqual(d[0].playerResponse.playerConfig.audioConfig, { loudnessDb: 1 });
  const baska = sessiz('e'); temizle(baska); assert.equal(baska.playerConfig.audioConfig.muteOnStart, true);
  istegiDuzenle(istek('d', '/watch?v=d', { params: 'YAHIAQGi' }));
  const onizleme = sessiz('d'); temizle(onizleme); assert.equal(onizleme.playerConfig.audioConfig.muteOnStart, true);
});
