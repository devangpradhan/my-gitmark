import React, { useState } from 'react';
import { Lock, KeyRound, Eye, EyeOff, Loader2, AlertCircle, Sun, Moon, Shield } from 'lucide-react';
import { GitMarkData } from '../../types';
import { decryptVault, VaultContent } from '../../services/cryptoService';

interface VaultUnlockScreenProps {
  data: GitMarkData;
  isDark: boolean;
  onToggleTheme: () => void;
  onUnlockVault: (content: VaultContent, passphrase: string) => void;
  onOpenLanding?: () => void;
}

export const VaultUnlockScreen: React.FC<VaultUnlockScreenProps> = ({
  data,
  isDark,
  onToggleTheme,
  onUnlockVault,
  onOpenLanding,
}) => {
  const [passphrase, setPassphrase] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const siteTitle = data.config.siteTitle || 'GitMark';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data.encryptedVault) return;

    setLoading(true);
    setError(null);
    try {
      const content = await decryptVault(data.encryptedVault, passphrase);
      onUnlockVault(content, passphrase);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Incorrect access passphrase.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gl-app min-h-screen flex flex-col bg-slate-50 dark:bg-dark-950 text-slate-900 dark:text-dark-200 bg-radial-glow transition-colors">
      <header className="gl-navbar border-b border-slate-200 dark:border-dark-750 bg-white/90 dark:bg-dark-900/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-dark-800 border border-slate-300 dark:border-dark-700 flex items-center justify-center overflow-hidden shadow-sm">
              <img
                src="./favico/apple-touch-icon.png"
                alt={siteTitle}
                className="w-6 h-6 object-contain"
              />
            </div>
            <span className="font-semibold text-sm text-slate-900 dark:text-white tracking-tight">
              {siteTitle}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Lock className="w-2.5 h-2.5" />
              Encrypted
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onOpenLanding && (
              <button
                type="button"
                onClick={onOpenLanding}
                className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-dark-300 hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
              >
                Overview
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-1.5 rounded-md text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
              title="Toggle light/dark theme"
              aria-label="Toggle light/dark theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-dark-750 bg-white dark:bg-dark-900 p-6 sm:p-7 shadow-2xl space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h1 className="text-base font-semibold text-slate-900 dark:text-white">
                Private Bookmark Vault
              </h1>
              <p className="text-xs text-slate-600 dark:text-dark-400 leading-relaxed">
                This repository index is protected with AES-256-GCM encryption. Enter the access
                passphrase shared by the owner to view it in read-only mode.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-medium text-slate-700 dark:text-dark-300 mb-1.5">
                Access passphrase
              </label>
              <div className="relative">
                <KeyRound className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  placeholder="Enter access passphrase..."
                  required
                  autoFocus
                  className="w-full pl-8 pr-9 py-2 rounded-lg bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-dark-200"
                  aria-label={showPass ? 'Hide passphrase' : 'Show passphrase'}
                >
                  {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !passphrase}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
              <span>Unlock &amp; View List</span>
            </button>
          </form>

          <p className="text-[11px] text-center text-slate-400 dark:text-dark-500">
            Decryption happens 100% locally in your browser. Nothing is sent to any server.
          </p>
        </div>
      </main>
    </div>
  );
};
