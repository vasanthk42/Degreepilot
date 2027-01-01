// Optional end-to-end check against real Next.js route handlers.
// Starts a loopback-only dev server with an isolated disposable database.
import { test } from 'node:test';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { runContract } from './backend-contract.mjs';

async function freePort() {
  const server = createServer();
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('Real Next.js HTTP route contract', { timeout: 180000 }, async t => {
  const dir = mkdtempSync(join(tmpdir(), 'degreepilot-http-'));
  const port = await freePort();
  const base = 'http://127.0.0.1:' + port;
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--hostname', '127.0.0.1', '--port', String(port)], {
    env: { ...process.env, DEGREEPILOT_DB_PATH: join(dir, 'test.sqlite'), NEXT_TELEMETRY_DISABLED: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  let stopped = false;
  child.once('close', () => { stopped = true; });
  child.once('error', e => { output += e.message; stopped = true; });
  for (const stream of [child.stdout, child.stderr]) stream.on('data', chunk => { output = (output + chunk.toString()).slice(-12000); });
  t.after(async () => {
    if (!stopped) child.kill('SIGTERM');
    for (let i = 0; i < 30 && !stopped; i++) await delay(100);
    if (!stopped) child.kill('SIGKILL');
    rmSync(dir, { recursive: true, force: true });
  });
  let ready = false;
  try {
    for (let i = 0; i < 60 && !stopped; i++) {
      try {
        const response = await fetch(base + '/api/courses', { signal: AbortSignal.timeout(2000) });
        if (response.status === 401) { ready = true; break; }
      } catch {}
      await delay(500);
    }
    if (!ready) throw new Error('Next.js API did not start. Stop any running Next dev server and try again.');
    await runContract(t, (method, path, token, data) => fetch(base + path, {
      method, headers: { ...(token ? { authorization: 'Bearer ' + token } : {}), ...(data ? { 'content-type': 'application/json' } : {}) },
      ...(data ? { body: JSON.stringify(data) } : {}),
      signal: AbortSignal.timeout(20000),
    }));
  } finally {
    if (!ready) console.error(output);
  }
});
