import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { parseGitHubRepo } from '../src/services/githubApi';
import {
  encodeBase64Utf8,
  decodeBase64Utf8,
  getStorageScope,
  isValidGitMarkData,
  isEncryptedLockedData,
  resolveRepoConfig,
  GitStorageService,
} from '../src/services/gitStorage';
import {
  hashPasscode,
  verifyPasscode,
  encryptVault,
  decryptVault,
} from '../src/services/cryptoService';
import { generateAwesomeMarkdown } from '../src/services/markdownExport';
import {
  DEFAULT_CUSTOM_THEME,
  THEME_PRESETS,
  hexToRgbTriplet,
  isValidHex,
  mixHex,
  normalizeHex,
  resolveEffectiveTheme,
  sanitizeCustomTheme,
} from '../src/services/themeService';
import type { GitMarkData } from '../src/types';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

test('parseGitHubRepo handles owner/repo and full URLs', () => {
  assert.deepEqual(parseGitHubRepo('facebook/react'), { owner: 'facebook', repo: 'react' });
  assert.deepEqual(parseGitHubRepo('  https://github.com/astral-sh/uv.git  '), {
    owner: 'astral-sh',
    repo: 'uv',
  });
  assert.deepEqual(parseGitHubRepo('github.com/ollama/ollama/issues'), {
    owner: 'ollama',
    repo: 'ollama',
  });
  assert.equal(parseGitHubRepo('not-a-repo'), null);
  assert.equal(parseGitHubRepo('https://gitlab.com/foo/bar'), null);
  assert.equal(parseGitHubRepo('   '), null);
});

test('UTF-8 base64 round-trip preserves Unicode characters', () => {
  const original = JSON.stringify({ note: 'Namaste 🙏 — GitMark 🚀', tags: ['café', '日本語'] });
  const encoded = encodeBase64Utf8(original);
  const withNewlines = encoded.replace(/(.{16})/g, '$1\n');
  assert.equal(decodeBase64Utf8(withNewlines), original);
});

test('data/gitmark.json passes schema validation', () => {
  const raw = JSON.parse(readFileSync(resolve(process.cwd(), 'data/gitmark.json'), 'utf8'));
  assert.equal(isValidGitMarkData(raw), true);
  assert.equal(isValidGitMarkData({ repos: [] }), false);
  assert.equal(isValidGitMarkData(null), false);
});

test('resolveRepoConfig infers owner/repo on GitHub Pages when placeholder is used', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  try {
    (globalThis as Record<string, unknown>).window = {
      location: {
        hostname: 'devangpradhan.github.io',
        pathname: '/GitMark/',
      },
    };

    const inferred = resolveRepoConfig({
      siteTitle: 'GitMark',
      siteDescription: 'Test',
      authorName: 'Dev',
      authorGithub: 'github',
      githubRepo: 'username/gitmark',
      githubBranch: 'main',
      dataFile: 'data/gitmark.json',
      autoSyncWithStars: false,
      theme: 'dark',
    });

    assert.equal(inferred.githubRepo, 'devangpradhan/GitMark');
    assert.equal(inferred.authorGithub, 'devangpradhan');

    const explicit = resolveRepoConfig({
      ...inferred,
      githubRepo: 'custom-org/custom-repo',
    });
    assert.equal(explicit.githubRepo, 'custom-org/custom-repo');
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
  }
});

test('GitStorageService preserves dirty local drafts and discards cleanly', () => {
  const prevStorage = (globalThis as Record<string, unknown>).localStorage;
  try {
    const storage = createMemoryStorage();
    (globalThis as Record<string, unknown>).localStorage = storage;

    const initial = GitStorageService.loadData();
    assert.ok(initial.repos.length > 0);
    assert.equal(GitStorageService.hasUncommittedChanges(), false);

    const modified: GitMarkData = {
      ...initial,
      config: { ...initial.config, siteTitle: 'Custom Local Title' },
    };
    GitStorageService.saveDataLocally(modified, true);
    assert.equal(GitStorageService.hasUncommittedChanges(), true);
    assert.equal(GitStorageService.loadData().config.siteTitle, 'Custom Local Title');

    const discarded = GitStorageService.discardLocalChanges();
    assert.equal(GitStorageService.hasUncommittedChanges(), false);
    assert.equal(discarded.config.siteTitle, initial.config.siteTitle);
  } finally {
    (globalThis as Record<string, unknown>).localStorage = prevStorage;
  }
});

