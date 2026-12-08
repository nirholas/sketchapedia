import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));

const isLocalRef = (ref: string): boolean =>
  !/^(https?:|\/\/|data:|mailto:|javascript:|\/)/.test(ref) &&
  !ref.includes('{') &&
  !ref.includes('$');

const localRefs = (html: string): string[] =>
  [...html.matchAll(/(?:src|href)=["']([^"'#?]+)/g)]
    .map((match) => match[1] as string)
    .filter(isLocalRef);

describe('root demo pages', () => {
  const pages = readdirSync(repoRoot).filter((file) => file.endsWith('.html'));

  it('finds the demo pages', () => {
    expect(pages).toEqual(expect.arrayContaining(['index.html', 'legacy.html']));
  });

  it.each(pages)('%s only references files that exist in the repository', (page) => {
    const html = readFileSync(join(repoRoot, page), 'utf8');
    const missing = localRefs(html).filter((ref) => !existsSync(join(repoRoot, ref)));
    expect(missing).toEqual([]);
  });

  it.each(['index.html', 'legacy.html'])(
    '%s loads the flipbook entry as a module before the inline demo script',
    (page) => {
      const html = readFileSync(join(repoRoot, page), 'utf8');
      const loader = html.search(/<script\s+type=['"]module['"]\s+src=['"]src\/browser\.js['"]/);
      const demo = html.search(/<script\s+type=['"]module['"]>\s*var progressEl/);
      expect(loader).toBeGreaterThan(-1);
      expect(demo).toBeGreaterThan(loader);
    },
  );
});
