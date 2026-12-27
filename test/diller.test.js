const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const oku = (yol) => fs.readFileSync(path.join(__dirname, '..', yol), 'utf8');
const tr = JSON.parse(oku('eklenti/_locales/tr/messages.json'));
const en = JSON.parse(oku('eklenti/_locales/en/messages.json'));

test('iki dilde aynı metinler ve aynı yer tutucular vardır', () => {
  assert.deepEqual(Object.keys(tr), Object.keys(en));
  for (const ad of Object.keys(tr)) {
    assert.ok(tr[ad].message && en[ad].message, ad);
    assert.deepEqual(tr[ad].message.match(/\$\d/g), en[ad].message.match(/\$\d/g), ad);
  }
});

test('kodun kullandığı her metin tanımlıdır', () => {
  const kod = ['arkaplan.js', 'indir.js', 'pencere.js', 'pencere.html'].map((d) => oku(`eklenti/${d}`)).join('\n');
  const adlar = [...kod.matchAll(/(?:metin|getMessage)\('(\w+)'|data-metin="(\w+)"|'(acildi|kapatildi)'/g)].map((e) => e[1] ?? e[2] ?? e[3]);
  const yardimci = oku('yardimci/yardimci.js') + oku('eklenti/arkaplan.js');
  adlar.push(...['dogrulama', 'oturum', 'reddetti', 'baglanti', 'genel', 'canli', 'kaliteYok', 'dosyaYok', 'gecersiz', 'yardimciYok', 'baslatilamadi']
    .filter((k) => yardimci.includes(k)).map((k) => `hata_${k}`));
  adlar.push(...['hazirlik', 'video', 'ses', 'birlestirme', 'mp3'].map((a) => `asama_${a}`));
  assert.ok(adlar.length > 40);
  for (const ad of adlar) assert.ok(en[ad], ad);
});
