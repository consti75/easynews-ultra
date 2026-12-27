import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

process.env.SECRET = 'test';
process.env.CHECK_ROUNDS = '0,10,20,30';
const MKV = Buffer.concat([Buffer.from('1a45dfa3', 'hex'), Buffer.alloc(4092)]);
const requests = new Map();
const dead = new Set(['en4k22', 'fr1', 'ja1']);
const GB = 1e9;
const file = (id, lang, height, gb) => ({ 0: id, 4: `${gb} GB`, 10: `Test.Show.S01E01.${height}p.${id}`, 11: '.mkv', type: 'VIDEO', rawSize: gb * GB, runtime: 2880, ts: 1.7e9, xres: Math.round(height * 16 / 9), yres: height, alangs: [lang], sig: 's' });
const files = [
  ...Array.from({ length: 25 }, (_, i) => file(`de${i}`, 'ger', 1080, 5 + i / 10)),
  file('en4k60', 'eng', 2160, 60), file('en4k22', 'eng', 2160, 22), file('en4k20', 'eng', 2160, 20), file('en4k8', 'eng', 2160, 8), file('enhd', 'eng', 1080, 22),
  file('fr1', 'fre', 2160, 20), file('fr2', 'fre', 1080, 9), file('ja1', 'jpn', 1080, 9),
];
const easynews = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (!url.pathname.startsWith('/dl/')) return res.end(JSON.stringify({ results: files.length, numPages: 1, dlFarm: 'auto', dlPort: 443, data: files }));
  const id = url.pathname.split('/')[4].replace('.mkv', '');
  requests.set(id, (requests.get(id) ?? 0) + 1);
  if (dead.has(id)) return res.writeHead(requests.get(id) > 1 ? 404 : 206).end(requests.get(id) > 1 ? '' : MKV); // the false first answer
  res.writeHead(302, { Location: `https://cdn.example/${id}` }).end();
});
await new Promise(r => easynews.listen(0, '127.0.0.1', r));
process.env.EASYNEWS_URL = `http://127.0.0.1:${easynews.address().port}`;

const real = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  const url = new URL(input);
  if (url.hostname === '127.0.0.1') return real(input, options);
  if (url.hostname === 'v3-cinemeta.strem.io') return Response.json({ meta: { name: 'Test Show', releaseInfo: '2020-', runtime: '48 min', videos: [{ id: 'tt1:1:1', season: 1, episode: 1 }] } });
  throw new Error('offline');
};
const { createApp } = await import('../src/server.js');
const app = createApp();
await new Promise(r => app.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${app.address().port}`;
test.after(() => { app.close(); easynews.close(); });

test('only the first language is checked in advance, the rest when it is played', async () => {
  const { token } = await (await real(`${base}/api/config`, { method: 'POST', body: JSON.stringify({ config: { username: 'a', password: 'b', languages: ['de', 'en'] } }) })).json();
  const { streams } = await (await real(`${base}/${token}/stream/series/tt1:1:1.json`)).json();
  assert.equal(streams.length, files.length, 'unchecked files stay in the list');
  await new Promise(r => setTimeout(r, 100));
  assert.equal(requests.size, 20);
  assert.ok([...requests.keys()].every(id => id.startsWith('de')));
  assert.ok([...requests.values()].reduce((a, b) => a + b) <= 60);

  const play = async id => {
    const res = await real(streams.find(s => s.url.includes(`/${id}.mkv/`)).url, { redirect: 'manual' });
    return [res.status, res.headers.get('location')];
  };
  assert.deepEqual(await play('en4k22'), [302, 'https://cdn.example/en4k20'], '22 GB in 4K is replaced by 20 GB in 4K');
  assert.deepEqual(await play('fr1'), [302, 'https://cdn.example/fr2'], 'no other 4K: next lower resolution, also for languages that were not chosen');
  assert.deepEqual(await play('enhd'), [302, 'https://cdn.example/enhd'], 'a working file is never replaced');
  assert.notEqual((await play('ja1'))[0], 302, 'never another language');
});
