import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  Lock,
  KeyRound,
  Check,
  AlertCircle,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { GitMarkSecurityConfig } from '../../types';
import { hashPasscode } from '../../services/cryptoService';

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  security?: GitMarkSecurityConfig;
  hasActiveVaultPassphrase: boolean;
  onSaveSecurity: (nextSecurity: GitMarkSecurityConfig, vaultPassphrase?: string) => void;
}

export const SecurityModal: React.FC<SecurityModalProps> = ({
  isOpen,
  onClose,
  security,
  hasActiveVaultPassphrase,
  onSaveSecurity,
}) => {
  const [adminLockEnabled, setAdminLockEnabled] = useState(Boolean(security?.adminLockEnabled));
  const [adminPasscode, setAdminPasscode] = useState('');
  const [isEncrypted, setIsEncrypted] = useState(Boolean(security?.isEncrypted));
  const [vaultPassphrase, setVaultPassphrase] = useState('');
  const [confirmVaultPassphrase, setConfirmVaultPassphrase] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAdminLockEnabled(Boolean(security?.adminLockEnabled));
      setAdminPasscode('');
      setIsEncrypted(Boolean(security?.isEncrypted));
      setVaultPassphrase('');
      setConfirmVaultPassphrase('');
      setError(null);
      setSaving(false);
    }
  }, [isOpen, security]);

  if (!isOpen) return null;

  const hasExistingAdminPasscode = Boolean(
    security?.adminPasscodeHash && security?.adminPasscodeSalt
  );
  const wasEncrypted = Boolean(security?.isEncrypted);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (adminLockEnabled && !hasExistingAdminPasscode && adminPasscode.trim().length > 0 && adminPasscode.trim().length < 4) {
      setError('Admin passcode must be at least 4 characters (or leave empty to unlock via GitHub PAT only).');
      return;
    }

    if (adminLockEnabled && adminPasscode.trim().length > 0 && adminPasscode.trim().length < 4) {
      setError('Admin passcode must be at least 4 characters.');
      return;
    }

    if (isEncrypted) {
      const needsNewPassphrase = !wasEncrypted || !hasActiveVaultPassphrase || vaultPassphrase.length > 0;
      if (needsNewPassphrase) {
        if (vaultPassphrase.length < 4) {
          setError('Access passphrase must be at least 4 characters.');
          return;
        }
        if (vaultPassphrase !== confirmVaultPassphrase) {
          setError('Access passphrases do not match.');
          return;
        }
      }
    }

    setSaving(true);
    try {
      let adminPasscodeHash = security?.adminPasscodeHash;
      let adminPasscodeSalt = security?.adminPasscodeSalt;

      if (adminPasscode.trim()) {
        const hashed = await hashPasscode(adminPasscode.trim());
        adminPasscodeHash = hashed.hash;
        adminPasscodeSalt = hashed.salt;
      } else if (!adminLockEnabled) {
        adminPasscodeHash = undefined;
        adminPasscodeSalt = undefined;
      }

      const nextSecurity: GitMarkSecurityConfig = {
        adminLockEnabled,
        adminPasscodeHash,
        adminPasscodeSalt,
        isEncrypted,
      };

      onSaveSecurity(
        nextSecurity,
        isEncrypted && vaultPassphrase ? vaultPassphrase : undefined
      );
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update security settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-750 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-500" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
              Security &amp; Privacy
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-dark-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* 1. Admin-only CRUD Lock */}
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={adminLockEnabled}
                onChange={(e) => setAdminLockEnabled(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
              />
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-blue-500" />
                  <span>Admin-Only CRUD Lock</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-dark-400 leading-relaxed">
                  Visitors can only browse in read-only mode. Adding, editing, deleting, star
                  importing, settings, and committing are locked until unlocked by Admin Passcode or
                  your GitHub write PAT.
                </p>
              </div>
            </label>

            {adminLockEnabled && (
              <div className="pl-6 space-y-1.5">
                <label className="block font-medium text-slate-600 dark:text-dark-300">
                  {hasExistingAdminPasscode ? 'Change Admin Passcode (optional)' : 'Set Admin Passcode (recommended)'}
                </label>
                <input
                  type="password"
                  value={adminPasscode}
                  onChange={(e) => setAdminPasscode(e.target.value)}
                  placeholder={
                    hasExistingAdminPasscode
                      ? 'Leave blank to keep current passcode'
                      : 'Min 4 characters (or leave blank for PAT-only)'
                  }
                  className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono"
                />
                <p className="text-[10px] text-slate-400 dark:text-dark-500">
                  Stored as a salted PBKDF2-SHA256 hash in your config — never in plaintext.
                </p>
              </div>
            )}
          </div>

          {/* 2. Private Encrypted Vault */}
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isEncrypted}
                onChange={(e) => setIsEncrypted(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
              />
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Private Encrypted Vault (Share-Only Access)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-dark-400 leading-relaxed">
                  Encrypts all repositories, categories, directories, tags, and personal projects
                  using AES-256-GCM before committing. Nobody can view your list unless you share
                  the Access Passphrase.
                </p>
              </div>
            </label>

            {isEncrypted && (
              <div className="pl-6 space-y-2.5">
                <div>
                  <label className="block font-medium text-slate-600 dark:text-dark-300 mb-1">
                    {wasEncrypted && hasActiveVaultPassphrase
                      ? 'New Access Passphrase (optional)'
                      : 'Access Passphrase (for viewing & sharing)'}
                  </label>
                  <input
                    type="password"
                    value={vaultPassphrase}
                    onChange={(e) => setVaultPassphrase(e.target.value)}
                    placeholder={
                      wasEncrypted && hasActiveVaultPassphrase
                        ? 'Leave blank to keep current vault passphrase'
                        : 'Min 4 characters...'
                    }
                    className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono"
                  />
                </div>

                {(!wasEncrypted || !hasActiveVaultPassphrase || vaultPassphrase.length > 0) && (
                  <div>
                    <label className="block font-medium text-slate-600 dark:text-dark-300 mb-1">
                      Confirm Access Passphrase
                    </label>
                    <input
                      type="password"
                      value={confirmVaultPassphrase}
                      onChange={(e) => setConfirmVaultPassphrase(e.target.value)}
                      placeholder="Re-enter access passphrase..."
                      className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono"
                    />
                  </div>
                )}

                <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300 flex items-start gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Save and then click <strong>Commit</strong> so your encrypted vault is pushed to
                    GitHub. Keep this passphrase safe — there is no recovery if forgotten.
                  </span>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="p-2.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-dark-750 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-800 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 font-medium hover:bg-slate-800 dark:hover:bg-white disabled:opacity-50 transition-colors"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>Save security</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
