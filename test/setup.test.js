import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// A file in the place of the data folder: nothing can be saved there, not even by root.
const dir = mkdtempSync(join(tmpdir(), 'ultra-'));
writeFileSync(join(dir, 'data'), 'x');
process.env.DATA_DIR = join(dir, 'data');
delete process.env.SECRET;

let answers = [];
const easynews = createServer((req, res) => {
  const status = answers.shift() ?? 200;
  res.writeHead(status).end(status === 200 ? '{"results":0,"data":[]}' : '');
});
await new Promise(r => easynews.listen(0, '127.0.0.1', r));
process.env.EASYNEWS_URL = `http://127.0.0.1:${easynews.address().port}`;

const { createApp } = await import('../src/server.js');
const { reason } = await import('../src/easynews.js');
const app = createApp();
await new Promise(r => app.listen(0, '127.0.0.1', r));
const save = async () => {
  const res = await fetch(`http://127.0.0.1:${app.address().port}/api/config`, { method: 'POST', body: JSON.stringify({ config: { username: 'a', password: 'b' } }) });
  return [res.status, await res.json()];
};
test.after(() => { app.close(); easynews.close(); rmSync(dir, { recursive: true }); });

test('a data folder without write access is not blamed on Easynews', async () => {
  assert.deepEqual(await save(), [500, { error: 'storage' }]);
});

test('the reason is named when Easynews fails', async () => {
  answers = [503, 503];
  assert.deepEqual(await save(), [502, { error: 'down', detail: 'HTTP 503' }]);
  assert.equal(reason(Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } })), 'ENOTFOUND');
  assert.equal(reason(new DOMException('x', 'TimeoutError')), 'timeout');
  assert.equal(reason(new Error('something with a password')), '');
});

test('one failed request does not stop the set-up, and SECRET solves the folder problem', async () => {
  process.env.SECRET = 'a long random text';
  answers = [503];
  const [status, body] = await save();
  assert.equal(status, 200);
  assert.ok(body.token);
});
