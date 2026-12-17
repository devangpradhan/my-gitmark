import React, { useState, useEffect } from 'react';
import {
  X,
  Key,
  Github,
  Database,
  Check,
  RefreshCw,
  RotateCcw,
  AlertCircle,
  Loader2,
  Palette,
  Shield,
} from 'lucide-react';
import { GitMarkConfig, GitMarkData } from '../../types';
import { GitStorageService } from '../../services/gitStorage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GitMarkConfig;
  hasUncommittedChanges: boolean;
  onSaveConfig: (newConfig: GitMarkConfig) => void;
  onSyncFromGitHub: (syncedData: GitMarkData) => void;
  onDiscardChanges: () => void;
  onOpenThemeModal?: () => void;
  onOpenSecurityModal?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  hasUncommittedChanges,
  onSaveConfig,
  onSyncFromGitHub,
  onDiscardChanges,
  onOpenThemeModal,
  onOpenSecurityModal,
}) => {
  const [token, setToken] = useState(GitStorageService.getGitHubToken());
  const [siteTitle, setSiteTitle] = useState(config.siteTitle);
  const [siteDescription, setSiteDescription] = useState(config.siteDescription);
  const [githubRepo, setGithubRepo] = useState(config.githubRepo);
  const [githubBranch, setGithubBranch] = useState(config.githubBranch);
  const [dataFile, setDataFile] = useState(config.dataFile);
  const [authorName, setAuthorName] = useState(config.authorName);
  const [showLandingPage, setShowLandingPage] = useState(config.showLandingPage !== false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setToken(GitStorageService.getGitHubToken());
      setSiteTitle(config.siteTitle);
      setSiteDescription(config.siteDescription);
      setGithubRepo(config.githubRepo);
      setGithubBranch(config.githubBranch);
      setDataFile(config.dataFile);
      setAuthorName(config.authorName);
      setShowLandingPage(config.showLandingPage !== false);
      setSavedSuccess(false);
      setError(null);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const buildCurrentConfig = (): GitMarkConfig => ({
    ...config,
    siteTitle: siteTitle.trim() || 'GitMark',
    siteDescription: siteDescription.trim(),
    githubRepo: githubRepo.trim(),
    githubBranch: githubBranch.trim() || 'main',
    dataFile: dataFile.trim() || 'data/gitmark.json',
    authorName: authorName.trim(),
    showLandingPage,
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedRepo = githubRepo.trim();
    const repoParts = trimmedRepo.split('/').filter(Boolean);
    if (repoParts.length !== 2) {
      setError('Repository must be formatted as "owner/repo".');
      return;
    }

    GitStorageService.setGitHubToken(token);
    onSaveConfig(buildCurrentConfig());
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 500);
  };

  const handlePullFromGitHub = async () => {
    setSyncing(true);
    setError(null);
    try {
      GitStorageService.setGitHubToken(token);
      const synced = await GitStorageService.fetchFromGitHub(buildCurrentConfig());
      onSyncFromGitHub(synced);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to pull from GitHub.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-750 flex items-center justify-between">
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
            Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-dark-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-3.5 text-xs">
          
          {/* GitHub Token */}
          <div className="p-3 rounded-md bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-white">
                <Key className="w-3.5 h-3.5 text-amber-500" />
                <span>GitHub personal access token</span>
              </div>
              {token && (
                <button
                  type="button"
                  onClick={() => setToken('')}
                  className="text-[11px] text-rose-500 hover:underline"
                >
                  Clear token
                </button>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-dark-400">
              Recommended: use a Fine-Grained PAT scoped only to this repo with <span className="font-mono">Contents: Read and write</span>. Stored in browser localStorage only.
            </p>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="github_pat_... or ghp_..."
              className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono text-xs"
            />
          </div>

          {/* Repo & branch */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1 flex items-center gap-1">
                <Github className="w-3 h-3" />
                Repository
              </label>
              <input
                type="text"
                value={githubRepo}
                onChange={(e) => setGithubRepo(e.target.value)}
                placeholder="owner/gitmark"
                required
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                Branch
              </label>
              <input
                type="text"
                value={githubBranch}
                onChange={(e) => setGithubBranch(e.target.value)}
                placeholder="main"
                required
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1 flex items-center gap-1">
              <Database className="w-3 h-3" />
              Data file path
            </label>
            <input
              type="text"
              value={dataFile}
              onChange={(e) => setDataFile(e.target.value)}
              placeholder="data/gitmark.json"
              required
              className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono text-xs"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
              Site title
            </label>
            <input
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              required
              className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
              Site description
            </label>
            <textarea
              rows={2}
              value={siteDescription}
              onChange={(e) => setSiteDescription(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
              Author name
            </label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <label className="p-3 rounded-md bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={showLandingPage}
              onChange={(e) => setShowLandingPage(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
            />
            <div className="space-y-0.5">
              <div className="font-medium text-slate-900 dark:text-white">
                Show landing page to first-time visitors
              </div>
              <p className="text-[11px] text-slate-500 dark:text-dark-400">
                Keep enabled for an open-source showcase, or uncheck after forking to open straight into your bookmark index.
              </p>
            </div>
          </label>

          {onOpenThemeModal && (
            <div className="p-3 rounded-md bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-white">
                  <Palette className="w-3.5 h-3.5 text-blue-500" />
                  <span>Appearance & Custom CSS</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-dark-400 mt-0.5">
                  Active theme:{' '}
                  <span className="font-mono">
                    {config.theme === 'custom'
                      ? config.customTheme?.name || 'Custom'
                      : config.theme}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenThemeModal();
                }}
                className="px-2.5 py-1.5 rounded-md bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-medium transition-colors shrink-0"
              >
                Customize theme
              </button>
            </div>
          )}

          {onOpenSecurityModal && (
            <div className="p-3 rounded-md bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-white">
                  <Shield className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Security &amp; Privacy</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-dark-400 mt-0.5">
                  Admin lock: <span className="font-mono">{config.security?.adminLockEnabled ? 'On' : 'Off'}</span> ·
                  Vault: <span className="font-mono">{config.security?.isEncrypted ? 'Encrypted' : 'Public'}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSecurityModal();
                }}
                className="px-2.5 py-1.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-medium transition-colors shrink-0"
              >
                Configure
              </button>
            </div>
          )}

          {/* Sync Actions */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePullFromGitHub}
              disabled={syncing}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-800 hover:bg-slate-200 dark:hover:bg-dark-750 text-slate-700 dark:text-dark-200 font-medium transition-colors disabled:opacity-50"
            >
              {syncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>Pull latest from GitHub</span>
            </button>

            {hasUncommittedChanges && (
              <button
                type="button"
                onClick={() => {
                  onDiscardChanges();
                  onClose();
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-medium transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Discard local edits</span>
              </button>
            )}
          </div>

          {error && (
            <div className="p-2.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Footer */}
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
              className="flex items-center gap-1 px-4 py-1.5 rounded-md bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 font-medium hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Saved</span>
                </>
              ) : (
                <span>Save settings</span>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
