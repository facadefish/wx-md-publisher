import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const modulePath = './package-lib.mjs';
const moduleFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'package-lib.mjs');

async function loadLib() {
  expect(fs.existsSync(moduleFile), '打包安全辅助模块应存在').toBe(true);
  return import(/* @vite-ignore */ modulePath);
}

describe('运行时下载完整性', () => {
  it('按官方 SHASUMS256 校验并原子写入缓存', async () => {
    const { downloadVerifiedRuntime } = await loadLib();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wxmd-package-test-'));
    const distFile = path.join(dir, 'node-test.zip');
    const content = Buffer.from('verified-runtime');
    const hash = createHash('sha256').update(content).digest('hex');
    const fetchImpl = vi.fn(async (url) => {
      if (url.endsWith('SHASUMS256.txt')) return new Response(`${hash}  node-v1.2.3-win-x64.zip\n`);
      return new Response(content);
    });
    try {
      await downloadVerifiedRuntime({
        nodeVersion: 'v1.2.3', target: 'win-x64', ext: 'zip', distFile, fetchImpl,
      });
      expect(fs.readFileSync(distFile)).toEqual(content);
      expect(fetchImpl).toHaveBeenCalledTimes(2);
      expect(fs.readdirSync(dir)).toEqual(['node-test.zip']);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('哈希不符时拒绝落盘', async () => {
    const { downloadVerifiedRuntime } = await loadLib();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wxmd-package-test-'));
    const distFile = path.join(dir, 'node-test.zip');
    const fetchImpl = vi.fn(async (url) => url.endsWith('SHASUMS256.txt')
      ? new Response(`${'0'.repeat(64)}  node-v1.2.3-win-x64.zip\n`)
      : new Response('corrupt'));
    try {
      await expect(downloadVerifiedRuntime({
        nodeVersion: 'v1.2.3', target: 'win-x64', ext: 'zip', distFile, fetchImpl,
      })).rejects.toThrow('SHA256');
      expect(fs.existsSync(distFile)).toBe(false);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('产物白名单与命令错误', () => {
  it('只接受运行所需文件，任何额外敏感文件都中止', async () => {
    const { validatePackageFiles } = await loadLib();
    expect(() => validatePackageFiles([
      'server/index.js', 'public/index.html', 'runtime/node.exe', '启动工作台.bat', '使用说明.txt',
    ], { bin: 'node.exe', entry: '启动工作台.bat' })).not.toThrow();
    expect(() => validatePackageFiles(['server/index.js', '.env'], { bin: 'node.exe', entry: '启动工作台.bat' }))
      .toThrow(/白名单.*\.env/);
    expect(() => validatePackageFiles(['server/credentials.json'], { bin: 'node', entry: 'start.sh' }))
      .toThrow(/白名单/);
  });

  it('命令不存在时保留 ENOENT 根因', async () => {
    const { run } = await loadLib();
    expect(() => run('wxmd-command-that-does-not-exist', [])).toThrow(/ENOENT/);
  });
});
