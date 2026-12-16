import React from 'react';
import {
  ArrowRight,
  GitFork,
  FolderTree,
  Briefcase,
  Sparkles,
  UploadCloud,
  Palette,
  FileDown,
  Sun,
  Moon,
  ShieldCheck,
  Terminal,
  Settings,
  Github,
} from 'lucide-react';
import { GitMarkConfig } from '../../types';

interface LandingPageProps {
  config: GitMarkConfig;
  repoCount: number;
  categoryCount: number;
  projectCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  onEnterWorkspace: (openSettings?: boolean) => void;
}

const DEFAULT_UPSTREAM_REPO = 'devangpradhan/GitMark';

export const LandingPage: React.FC<LandingPageProps> = ({
  config,
  repoCount,
  categoryCount,
  projectCount,
  isDark,
  onToggleTheme,
  onEnterWorkspace,
}) => {
  const repoSlug =
    config.githubRepo && config.githubRepo !== 'username/gitmark'
      ? config.githubRepo
      : DEFAULT_UPSTREAM_REPO;

  const githubUrl = `https://github.com/${repoSlug}`;
  const forkUrl = `https://github.com/${repoSlug}/fork`;
  const siteTitle = config.siteTitle || 'GitMark';

  const features = [
    {
      icon: FolderTree,
      title: 'Nested Categories & Directories',
      description:
        'Organize starred repositories into clean top-level categories and sub-directories instead of flat GitHub star lists.',
    },
    {
      icon: Briefcase,
      title: 'Personal Projects Tagging',
      description:
        'Maintain your own project list, link any library to one or multiple projects, and add repos straight inside a project.',
    },
    {
      icon: Sparkles,
      title: 'GitHub API & Star Importer',
      description:
        'Auto-fetch stars, forks, licenses, topics, and avatars — or bulk-import your existing GitHub stars with pagination.',
    },
    {
      icon: UploadCloud,
      title: 'Zero-Backend Git Storage',
      description:
        'Your GitHub repository is the database. Edit in Admin mode and push commits directly to data/gitmark.json.',
    },
    {
      icon: Palette,
      title: 'Theme & Custom CSS Studio',
      description:
        'Switch between Dark, Light, System, or build custom color palettes, typography, border radius, and live CSS rules.',
    },
    {
      icon: FileDown,
      title: 'Markdown & JSON Export',
      description:
        'Generate a formatted README.md awesome-list grouped by directories and projects, or export/restore full JSON backups.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Fork & Enable Pages',
      detail:
        'Fork the repository to your GitHub account, open Settings → Pages, and set Source to GitHub Actions. Your site deploys automatically for free.',
    },
    {
      step: '02',
      title: 'Connect a Fine-Grained PAT',
      detail:
        'Create a Fine-Grained Personal Access Token scoped only to your forked repo with Contents: Read and write, then paste it in Settings (stored only in your browser).',
    },
    {
      step: '03',
      title: 'Curate & Commit Anywhere',
      detail:
        'Bookmark repos, link personal projects, optionally turn off "Show landing page" in Settings, and click Commit to update your live site.',
    },
  ];

  return (
    <div className="gl-app min-h-screen flex flex-col bg-slate-50 dark:bg-dark-950 text-slate-900 dark:text-dark-200 bg-radial-glow transition-colors">
      {/* Top Navigation */}
      <header className="gl-navbar sticky top-0 z-30 border-b border-slate-200 dark:border-dark-750 bg-white/90 dark:bg-dark-900/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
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
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
              Open Source • MIT
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="p-1.5 rounded-md text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
              title="Toggle light/dark theme"
              aria-label="Toggle light/dark theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-700 dark:text-dark-300 hover:bg-slate-100 dark:hover:bg-dark-800 border border-slate-200 dark:border-dark-700 transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>

            <button
              type="button"
              onClick={() => onEnterWorkspace(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Zero-Backend • Free on GitHub Pages • Fork &amp; Own</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                Your Git-backed bookmark manager for GitHub repositories.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 dark:text-dark-300 leading-relaxed max-w-2xl">
                Stop losing great libraries inside flat GitHub Stars. Organize repositories into
                nested directories, tag them with your personal projects, write notes, and commit
                directly to <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-dark-800">{config.dataFile}</code> — completely free forever.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace(false)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-colors"
                >
                  <span>Try Live Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <a
                  href={forkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-white dark:bg-dark-850 hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-900 dark:text-white border border-slate-200 dark:border-dark-700 transition-colors"
                >
                  <GitFork className="w-4 h-4 text-blue-500" />
                  <span>Fork &amp; Deploy Free</span>
                </a>

                <button
                  type="button"
                  onClick={() => onEnterWorkspace(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-medium text-slate-600 dark:text-dark-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-dark-850 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Already forked? Configure</span>
                </button>
              </div>

              {/* Metrics Strip */}
              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-dark-400 font-mono">
                <span>
                  <strong className="text-slate-900 dark:text-white">{repoCount}</strong> sample repos
                </span>
                <span>
                  <strong className="text-slate-900 dark:text-white">{categoryCount}</strong> categories
                </span>
                <span>
                  <strong className="text-slate-900 dark:text-white">{projectCount}</strong> projects
                </span>
                <span>100% static client-side</span>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 dark:border-dark-750 bg-white dark:bg-dark-900 p-4 sm:p-5 shadow-xl space-y-4">
                <div className="rounded-xl overflow-hidden bg-dark-950 border border-slate-200 dark:border-dark-800 flex items-center justify-center p-3">
                  <img
                    src="./images/heroimg.png"
                    alt="GitMark Mascot"
                    className="w-full max-w-[280px] h-auto rounded-lg object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-lg bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 font-mono text-[11px] text-slate-600 dark:text-dark-300">
                  <div className="flex items-center gap-2 truncate">
                    <Terminal className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span className="truncate">{config.dataFile} → GitHub Pages</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] shrink-0">
                    $0/mo
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Full Banner Showcase */}
          <div className="mt-10 sm:mt-14 rounded-2xl overflow-hidden border border-slate-200 dark:border-dark-750 shadow-lg bg-white dark:bg-dark-900">
            <img
              src="./images/Banner.png"
              alt="GitMark Overview Banner"
              className="w-full h-auto block object-cover"
            />
          </div>
        </section>

        {/* Features Grid */}
        <section className="border-t border-slate-200 dark:border-dark-800 bg-white/60 dark:bg-dark-900/40 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold">
                Built for developers
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Everything you need to curate your tech stack
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-dark-400">
                Browse in fast Reader mode or toggle Admin mode to manage bookmarks, projects, and themes right in your browser.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-slate-200 dark:border-dark-750 bg-white dark:bg-dark-850 p-5 space-y-2.5 shadow-sm"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-dark-300 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3-Step Fork & Self-Host Guide */}
        <section className="border-t border-slate-200 dark:border-dark-800 py-12 sm:py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold">
                Free Forever
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Fork once, run your own GitMark in 2 minutes
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-dark-400">
                No sign-ups, no subscriptions, and no vendor lock-in. Every forked repository automatically configures itself for GitHub Pages.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {steps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border border-slate-200 dark:border-dark-750 bg-white dark:bg-dark-850 p-5 space-y-2.5"
                >
                  <span className="inline-block font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-dark-800 text-blue-600 dark:text-blue-400">
                    STEP {item.step}
                  </span>
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-dark-300 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom Callout */}
            <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 dark:bg-blue-500/10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                  Ready to organize your GitHub stars?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-dark-300">
                  Explore the live interactive demo right now or fork {repoSlug} to launch your own copy.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onEnterWorkspace(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                >
                  <span>Open Live Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <a
                  href={forkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-white dark:bg-dark-900 hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-900 dark:text-white border border-slate-200 dark:border-dark-700 transition-colors"
                >
                  <GitFork className="w-3.5 h-3.5" />
                  <span>Fork on GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="gl-footer border-t border-slate-200 dark:border-dark-800 py-4 px-6 text-center text-[11px] text-slate-500 dark:text-dark-500 bg-white dark:bg-dark-950">
        {siteTitle} — Open-source Git-backed repository bookmark manager (MIT License).
      </footer>
    </div>
  );
};
