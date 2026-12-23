import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { cssThemes } from '../themes';

const themeDir = path.resolve(process.cwd(), 'static/themes');

describe('主题构建清单', () => {
  it('manifest 是唯一运行时清单，且与所有公开 CSS 一一对应', () => {
    const manifestPath = path.join(themeDir, 'manifest.json');
    expect(fs.existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as Array<{ id: string; name: string; source: string }>;
    expect(manifest).toEqual(cssThemes);
    const cssFiles = fs.readdirSync(themeDir).filter((name) => name.endsWith('.css') && !name.startsWith('_'));
    expect(cssFiles.sort()).toEqual(cssThemes.map((theme) => `${theme.id}.css`).sort());
  });

  it('公共基础样式独立生成，WeMD 主题不重复内嵌', () => {
    expect(fs.existsSync(path.join(themeDir, '_wemd-base.css'))).toBe(true);
    expect(fs.existsSync(path.join(themeDir, '_doocs-base.css'))).toBe(true);
    const base = fs.readFileSync(path.join(themeDir, '_wemd-base.css'), 'utf-8');
    const themed = fs.readFileSync(path.join(themeDir, 'wemd-default.css'), 'utf-8');
    expect(base.length).toBeGreaterThan(1000);
    expect(themed.length).toBeLessThan(base.length * 3);
  });
});
