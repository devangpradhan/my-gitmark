import React from 'react';
import {
  UploadCloud,
  FileDown,
  Settings,
  Sun,
  Moon,
  Palette,
  Search,
  Lock,
  Unlock,
  Download,
  Menu,
  Shield,
} from 'lucide-react';

import { ThemeMode } from '../../types';

interface NavbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement>;
  isCmsMode: boolean;
  setIsCmsMode: (val: boolean) => void;
  onOpenStarImporter: () => void;
  onOpenCommit: () => void;
  onOpenExport: () => void;
  onOpenSettings: () => void;
  onOpenSecurity?: () => void;
  onOpenThemeModal: () => void;
  onOpenLanding?: () => void;
  onToggleMobileSidebar?: () => void;
  isAdminLocked?: boolean;
  adminLockEnabled?: boolean;
  onLockSession?: () => void;
  isDark: boolean;
  themeMode: ThemeMode;
  toggleTheme: () => void;
  hasUncommittedChanges: boolean;
  repoCount: number;
  siteTitle?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  setSearchQuery,
  searchInputRef,
  isCmsMode,
  setIsCmsMode,
  onOpenStarImporter,
  onOpenCommit,
  onOpenExport,
  onOpenSettings,
  onOpenSecurity,
  onOpenThemeModal,
  onOpenLanding,
  onToggleMobileSidebar,
  isAdminLocked = false,
  adminLockEnabled = false,
  onLockSession,
  isDark,
  themeMode,
  toggleTheme,
  hasUncommittedChanges,
  repoCount,
  siteTitle = 'GitMark',
}) => {
  return (
    <header className="gl-navbar sticky top-0 z-30 border-b border-slate-200 dark:border-dark-750 bg-white/90 dark:bg-dark-900/90 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {onToggleMobileSidebar && (
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              className="md:hidden p-1.5 rounded-md text-slate-600 dark:text-dark-300 hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
              aria-label="Toggle navigation sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          {onOpenLanding ? (
            <button
              type="button"
              onClick={onOpenLanding}
              className="flex items-center gap-2.5 text-left group"
              title="Back to overview page"
            >
              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-dark-800 border border-slate-300 dark:border-dark-700 flex items-center justify-center overflow-hidden shadow-sm group-hover:border-blue-500/50 transition-colors">
                <img
                  src="./favico/apple-touch-icon.png"
                  alt={siteTitle}
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-sm text-slate-900 dark:text-white tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {siteTitle}
                </span>
                <span className="hidden sm:inline text-xs font-mono text-slate-500 dark:text-dark-400">
                  {repoCount} repos
                </span>
              </div>
            </button>
          ) : (
            <>
              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-dark-800 border border-slate-300 dark:border-dark-700 flex items-center justify-center overflow-hidden shadow-sm">
                <img
                  src="./favico/apple-touch-icon.png"
                  alt={siteTitle}
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-sm text-slate-900 dark:text-white tracking-tight">
                  {siteTitle}
                </span>
                <span className="hidden sm:inline text-xs font-mono text-slate-500 dark:text-dark-400">
                  {repoCount} repos
                </span>
              </div>
            </>
          )}
        </div>

        {/* Center: Command Search Input */}
        <div className="flex-1 max-w-sm mx-1 sm:mx-4 relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-500 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                if (searchQuery) {
                  setSearchQuery('');
                } else {
                  e.currentTarget.blur();
                }
              }
            }}
            placeholder="Search repositories, tags, languages..."
            aria-label="Search repositories"
            className="w-full pl-8 pr-8 py-1.5 text-xs rounded-md bg-slate-100 dark:bg-dark-850 text-slate-900 dark:text-dark-200 border border-slate-200 dark:border-dark-750 placeholder-slate-400 dark:placeholder-dark-500 focus:outline-none focus:border-dark-600 focus:ring-1 focus:ring-dark-600 transition-all font-mono"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-dark-300"
            >
              ✕
            </button>
          ) : (
            <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 dark:text-dark-500 bg-slate-200 dark:bg-dark-750 rounded border border-slate-300 dark:border-dark-700 pointer-events-none">
              /
            </kbd>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          
          {/* Segmented Mode Control */}
          <button
            type="button"
            onClick={() => setIsCmsMode(!isCmsMode)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              isCmsMode
                ? 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400'
                : 'bg-slate-100 dark:bg-dark-800 border-slate-200 dark:border-dark-700 text-slate-600 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title={isAdminLocked ? 'Unlock Admin mode' : isCmsMode ? 'Switch to Reader mode' : 'Switch to Admin mode'}
          >
            {isCmsMode ? (
              <>
                <Unlock className="w-3 h-3" />
                <span className="hidden sm:inline">Admin</span>
              </>
            ) : (
              <>
                <Lock className="w-3 h-3" />
                <span className="hidden sm:inline">{isAdminLocked ? 'Read-Only' : 'Reader'}</span>
              </>
            )}
          </button>

          {adminLockEnabled && !isAdminLocked && onLockSession && (
            <button
              type="button"
              onClick={onLockSession}
              className="p-1.5 rounded-md text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 transition-colors"
              title="Lock Admin & Vault"
              aria-label="Lock Admin and Vault"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}

          {isCmsMode && (
            <>
              <button
                type="button"
                onClick={onOpenStarImporter}
                className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-slate-700 dark:text-dark-300 hover:bg-slate-100 dark:hover:bg-dark-800 border border-slate-200 dark:border-dark-700 transition-colors"
                title="Import GitHub stars"
                aria-label="Import GitHub stars"
              >
                <Download className="w-3 h-3" />
                <span className="hidden md:inline">Import stars</span>
              </button>

              <button
                type="button"
                onClick={onOpenCommit}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  hasUncommittedChanges
                    ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                    : 'text-slate-700 dark:text-dark-300 hover:bg-slate-100 dark:hover:bg-dark-800 border-slate-200 dark:border-dark-700'
                }`}
                title="Commit data to GitHub"
              >
                <UploadCloud className="w-3 h-3" />
                <span className="hidden sm:inline">Commit</span>
              </button>
            </>
          )}

          {/* Export */}
          <button
            type="button"
            onClick={onOpenExport}
            className="p-1.5 rounded-md text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
            title="Export to Markdown or JSON"
            aria-label="Export to Markdown or JSON"
          >
            <FileDown className="w-3.5 h-3.5" />
          </button>

          {/* Security & Privacy */}
          {onOpenSecurity && !isAdminLocked && (
            <button
              type="button"
              onClick={onOpenSecurity}
              className={`p-1.5 rounded-md transition-colors ${
                adminLockEnabled
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'
                  : 'text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-800'
              }`}
              title="Security & Privacy"
              aria-label="Security and Privacy"
            >
              <Shield className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Settings */}
          {!isAdminLocked && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="p-1.5 rounded-md text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
              title="Settings"
              aria-label="Settings"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Custom Theme & CSS Studio */}
          {!isAdminLocked && (
            <button
              type="button"
              onClick={onOpenThemeModal}
              className={`p-1.5 rounded-md transition-colors ${
                themeMode === 'custom'
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20'
                  : 'text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-800'
              }`}
              title="Customize theme & custom CSS"
              aria-label="Customize theme and custom CSS"
            >
              <Palette className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Theme quick toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded-md text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
            title="Toggle light/dark theme"
            aria-label="Toggle light/dark theme"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>

        </div>
      </div>
    </header>
  );
};
