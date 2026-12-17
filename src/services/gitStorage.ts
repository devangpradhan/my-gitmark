import { GitMarkConfig, GitMarkData } from '../types';
import { INITIAL_GITMARK_DATA } from '../data/defaultData';
import { encryptVault } from './cryptoService';

const STORAGE_KEY = 'gitmark_data_v1';
const SESSION_DATA_KEY = 'gitmark_session_data_v1';
const SESSION_ADMIN_KEY = 'gitmark_session_admin_v1';
const DIRTY_KEY = 'gitmark_has_uncommitted_v1';
const TOKEN_KEY = 'gitmark_github_token';
const LANDING_DISMISSED_KEY = 'gitmark_landing_dismissed_v1';
const PLACEHOLDER_REPO = 'username/gitmark';

/**
 * Scope browser storage keys by host and GitHub Pages repository subpath so
 * multiple GitMark deployments on the same <user>.github.io origin never overwrite each other.
 */
export function getStorageScope(): string {
  if (typeof window === 'undefined' || !window.location) {
    return 'default';
  }
  const host = (window.location.hostname || '').toLowerCase();
  const firstSegment = (window.location.pathname || '').split('/').filter(Boolean)[0];
  if (host.endsWith('.github.io')) {
    return `${host}:${(firstSegment || 'root').toLowerCase()}`;
  }
  return host || 'default';
}

function scopedKey(baseKey: string): string {
  return `${baseKey}:${getStorageScope()}`;
}

/**
 * Encode a UTF-8 string into Base64 without deprecated escape/unescape helpers.
 */
export function encodeBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Decode a Base64 string (with optional newlines from GitHub API) into UTF-8.
 */
export function decodeBase64Utf8(base64: string): string {
  const clean = base64.replace(/\s/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Validate minimal GitMarkData shape before accepting data from storage or import.
 */
export function isValidGitMarkData(value: unknown): value is GitMarkData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    Array.isArray(candidate.repos) &&
    Array.isArray(candidate.categories) &&
    Array.isArray(candidate.directories) &&
    Array.isArray(candidate.tags) &&
    Boolean(candidate.config && typeof candidate.config === 'object')
  );
}

/**
 * If hosted on GitHub Pages (<owner>.github.io/<repo>) and config still has the template placeholder,
 * infer the target repository automatically.
 */
export function resolveRepoConfig(config: GitMarkConfig): GitMarkConfig {
  if (config.githubRepo && config.githubRepo !== PLACEHOLDER_REPO) {
    return config;
  }

  if (typeof window === 'undefined') {
    return config;
  }

  const { hostname, pathname } = window.location;
  if (!hostname.endsWith('.github.io')) {
    return config;
  }

  const owner = hostname.replace(/\.github\.io$/, '');
  const firstSegment = pathname.split('/').filter(Boolean)[0];
  const repo = firstSegment || `${owner}.github.io`;

  return {
    ...config,
    authorGithub: config.authorGithub === 'github' ? owner : config.authorGithub,
    githubRepo: `${owner}/${repo}`,
  };
}

function withResolvedConfig(data: GitMarkData): GitMarkData {
  return {
    ...data,
    projects: Array.isArray(data.projects) ? data.projects : [],
    config: resolveRepoConfig(data.config),
  };
}

export function isEncryptedLockedData(data: GitMarkData): boolean {
  return Boolean(data.config.security?.isEncrypted && data.encryptedVault);
}

function parseRepoPath(repoPath: string): { owner: string; repo: string } {
  const parts = repoPath.trim().split('/').filter(Boolean);
  if (parts.length !== 2) {
    throw new Error(`Invalid GitHub repository "${repoPath}". Please format as "owner/repository".`);
  }
  return { owner: parts[0], repo: parts[1] };
}

async function extractGitHubError(res: Response, fallback: string): Promise<string> {
  try {
    const body = await res.json();
    if (body && typeof body.message === 'string' && body.message.trim()) {
      return body.message;
    }
  } catch {
    // non-JSON response body
  }
  return `${fallback} (${res.status}${res.statusText ? `: ${res.statusText}` : ''})`;
}

