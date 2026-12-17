import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, KeyRound, Github, Loader2, AlertCircle } from 'lucide-react';
import { GitMarkConfig } from '../../types';
import { verifyGitHubWriteAccess, verifyPasscode } from '../../services/cryptoService';
import { GitStorageService } from '../../services/gitStorage';

interface AdminUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GitMarkConfig;
  onUnlockSuccess: () => void;
}

export const AdminUnlockModal: React.FC<AdminUnlockModalProps> = ({
  isOpen,
  onClose,
  config,
  onUnlockSuccess,
}) => {
  const hasPasscode = Boolean(
    config.security?.adminPasscodeHash && config.security?.adminPasscodeSalt
  );
  const [method, setMethod] = useState<'passcode' | 'token'>(hasPasscode ? 'passcode' : 'token');
  const [passcode, setPasscode] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMethod(hasPasscode ? 'passcode' : 'token');
      setPasscode('');
      setToken(GitStorageService.getGitHubToken());
      setError(null);
      setLoading(false);
    }
  }, [isOpen, hasPasscode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (method === 'passcode') {
        if (!hasPasscode) {
          setError('No Admin Passcode configured. Unlock using your GitHub token.');
          return;
        }
        const valid = await verifyPasscode(
          passcode,
          config.security!.adminPasscodeHash!,
          config.security!.adminPasscodeSalt!
        );
        if (!valid) {
          setError('Incorrect Admin Passcode.');
          return;
        }
        onUnlockSuccess();
        onClose();
      } else {
        const trimmed = token.trim();
        if (!trimmed) {
          setError('Enter your GitHub Personal Access Token.');
          return;
        }
        const hasWrite = await verifyGitHubWriteAccess(config.githubRepo, trimmed);
        if (!hasWrite) {
          setError(
            `Token does not have write/push access to "${config.githubRepo}".`
          );
          return;
        }
        GitStorageService.setGitHubToken(trimmed);
        onUnlockSuccess();
        onClose();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-750 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-500" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
              Unlock Admin Mode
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

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <p className="text-slate-600 dark:text-dark-300 leading-relaxed">
            This GitMark index is read-only for visitors. Verify your identity to add, edit,
            delete, or commit changes.
          </p>

          {hasPasscode && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750">
              <button
                type="button"
                onClick={() => {
                  setMethod('passcode');
                  setError(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors ${
                  method === 'passcode'
                    ? 'bg-white dark:bg-dark-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-dark-400'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Admin Passcode</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMethod('token');
                  setError(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md font-medium transition-colors ${
                  method === 'token'
                    ? 'bg-white dark:bg-dark-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-dark-400'
                }`}
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub Token</span>
              </button>
            </div>
          )}

          {method === 'passcode' ? (
            <div>
              <label className="block font-medium text-slate-700 dark:text-dark-300 mb-1">
                Admin passcode
              </label>
              <input
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter admin passcode..."
                required
                autoFocus
                className="w-full px-3 py-2 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono"
              />
            </div>
          ) : (
            <div>
              <label className="block font-medium text-slate-700 dark:text-dark-300 mb-1">
                GitHub PAT (must have push access to <span className="font-mono">{config.githubRepo}</span>)
              </label>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="github_pat_... or ghp_..."
                required
                autoFocus
                className="w-full px-3 py-2 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono"
              />
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-dark-750 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-800 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium disabled:opacity-50 transition-colors"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>Unlock Admin</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