test('generateAwesomeMarkdown renders directories and ungrouped category repos', () => {
  const sample: GitMarkData = {
    version: '1.0.0',
    lastUpdated: '2026-01-01T00:00:00.000Z',
    config: {
      siteTitle: 'My Index',
      siteDescription: 'Curated tools',
      authorName: 'Tester',
      authorGithub: 'tester',
      githubRepo: 'tester/gitmark',
      githubBranch: 'main',
      dataFile: 'data/gitmark.json',
      autoSyncWithStars: false,
      theme: 'dark',
    },
    categories: [
      { id: 'cat-1', name: 'CLI', slug: 'cli', icon: 'Terminal', color: '#3b82f6', order: 1 },
    ],
    directories: [
      { id: 'dir-1', name: 'Shell', slug: 'shell', categoryId: 'cat-1', order: 1 },
    ],
    tags: [{ id: 'cli', name: 'cli', color: '#10b981' }],
    projects: [
      {
        id: 'invoice-app',
        name: 'Invoice App',
        slug: 'invoice-app',
        description: 'Billing automation tool',
        color: '#3b82f6',
        status: 'active',
        createdAt: '2026-01-01T00:00:00Z',
      },
    ],
    repos: [
      {
        id: 'a-b',
        owner: 'a',
        name: 'b',
        fullName: 'a/b',
        url: 'https://github.com/a/b',
        description: 'Grouped tool',
        stars: 1500,
        forks: 100,
        language: 'Rust',
        topics: ['cli'],
        avatarUrl: 'https://example.com/a.png',
        defaultBranch: 'main',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        categoryId: 'cat-1',
        directoryId: 'dir-1',
        tags: ['cli'],
        projectIds: ['invoice-app'],
        rating: 5,
        status: 'production',
        addedAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'c-d',
        owner: 'c',
        name: 'd',
        fullName: 'c/d',
        url: 'https://github.com/c/d',
        description: 'Ungrouped tool',
        stars: 500,
        forks: 20,
        language: 'Go',
        topics: [],
        avatarUrl: 'https://example.com/c.png',
        defaultBranch: 'main',
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
        categoryId: 'cat-1',
        directoryId: '',
        tags: [],
        rating: 4,
        status: 'bookmarked',
        addedAt: '2026-01-01T00:00:00Z',
      },
    ],
  };

  const md = generateAwesomeMarkdown(sample);
  assert.match(md, /# My Index/);
  assert.match(md, /### Shell/);
  assert.match(md, /\[a\/b\]/);
  assert.match(md, /### General/);
  assert.match(md, /\[c\/d\]/);
  assert.match(md, /## Personal Projects/);
  assert.match(md, /### Invoice App/);
  assert.match(md, /Used in projects: Invoice App/);
});

test('themeService color helpers validate, normalize, convert, and mix hex colors', () => {
  assert.equal(isValidHex('#3b82f6'), true);
  assert.equal(isValidHex('#abc'), true);
  assert.equal(isValidHex('3b82f6'), false);
  assert.equal(isValidHex('#zzzzzz'), false);

  assert.equal(normalizeHex('#ABC'), '#aabbcc');
  assert.equal(normalizeHex('invalid', '#112233'), '#112233');
  assert.equal(hexToRgbTriplet('#3b82f6'), '59 130 246');
  assert.equal(mixHex('#000000', '#ffffff', 0.5), '#808080');
});

test('sanitizeCustomTheme fills defaults and preserves customCss', () => {
  const sanitized = sanitizeCustomTheme({
    baseMode: 'light',
    background: 'not-a-hex',
    accent: '#f00',
    customCss: '.gl-repo-card { border-radius: 12px; }',
    applyCssInAllModes: true,
  });

  assert.equal(sanitized.baseMode, 'light');
  assert.equal(sanitized.background, '#f8fafc');
  assert.equal(sanitized.accent, '#ff0000');
  assert.equal(sanitized.customCss, '.gl-repo-card { border-radius: 12px; }');
  assert.equal(sanitized.applyCssInAllModes, true);
  assert.ok(THEME_PRESETS.length >= 6);
});

test('resolveEffectiveTheme resolves dark, light, system, and custom modes', () => {
  assert.equal(resolveEffectiveTheme({ theme: 'dark' }, false).effectiveColorMode, 'dark');
  assert.equal(resolveEffectiveTheme({ theme: 'light' }, true).effectiveColorMode, 'light');
  assert.equal(resolveEffectiveTheme({ theme: 'system' }, true).effectiveColorMode, 'dark');
  assert.equal(resolveEffectiveTheme({ theme: 'system' }, false).effectiveColorMode, 'light');

  const customLight = resolveEffectiveTheme(
    {
      theme: 'custom',
      customTheme: { ...DEFAULT_CUSTOM_THEME, baseMode: 'light', customCss: 'body { zoom: 1; }' },
    },
    true
  );
  assert.equal(customLight.isCustom, true);
  assert.equal(customLight.effectiveColorMode, 'light');
  assert.equal(customLight.customTheme.customCss, 'body { zoom: 1; }');
});

test('GitStorageService persists customTheme and customCss in localStorage', () => {
  const prevStorage = (globalThis as Record<string, unknown>).localStorage;
  try {
    (globalThis as Record<string, unknown>).localStorage = createMemoryStorage();
    const initial = GitStorageService.loadData();
    const updated: GitMarkData = {
      ...initial,
      config: {
        ...initial.config,
        theme: 'custom',
        customTheme: {
          ...DEFAULT_CUSTOM_THEME,
          name: 'Neon Test',
          accent: '#ec4899',
          customCss: '.gl-navbar { border-bottom-width: 2px; }',
        },
      },
    };
    GitStorageService.saveDataLocally(updated, true);
    const reloaded = GitStorageService.loadData();
    assert.equal(reloaded.config.theme, 'custom');
    assert.equal(reloaded.config.customTheme?.name, 'Neon Test');
    assert.equal(reloaded.config.customTheme?.accent, '#ec4899');
    assert.equal(
      reloaded.config.customTheme?.customCss,
      '.gl-navbar { border-bottom-width: 2px; }'
    );
  } finally {
    (globalThis as Record<string, unknown>).localStorage = prevStorage;
  }
});

test('GitStorageService.shouldShowLandingInitially respects config, dismissal, and token state', () => {
  const prevStorage = (globalThis as Record<string, unknown>).localStorage;
  try {
    (globalThis as Record<string, unknown>).localStorage = createMemoryStorage();
    const initial = GitStorageService.loadData();

    assert.equal(GitStorageService.shouldShowLandingInitially({ ...initial.config, showLandingPage: true }), true);
    assert.equal(GitStorageService.shouldShowLandingInitially({ ...initial.config, showLandingPage: false }), false);

    GitStorageService.setLandingDismissed(true);
    assert.equal(GitStorageService.shouldShowLandingInitially({ ...initial.config, showLandingPage: true }), false);

    GitStorageService.setLandingDismissed(false);
    GitStorageService.setGitHubToken('github_pat_example');
    assert.equal(GitStorageService.shouldShowLandingInitially({ ...initial.config, showLandingPage: true }), false);
  } finally {
    (globalThis as Record<string, unknown>).localStorage = prevStorage;
  }
});

test('cryptoService hashes/verifies passcodes and encrypts/decrypts vault with AES-256-GCM', async () => {
  const { hash, salt } = await hashPasscode('admin-secret-123');
  assert.equal(await verifyPasscode('admin-secret-123', hash, salt), true);
  assert.equal(await verifyPasscode('wrong-passcode', hash, salt), false);

  const initial = GitStorageService.loadData();
  const payload = await encryptVault(
    {
      categories: initial.categories,
      directories: initial.directories,
      tags: initial.tags,
      projects: initial.projects,
      repos: initial.repos,
    },
    'share-key-999'
  );

  assert.equal(payload.algorithm, 'AES-GCM');
  assert.ok(payload.ciphertext.length > 0);
  assert.equal(
    isEncryptedLockedData({
      ...initial,
      config: {
        ...initial.config,
        security: { adminLockEnabled: true, isEncrypted: true },
      },
      encryptedVault: payload,
      repos: [],
      categories: [],
      directories: [],
      tags: [],
      projects: [],
    }),
    true
  );

  const decrypted = await decryptVault(payload, 'share-key-999');
  assert.equal(decrypted.repos.length, initial.repos.length);
  assert.equal(decrypted.categories.length, initial.categories.length);

  await assert.rejects(() => decryptVault(payload, 'bad-share-key'), /Incorrect access passphrase/);
});

test('getStorageScope isolates GitHub Pages repos sharing the same github.io origin', () => {
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const prevStorage = (globalThis as Record<string, unknown>).localStorage;
  try {
    (globalThis as Record<string, unknown>).localStorage = createMemoryStorage();

    (globalThis as Record<string, unknown>).window = {
      location: { hostname: 'devangpradhan.github.io', pathname: '/GitMark/' },
    };
    assert.equal(getStorageScope(), 'devangpradhan.github.io:gitmark');
    const gitmarkData = GitStorageService.loadData();
    GitStorageService.saveDataLocally(
      { ...gitmarkData, config: { ...gitmarkData.config, githubRepo: 'devangpradhan/GitMark' } },
      true
    );

    (globalThis as Record<string, unknown>).window = {
      location: { hostname: 'devangpradhan.github.io', pathname: '/my-gitmark/' },
    };
    assert.equal(getStorageScope(), 'devangpradhan.github.io:my-gitmark');
    assert.equal(GitStorageService.hasUncommittedChanges(), false);
    assert.equal(GitStorageService.loadData().config.githubRepo, 'devangpradhan/my-gitmark');
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
    (globalThis as Record<string, unknown>).localStorage = prevStorage;
  }
});