/**
 * GitStorage manages local browser state, repo-seeded data, and Direct Git commits via GitHub REST API.
 * Zero-database architecture: The GitHub repository IS the database!
 */
export class GitStorageService {
  static hasUncommittedChanges(): boolean {
    try {
      return localStorage.getItem(scopedKey(DIRTY_KEY)) === 'true';
    } catch {
      return false;
    }
  }

  static setUncommittedChanges(dirty: boolean): void {
    try {
      if (dirty) {
        localStorage.setItem(scopedKey(DIRTY_KEY), 'true');
      } else {
        localStorage.removeItem(scopedKey(DIRTY_KEY));
      }
    } catch {
      // ignore storage errors
    }
  }

  static isAdminSessionUnlocked(): boolean {
    try {
      if (typeof sessionStorage === 'undefined') return false;
      return sessionStorage.getItem(scopedKey(SESSION_ADMIN_KEY)) === 'true';
    } catch {
      return false;
    }
  }

  static setAdminSessionUnlocked(unlocked: boolean): void {
    try {
      if (typeof sessionStorage === 'undefined') return;
      if (unlocked) {
        sessionStorage.setItem(scopedKey(SESSION_ADMIN_KEY), 'true');
      } else {
        sessionStorage.removeItem(scopedKey(SESSION_ADMIN_KEY));
      }
    } catch {
      // ignore storage errors
    }
  }

