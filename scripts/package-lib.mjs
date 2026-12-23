import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} 失败（退出码 ${r.status}）`);
}

async function fetchBuffer(fetchImpl, url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetchImpl(url, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(`下载失败（已重试 3 次）: ${url}: ${lastError?.message || '未知错误'}`);
}

function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

export async function downloadVerifiedRuntime({
  nodeVersion, target, ext, distFile, fetchImpl = fetch,
}) {
  const filename = `node-${nodeVersion}-${target}.${ext}`;
  const baseUrl = `https://nodejs.org/dist/${nodeVersion}`;
  const sums = (await fetchBuffer(fetchImpl, `${baseUrl}/SHASUMS256.txt`)).toString('utf-8');
  const expected = sums.split(/\r?\n/)
    .map((line) => line.trim().split(/\s+/))
    .find((parts) => parts[1] === filename)?.[0];
  if (!expected || !/^[a-f0-9]{64}$/i.test(expected)) {
    throw new Error(`官方 SHASUMS256.txt 中找不到 ${filename}`);
  }

  if (fs.existsSync(distFile) && sha256(fs.readFileSync(distFile)) === expected) {
    return { reused: true };
  }
  const data = await fetchBuffer(fetchImpl, `${baseUrl}/${filename}`);
  if (sha256(data) !== expected) {
    throw new Error(`Node 运行时 SHA256 校验失败: ${filename}`);
  }

  fs.mkdirSync(path.dirname(distFile), { recursive: true });
  const tempFile = `${distFile}.tmp-${process.pid}-${Date.now()}`;
  try {
    fs.writeFileSync(tempFile, data, { flag: 'wx' });
    fs.rmSync(distFile, { force: true });
    fs.renameSync(tempFile, distFile);
  } finally {
    fs.rmSync(tempFile, { force: true });
  }
  return { reused: false };
}

export function validatePackageFiles(files, spec) {
  const allowed = new Set(['server/index.js', `runtime/${spec.bin}`, spec.entry, '使用说明.txt']);
  const invalid = files
    .map((file) => file.replaceAll('\\', '/').replace(/^\.\//, ''))
    .filter((file) => file && !file.endsWith('/'))
    .filter((file) => file.startsWith('../') || file.startsWith('/') || (!allowed.has(file) && !file.startsWith('public/')));
  if (invalid.length) {
    throw new Error(`隐私校验失败：产物包含白名单之外的文件：${invalid.join(', ')}`);
  }
}
