const test = require('node:test');
const assert = require('node:assert/strict');
const { mp4Listesi, mp3Kaynagi } = require('../yardimci/bicim.js');

const video = (format_id, format_note, vcodec, ek = {}) => ({
  format_id, format_note, vcodec, acodec: 'none', protocol: 'https', width: 1920, height: 1080,
  fps: 30, dynamic_range: 'SDR', filesize: 100, tbr: 1, ...ek,
});
const ses = (format_id, acodec, abr, ek = {}) => ({
  format_id, acodec, abr, vcodec: 'none', protocol: 'https', audio_channels: 2,
  language_preference: -1, filesize: 10, ...ek,
});
const SES = ses('140', 'mp4a.40.2', 129);

test('aynı kalitede H.264 seçilir, boyuta ses eklenir', () => {
  const [k] = mp4Listesi({ formats: [video('303', '1080p', 'vp9'), video('399', '1080p', 'av01.0'), video('137', '1080p', 'avc1.6'), SES] });
  assert.deepEqual(k, { kalite: 1080, etiket: '1080p', boyut: 110, bicim: '137+140' });
});

test('4K için AV1, VP9’a yeğlenir; HDR seçilmez', () => {
  const [k] = mp4Listesi({ formats: [video('701', '2160p60 HDR', 'av01.0', { fps: 60, dynamic_range: 'HDR10' }), video('315', '2160p60', 'vp9', { fps: 60 }), video('401', '2160p60', 'av01.0', { fps: 60 }), SES] });
  assert.equal(k.bicim, '401+140');
  assert.equal(k.etiket, '2160p60');
});

test('dikey videoda etiket esas alınır', () => {
  const [k] = mp4Listesi({ formats: [video('137', '1080p', 'avc1', { width: 1080, height: 1920 }), SES] });
  assert.equal(k.kalite, 1080);
});

test('çok kanallı ve DRC sesler seçilmez', () => {
  const formats = [video('137', '1080p', 'avc1'), SES, ses('140-drc', 'mp4a.40.2', 130), ses('258', 'mp4a.40.2', 387, { audio_channels: 6 }), ses('328', 'ec-3', 384, { audio_channels: 6 })];
  assert.equal(mp4Listesi({ formats })[0].bicim, '137+140');
  assert.equal(mp3Kaynagi({ formats }), '140');
});

test('çok dilli videoda özgün ses seçilir', () => {
  const formats = [video('137', '1080p', 'avc1'), ses('140-0', 'mp4a.40.2', 135), ses('140-1', 'mp4a.40.2', 129, { language_preference: 10 })];
  assert.equal(mp4Listesi({ formats })[0].bicim, '137+140-1');
  assert.equal(mp3Kaynagi({ formats }), '140-1');
});

test('yalnızca birleşik biçim varsa o kullanılır', () => {
  const formats = [video('18', '360p', 'avc1', { acodec: 'mp4a.40.2' })];
  assert.equal(mp4Listesi({ formats })[0].bicim, '18');
  assert.equal(mp3Kaynagi({ formats }), '18');
});

test('uygun biçim yoksa liste boştur', () => {
  assert.deepEqual(mp4Listesi({ formats: [video('137', '1080p', 'avc1', { protocol: 'm3u8_native' })] }), []);
  assert.equal(mp3Kaynagi({}), null);
});