  static clearUnlockedVaultSession(): void {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(scopedKey(SESSION_DATA_KEY));
        sessionStorage.removeItem(scopedKey(SESSION_ADMIN_KEY));
      }
    } catch {
      // ignore storage errors
    }
  }

  /**
   * Load GitMark data:
   * - Checks sessionStorage first (for unlocked encrypted vault sessions).
   * - Otherwise checks localStorage if valid and either dirty or at least as recent as the bundled data/gitmark.json.
   * - Otherwise refreshes from bundled data/gitmark.json so deployed commits appear automatically.
   */
  static loadData(): GitMarkData {
    const seed = withResolvedConfig(INITIAL_GITMARK_DATA);

    try {
      if (typeof sessionStorage !== 'undefined') {
        const sessionRaw = sessionStorage.getItem(scopedKey(SESSION_DATA_KEY));
        if (sessionRaw) {
          const parsedSession = JSON.parse(sessionRaw);
          if (isValidGitMarkData(parsedSession)) {
            return withResolvedConfig(parsedSession);
          }
        }
      }
    } catch {
      // ignore sessionStorage errors
    }

    try {
      const stored = localStorage.getItem(scopedKey(STORAGE_KEY));
      if (stored) {
        const parsed = JSON.parse(stored);
        if (isValidGitMarkData(parsed)) {
          const isDirty = this.hasUncommittedChanges();
          const storedTime = Date.parse(parsed.lastUpdated || '') || 0;
          const seedTime = Date.parse(seed.lastUpdated || '') || 0;

          if (isDirty || storedTime >= seedTime) {
            return withResolvedConfig(parsed);
          }
        }
      }
    } catch (e) {
      console.warn('Error reading from localStorage, using repository data:', e);
    }
    return seed;
  }

  /**
   * Save GitMark data locally.
   * When Private Encrypted Vault is enabled, plaintext data stays strictly in sessionStorage (never localStorage).
   */
  static saveDataLocally(data: GitMarkData, markDirty: boolean = true): void {
    const nextData: GitMarkData = {
      ...data,
      lastUpdated: new Date().toISOString(),
    };
    const isEncryptedMode = Boolean(nextData.config.security?.isEncrypted);

    try {
      if (isEncryptedMode && !nextData.encryptedVault) {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem(scopedKey(SESSION_DATA_KEY), JSON.stringify(nextData));
        }
        // Ensure plaintext is never persisted to localStorage in encrypted vault mode
        const existingStored = localStorage.getItem(scopedKey(STORAGE_KEY));
        if (existingStored) {
          const parsed = JSON.parse(existingStored);
          if (isValidGitMarkData(parsed) && !parsed.encryptedVault) {
            localStorage.removeItem(scopedKey(STORAGE_KEY));
          }
        }
      } else {
        localStorage.setItem(scopedKey(STORAGE_KEY), JSON.stringify(nextData, null, 2));
      }
      this.setUncommittedChanges(markDirty);
    } catch (e) {
      console.error('Failed to persist GitMark data:', e);
    }
  }

  /**
   * Clear local uncommitted draft and restore repository data/gitmark.json
   */
  static discardLocalChanges(): GitMarkData {
    try {
      localStorage.removeItem(scopedKey(STORAGE_KEY));
      localStorage.removeItem(scopedKey(DIRTY_KEY));
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(scopedKey(SESSION_DATA_KEY));
      }
    } catch {
      // ignore storage errors
    }
    return withResolvedConfig(INITIAL_GITMARK_DATA);
  }

  /**
   * GitHub Personal Access Token management (stored in browser localStorage)
   */
  static getGitHubToken(): string {
    try {
      return localStorage.getItem(scopedKey(TOKEN_KEY)) || '';
    } catch {
      return '';
    }
  }

  static setGitHubToken(token: string): void {
    try {
      if (token && token.trim()) {
        localStorage.setItem(scopedKey(TOKEN_KEY), token.trim());
      } else {
        localStorage.removeItem(scopedKey(TOKEN_KEY));
      }
    } catch {
      // ignore storage errors
    }
  }

  static hasDismissedLanding(): boolean {
    try {
      return localStorage.getItem(scopedKey(LANDING_DISMISSED_KEY)) === 'true';
    } catch {
      return false;
    }
  }

  static setLandingDismissed(dismissed: boolean): void {
    try {
      if (dismissed) {
        localStorage.setItem(scopedKey(LANDING_DISMISSED_KEY), 'true');
      } else {
        localStorage.removeItem(scopedKey(LANDING_DISMISSED_KEY));
      }
    } catch {
      // ignore storage errors
    }
  }

  /**
   * Determine whether the initial view should be the Landing Page or Workspace.
   * Disabled explicitly via config.showLandingPage === false, or skipped for returning/authenticated users.
   */
  static shouldShowLandingInitially(config: GitMarkConfig): boolean {
    if (config.showLandingPage === false) {
      return false;
    }
    if (this.hasDismissedLanding() || this.hasUncommittedChanges() || Boolean(this.getGitHubToken())) {
      return false;
    }
    return true;
  }

  /**
   * Pull the latest data file directly from the configured GitHub repository
   */
  static async fetchFromGitHub(config: GitMarkConfig): Promise<GitMarkData> {
    const { owner, repo } = parseRepoPath(config.githubRepo);
    const filePath = config.dataFile || 'data/gitmark.json';
    const branch = config.githubBranch || 'main';
    const token = this.getGitHubToken();

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github.v3+json',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
    const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`;
    const res = await fetch(apiUrl, { headers, cache: 'no-store' });

    if (!res.ok) {
      const msg = await extractGitHubError(res, 'Failed to fetch data from GitHub');
      throw new Error(msg);
    }

    const fileInfo = await res.json();
    if (!fileInfo.content) {
      throw new Error('GitHub API returned an empty file response.');
    }

    const decoded = decodeBase64Utf8(fileInfo.content);
    const parsed = JSON.parse(decoded);
    if (!isValidGitMarkData(parsed)) {
      throw new Error('Remote file is not a valid GitMark JSON dataset.');
    }

    const resolved = withResolvedConfig(parsed);
    try {
      localStorage.setItem(scopedKey(STORAGE_KEY), JSON.stringify(resolved, null, 2));
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(scopedKey(SESSION_DATA_KEY));
      }
      this.setUncommittedChanges(false);
    } catch {
      // ignore storage errors
    }

    return resolved;
  }

  /**
   * Commit data directly to the user's GitHub repository via GitHub REST Contents API
   * PUT /repos/{owner}/{repo}/contents/{path}
   */
  static async commitToGitHub(
    data: GitMarkData,
    commitMessage: string = 'chore(gitmark): update repository bookmarks and categories',
    vaultPassphrase?: string
  ): Promise<{ success: boolean; commitUrl?: string; message: string }> {
    const token = this.getGitHubToken();
    if (!token) {
      throw new Error('GitHub Personal Access Token is required to commit. Please set your token in Settings.');
    }

    const repoPath = data.config.githubRepo;
    if (!repoPath || repoPath === PLACEHOLDER_REPO) {
      throw new Error('Please set your target GitHub repository (owner/repo) in Settings before committing.');
    }

    const { owner, repo } = parseRepoPath(repoPath);
    const filePath = (data.config.dataFile || 'data/gitmark.json').replace(/^\/+/, '');
    const branch = data.config.githubBranch || 'main';
    const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');

    const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${encodedPath}`;
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    };

    // 1. Fetch current file SHA if it already exists
    let sha: string | undefined;
    const getFileRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
      headers,
      cache: 'no-store',
    });

    if (getFileRes.ok) {
      const fileInfo = await getFileRes.json();
      sha = fileInfo.sha;
    } else if (getFileRes.status === 401 || getFileRes.status === 403) {
      const msg = await extractGitHubError(getFileRes, 'GitHub authentication failed');
      throw new Error(`${msg}. Verify your token has Contents read/write access to ${owner}/${repo}.`);
    } else if (getFileRes.status !== 404) {
      const msg = await extractGitHubError(getFileRes, 'Failed to read target file metadata');
      throw new Error(msg);
    }

    // 2. Prepare payload (encrypt collections if Private Encrypted Vault is enabled)
    const now = new Date().toISOString();
    const isEncrypted = Boolean(data.config.security?.isEncrypted);
    let committedData: GitMarkData;

    if (isEncrypted) {
      if (!vaultPassphrase) {
        throw new Error(
          'Access passphrase is required to encrypt your private vault before committing.'
        );
      }
      const encryptedVault = await encryptVault(
        {
          categories: data.categories,
          directories: data.directories,
          tags: data.tags,
          projects: data.projects || [],
          repos: data.repos,
        },
        vaultPassphrase
      );
      committedData = {
        version: data.version,
        lastUpdated: now,
        config: data.config,
        categories: [],
        directories: [],
        tags: [],
        projects: [],
        repos: [],
        encryptedVault,
      };
    } else {
      const { encryptedVault: _removed, ...plainData } = data;
      committedData = {
        ...plainData,
        lastUpdated: now,
      };
    }

    const contentString = JSON.stringify(committedData, null, 2) + '\n';
    const base64Content = encodeBase64Utf8(contentString);

    const body: Record<string, unknown> = {
      message: commitMessage.trim() || 'chore(gitmark): update bookmarks',
      content: base64Content,
      branch,
    };
    if (sha) {
      body.sha = sha;
    }

    // 3. Commit to GitHub
    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body),
    });

    if (!putRes.ok) {
      if (putRes.status === 409) {
        throw new Error('Conflict: the remote file was modified elsewhere. Pull latest from GitHub in Settings and retry.');
      }
      const msg = await extractGitHubError(putRes, 'Failed to commit to GitHub');
      throw new Error(msg);
    }

    const result = await putRes.json();
    const commitUrl = result.commit?.html_url || `https://github.com/${owner}/${repo}/commits/${branch}`;

    // Update local cache cleanly and clear uncommitted flag
    if (isEncrypted) {
      try {
        localStorage.setItem(scopedKey(STORAGE_KEY), JSON.stringify(committedData, null, 2));
      } catch {
        // ignore storage errors
      }
      this.saveDataLocally({ ...data, lastUpdated: now }, false);
    } else {
      this.saveDataLocally(committedData, false);
    }

    return {
      success: true,
      commitUrl,
      message: `Successfully committed ${data.repos.length} repos${isEncrypted ? ' (encrypted)' : ''} to ${owner}/${repo} on branch ${branch}!`,
    };
  }

  /**
   * Export GitMark database as a downloadable JSON file
   */
  static exportJson(data: GitMarkData): void {
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gitmark-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Import GitMark database from a JSON file
   */
  static async importJson(file: File): Promise<GitMarkData> {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!isValidGitMarkData(parsed)) {
      throw new Error('Invalid GitMark JSON structure. Expected repos, categories, directories, tags, and config.');
    }
    const resolved = withResolvedConfig(parsed);
    this.saveDataLocally(resolved, true);
    return resolved;
  }
}
