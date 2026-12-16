import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const tempDir = mkdtempSync(join(tmpdir(), 'gitmark-tests-'));
const outfile = join(tempDir, 'gitmark.test.mjs');

try {
  await build({
    entryPoints: ['tests/gitmark.test.ts'],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile,
    sourcemap: 'inline',
  });

  const result = spawnSync(process.execPath, ['--test', outfile], {
    stdio: 'inherit',
  });

  process.exitCode = result.status ?? 1;
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
