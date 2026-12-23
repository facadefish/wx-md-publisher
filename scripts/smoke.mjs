/**
 * 服务端到端冒烟测试：拉起真实服务进程，走 HTTP 断言关键行为。
 * 使用临时配置文件、随机端口与本地微信 API 模拟服务，不触碰本机数据。
 *
 *   npm run smoke           离线项目（跳过公网 IP 探测）
 *   npm run smoke --online  包含公网 IP 探测（需要外网）
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CONFIG = path.join(os.tmpdir(), `wxmd-smoke-config-${Date.now()}.json`);
const SENTINEL = `SENTINEL_${Date.now()}_${Math.random().toString(36).slice(2)}`;
const SENTINEL_NAME = `wxmd-smoke-${Date.now()}.txt`;
const SENTINEL_FILE = path.join(ROOT, 'server', SENTINEL_NAME);
const ONLINE = process.argv.includes('--online');

let server;
let wxMock;
let BASE = '';
let PORT = 0;
let assetName = '';
let tokenRequests = 0;

function listen(listener) {
  return new Promise((resolve, reject) => {
    const s = http.createServer(listener);
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => resolve(s));
  });
}

function close(s) {
  return new Promise((resolve) => s?.close ? s.close(resolve) : resolve());
}

function api(method, pathname, { body, origin, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (origin) headers.Origin = origin;
  return fetch(BASE + pathname, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: signal ?? AbortSignal.timeout(20000),
  });
}

/** 不经过客户端 URL 规范化的原始请求（测目录穿越/Host/畸形转义用） */
function rawRequest(method, rawPath, { host, origin, body } = {}) {
  return new Promise((resolve, reject) => {
    const headers = {};
    if (host) headers.Host = host;
    if (origin) headers.Origin = origin;
    if (body) headers['Content-Type'] = 'application/json';
    const req = http.request({ host: '127.0.0.1', port: PORT, path: rawPath, method, headers }, (res) => {
      let text = '';
      res.on('data', (c) => { text += c; });
      res.on('end', () => resolve({ status: res.statusCode ?? 0, body: text, headers: res.headers }));
    });
    req.on('error', reject);
    req.setTimeout(10000, () => req.destroy(new Error('raw request timeout')));
    req.end(body ? JSON.stringify(body) : undefined);
  });
}

before(async () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'public', 'index.html')), '构建产物缺失，请先执行 vite build');
  fs.writeFileSync(SENTINEL_FILE, SENTINEL, 'utf-8');

  wxMock = await listen((req, res) => {
    if (req.url?.startsWith('/cgi-bin/token')) {
      tokenRequests += 1;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ access_token: 'mock-token', expires_in: 7200 }));
      return;
    }
    if (req.url?.startsWith('/cgi-bin/media/uploadimg')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ url: 'https://mmbiz.qpic.cn/mock-image' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ media_id: 'mock-media', url: 'https://mmbiz.qpic.cn/mock' }));
  });
  const wxPort = wxMock.address().port;

  const portProbe = await listen();
  PORT = portProbe.address().port;
  await close(portProbe);
  BASE = `http://127.0.0.1:${PORT}`;

  server = spawn(process.execPath, [path.join(ROOT, 'server', 'index.js')], {
    env: {
      ...process.env,
      PORT: String(PORT),
      WXMD_NO_OPEN: '1',
      WXMD_CONFIG_PATH: CONFIG,
      WXMD_WECHAT_API_BASE: `http://127.0.0.1:${wxPort}`,
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  server.stdout.setEncoding('utf-8');
  let output = '';
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(`服务启动超时\n${output}`)), 10000);
    server.once('error', reject);
    server.once('exit', (code) => reject(new Error(`服务提前退出: ${code}\n${output}`)));
    server.stdout.on('data', (chunk) => {
      output += chunk;
      const match = output.match(/本地地址:\s*http:\/\/localhost:(\d+)/);
      if (match) {
        PORT = Number(match[1]);
        BASE = `http://127.0.0.1:${PORT}`;
        clearTimeout(timeout);
        resolve();
      }
    });
  });
});

after(async () => {
  if (server && server.exitCode === null) {
    const exited = new Promise((resolve) => server.once('exit', resolve));
    server.kill();
    await exited;
  }
  await close(wxMock);
  fs.rmSync(CONFIG, { force: true });
  fs.rmSync(SENTINEL_FILE, { force: true });
});

