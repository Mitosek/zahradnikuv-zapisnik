import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
test('seznam souborů pro použití bez internetu je úplný', () => {
  const koren = new URL('../', import.meta.url), seznam = [...readFileSync(new URL('sw.js', koren), 'utf8').matchAll(/^  '(.+)',$/gm)].map(m => m[1]);
  const maji = ['css', 'js', 'fonts', 'vendor', 'icons'].flatMap(d => readdirSync(new URL(d, koren)).filter(f => !/LICENSE$/.test(f)).map(f => `${d}/${f}`));
  assert.deepEqual([...seznam].sort(), ['./', 'manifest.webmanifest', ...maji].sort());
  for (const i of JSON.parse(readFileSync(new URL('manifest.webmanifest', koren), 'utf8')).icons) assert.ok(existsSync(new URL(i.src, koren)));
});
