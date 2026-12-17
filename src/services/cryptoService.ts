import {
  Category,
  Directory,
  EncryptedVaultPayload,
  Project,
  RepoBookmark,
  Tag,
} from '../types';

export interface VaultContent {
  categories: Category[];
  directories: Directory[];
  tags: Tag[];
  projects: Project[];
  repos: RepoBookmark[];
}

const PBKDF2_ITERATIONS = 150000;

function getWebCrypto(): Crypto {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    return globalThis.crypto;
  }
  throw new Error('Web Crypto API is not available in this environment.');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

async function deriveKeyMaterial(passphrase: string): Promise<CryptoKey> {
  const webCrypto = getWebCrypto();
  const encoder = new TextEncoder();
  return webCrypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );
}

/**
 * Derive a salted PBKDF2-SHA256 hash for verifying the Admin Passcode without storing plaintext.
 */
export async function hashPasscode(
  passcode: string,
  existingSaltBase64?: string
): Promise<{ hash: string; salt: string }> {
  const webCrypto = getWebCrypto();
  const salt = existingSaltBase64
    ? base64ToBytes(existingSaltBase64)
    : webCrypto.getRandomValues(new Uint8Array(16));

  const keyMaterial = await deriveKeyMaterial(passcode);
  const bits = await webCrypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    hash: bytesToBase64(new Uint8Array(bits)),
    salt: bytesToBase64(salt),
  };
}

/**
 * Verify a candidate passcode against a stored salted PBKDF2 hash.
 */
export async function verifyPasscode(
  passcode: string,
  expectedHash: string,
  saltBase64: string
): Promise<boolean> {
  if (!passcode || !expectedHash || !saltBase64) return false;
  const { hash } = await hashPasscode(passcode, saltBase64);
  if (hash.length !== expectedHash.length) return false;

  let diff = 0;
  for (let i = 0; i < hash.length; i++) {
    diff |= hash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Encrypt GitMark bookmark collections with AES-256-GCM using a key derived from the passphrase.
 */
export async function encryptVault(
  content: VaultContent,
  passphrase: string
): Promise<EncryptedVaultPayload> {
  if (!passphrase) {
    throw new Error('Passphrase is required to encrypt the private vault.');
  }

  const webCrypto = getWebCrypto();
  const salt = webCrypto.getRandomValues(new Uint8Array(16));
  const iv = webCrypto.getRandomValues(new Uint8Array(12));

  const keyMaterial = await deriveKeyMaterial(passphrase);
  const aesKey = await webCrypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  const plaintext = new TextEncoder().encode(JSON.stringify(content));
  const encrypted = await webCrypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    aesKey,
    plaintext
  );

  return {
    version: 1,
    algorithm: 'AES-GCM',
    kdf: 'PBKDF2',
    iterations: PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encrypted)),
  };
}

/**
 * Decrypt an AES-256-GCM encrypted vault payload using the user's passphrase.
 */
export async function decryptVault(
  payload: EncryptedVaultPayload,
  passphrase: string
): Promise<VaultContent> {
  if (!passphrase) {
    throw new Error('Enter the access passphrase to unlock this list.');
  }

  const webCrypto = getWebCrypto();
  const salt = base64ToBytes(payload.salt);
  const iv = base64ToBytes(payload.iv);
  const ciphertext = base64ToBytes(payload.ciphertext);
  const iterations = payload.iterations || PBKDF2_ITERATIONS;

  const keyMaterial = await deriveKeyMaterial(passphrase);
  const aesKey = await webCrypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  try {
    const decrypted = await webCrypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      aesKey,
      toArrayBuffer(ciphertext)
    );
    const parsed = JSON.parse(new TextDecoder().decode(decrypted)) as Partial<VaultContent>;
    return {
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      directories: Array.isArray(parsed.directories) ? parsed.directories : [],
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      repos: Array.isArray(parsed.repos) ? parsed.repos : [],
    };
  } catch {
    throw new Error('Incorrect access passphrase.');
  }
}

/**
 * Verify that a GitHub Personal Access Token has write/push access to the configured repository.
 */
export async function verifyGitHubWriteAccess(
  repoPath: string,
  token: string
): Promise<boolean> {
  const parts = repoPath.trim().split('/').filter(Boolean);
  if (parts.length !== 2 || !token.trim()) {
    return false;
  }

  const [owner, repo] = parts;
  const res = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    {
      headers: {
        Authorization: `Bearer ${token.trim()}`,
        Accept: 'application/vnd.github.v3+json',
      },
      cache: 'no-store',
    }
  );

  if (!res.ok) {
    return false;
  }

  const data = await res.json();
  return Boolean(data?.permissions?.push || data?.permissions?.admin || data?.permissions?.maintain);
}