test('首页、静态资源与安全响应头', async () => {
  const res = await fetch(BASE + '/');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.ok(res.headers.get('content-security-policy'));
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  const html = await res.text();
  const m = html.match(/assets\/index-[^"]+\.js/);
  assert.ok(m, 'index.html 应引用构建后的 JS');
  assetName = m[0];

  const gz = await api('GET', '/' + assetName);
  assert.equal(gz.status, 200);
  const theme = await api('GET', '/themes/wemd-default.css');
  assert.equal(theme.status, 200);
  assert.match(theme.headers.get('content-type') || '', /text\/css/);
  assert.ok((await theme.text()).includes('.wx-article'));

  const missing = await api('GET', '/themes/does-not-exist.css');
  assert.equal(missing.status, 404);
});

test('gzip 与缓存头', async () => {
  const res = await fetch(BASE + '/' + assetName, { headers: { 'Accept-Encoding': 'gzip' } });
  assert.equal(res.headers.get('content-encoding'), 'gzip');
  assert.match(res.headers.get('cache-control'), /immutable/);
  const idx = await fetch(BASE + '/');
  assert.equal(idx.headers.get('cache-control'), 'no-cache');
});

test('路径安全：唯一哨兵不得泄漏，畸形 URL 不得使服务崩溃', async () => {
  const trav = await rawRequest('GET', `/%2e%2e/server/${SENTINEL_NAME}`);
  assert.ok([400, 403, 404].includes(trav.status), `目录穿越应被拒绝，实际 ${trav.status}`);
  assert.ok(!trav.body.includes(SENTINEL), '目录穿越不得读到 public 外的哨兵内容');
  const bad = await rawRequest('GET', '/%ff');
  assert.equal(bad.status, 400);
  assert.equal((await fetch(BASE + '/')).status, 200);
});

test('Host 白名单阻止 DNS rebinding，跨源拒绝，同源/CLI 放行', async () => {
  const rebinding = await rawRequest('POST', '/api/credentials', {
    host: 'evil.example.com', origin: 'http://evil.example.com',
    body: { name: 'x', appId: 'a', appSecret: 'b' },
  });
  assert.equal(rebinding.status, 403);
  const rebindingRead = await rawRequest('GET', '/api/credentials', { host: 'evil.example.com' });
  assert.equal(rebindingRead.status, 403);

  const evil = await api('POST', '/api/credentials', {
    body: { name: 'x', appId: 'a', appSecret: 'b' }, origin: 'https://evil.example.com',
  });
  assert.equal(evil.status, 403);
  const same = await api('POST', '/api/credentials', {
    body: { name: 'x', appId: '', appSecret: '' }, origin: BASE,
  });
  assert.equal(same.status, 400);
  const cli = await api('POST', '/api/credentials', { body: { name: 'x', appId: '', appSecret: '' } });
  assert.equal(cli.status, 400);
});

test('readBody 按请求体上限返回 413', async () => {
  const res = await api('POST', '/api/credentials', {
    body: { name: 'x'.repeat(21 * 1024 * 1024), appId: 'a', appSecret: 'b' }, origin: BASE,
  });
  assert.equal(res.status, 413);
});

test('远程图片限制协议、私有地址与非图片数据', async () => {
  for (const url of ['http://127.0.0.1:9/a.png', 'http://169.254.169.254/latest', 'ftp://example.com/a.png']) {
    const res = await api('POST', '/api/wechat/upload-image', { body: { url }, origin: BASE });
    assert.equal(res.status, 400, url);
  }
  const badData = await api('POST', '/api/wechat/upload-image', {
    body: { dataUrl: 'data:text/html;base64,PHNjcmlwdD4=' }, origin: BASE,
  });
  assert.equal(badData.status, 400);
});

test('凭据全生命周期（掩码返回，无明文泄漏）', async () => {
  const create = await api('POST', '/api/credentials', {
    body: { name: '冒烟', appId: 'wx-smoke', appSecret: 'smoke-secret' }, origin: BASE,
  });
  assert.equal(create.status, 200);
  const created = await create.json();
  assert.equal(created.account.secretTail, 'cret');
  assert.ok(!JSON.stringify(created).includes('smoke-secret'));
  const list = await (await api('GET', '/api/credentials')).json();
  assert.equal(list.accounts.length, 1);
  assert.ok(!JSON.stringify(list).includes('smoke-secret'));

  const updRes = await api('PUT', '/api/credentials', {
    body: { id: created.account.id, name: '冒烟2', appSecret: '' }, origin: BASE,
  });
  assert.equal(updRes.status, 200);
  const updated = await updRes.json();
  assert.equal(updated.account.name, '冒烟2');
  assert.equal(updated.account.secretTail, created.account.secretTail);
});

test('access_token 按账号缓存，连续上传只换取一次', async () => {
  const pixel = 'data:image/png;base64,iVBORw0KGgo=';
  for (let i = 0; i < 2; i += 1) {
    const res = await api('POST', '/api/wechat/upload-image', { body: { dataUrl: pixel }, origin: BASE });
    assert.equal(res.status, 200, await res.text());
  }
  assert.equal(tokenRequests, 1);
});

test('草稿标题在进入微信流程前校验', async () => {
  const res = await api('POST', '/api/wechat/draft', {
    body: { title: '', content: 'x', thumbMediaId: 'mock' }, origin: BASE,
  });
  assert.equal(res.status, 400);
});

test('未配置凭据时微信代理给出明确错误', async () => {
  const current = await (await api('GET', '/api/credentials')).json();
  await api('DELETE', `/api/credentials/${current.activeId}`, { origin: BASE });
  const res = await api('POST', '/api/wechat/test', { origin: BASE });
  assert.equal(res.status, 500);
  const data = await res.json();
  assert.equal(data.success, false);
  assert.ok(data.error.includes('凭据'));
});

test('公网 IP 接口', { skip: !ONLINE && '需要外网，使用 --online 开启' }, async () => {
  const res = await api('GET', '/api/network/public-ip', { signal: AbortSignal.timeout(15000) });
  assert.equal(res.status, 200);
  const data = await res.json();
  if (!data.success) assert.match(data.error, /获取公网 IP 失败/);
  else assert.ok(data.ip.split('.').length === 4 && data.ip.split('.').every((n) => /^\d+$/.test(n) && Number(n) <= 255));
});

test('配置文件不落盘脏数据', () => {
  const raw = fs.readFileSync(CONFIG, 'utf-8');
  const cfg = JSON.parse(raw);
  assert.ok(Array.isArray(cfg.accounts), '临时配置应为多账号结构');
});
