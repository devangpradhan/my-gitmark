import React, { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import {
  Plus,
  ArrowUpDown,
  BookMarked,
  UploadCloud,
  AlertTriangle,
  Briefcase,
  ExternalLink,
} from 'lucide-react';
import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/directories/Sidebar';
import { RepoCard } from './components/repos/RepoCard';
import { RepoModal } from './components/repos/RepoModal';
import { StarImporterModal } from './components/repos/StarImporterModal';
import { CommitModal } from './components/cms/CommitModal';
import { SettingsModal } from './components/cms/SettingsModal';
import { ThemeModal } from './components/cms/ThemeModal';
import { ExportModal } from './components/export/ExportModal';
import { CategoryModal } from './components/directories/CategoryModal';
import { ProjectModal } from './components/projects/ProjectModal';
import { LandingPage } from './components/landing/LandingPage';
import { VaultUnlockScreen } from './components/security/VaultUnlockScreen';
import { AdminUnlockModal } from './components/security/AdminUnlockModal';
import { SecurityModal } from './components/security/SecurityModal';
import { GitStorageService, isEncryptedLockedData } from './services/gitStorage';
import { VaultContent } from './services/cryptoService';
import {
  applyThemeToDocument,
  clearViewerThemeOverride,
  loadViewerThemeOverride,
  resolveEffectiveTheme,
  saveViewerThemeOverride,
  ViewerThemePreference,
} from './services/themeService';
import {
  RepoBookmark,
  Category,
  Directory,
  Project,
  GitMarkConfig,
  GitMarkData,
  GitMarkSecurityConfig,
  CustomThemeConfig,
  ThemeMode,
} from './types';

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export const App: React.FC = () => {
  const [data, setData] = useState<GitMarkData>(() => GitStorageService.loadData());
  const [hasUncommittedChanges, setHasUncommittedChanges] = useState<boolean>(() =>
    GitStorageService.hasUncommittedChanges()
  );

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDirectory, setSelectedDirectory] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [sortBy, setSortBy] = useState<'stars' | 'name' | 'rating' | 'updated'>('stars');

  // UI Modes & Security
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() =>
    GitStorageService.isAdminSessionUnlocked()
  );
  const [vaultPassphrase, setVaultPassphrase] = useState<string | null>(null);
  const [isCmsMode, setIsCmsMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const initial = GitStorageService.loadData();
    if (initial.config.security?.adminLockEnabled && !GitStorageService.isAdminSessionUnlocked()) {
      return false;
    }
    const isLocal =
      window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    return Boolean(GitStorageService.getGitHubToken()) || isLocal;
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [viewerThemeOverride, setViewerThemeOverride] = useState<ViewerThemePreference | null>(() =>
    loadViewerThemeOverride()
  );
  const [themePreview, setThemePreview] = useState<ViewerThemePreference | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [showLanding, setShowLanding] = useState<boolean>(() =>
    GitStorageService.shouldShowLandingInitially(data.config)
  );

  // Modals
  const [isRepoModalOpen, setIsRepoModalOpen] = useState(false);
  const [editingRepo, setEditingRepo] = useState<RepoBookmark | null>(null);
  const [isStarImporterOpen, setIsStarImporterOpen] = useState(false);
  const [isCommitModalOpen, setIsCommitModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryModalIsFolder, setCategoryModalIsFolder] = useState(false);
  const [categoryModalTargetCat, setCategoryModalTargetCat] = useState<string | undefined>(undefined);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingDirectory, setEditingDirectory] = useState<Directory | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isAdminUnlockModalOpen, setIsAdminUnlockModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);

  const adminLockEnabled = Boolean(data.config.security?.adminLockEnabled);
  const isAdminLocked = adminLockEnabled && !isAdminUnlocked;
  const effectiveCmsMode = isCmsMode && !isAdminLocked;
  const isVaultLocked = isEncryptedLockedData(data);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const persistedThemeSource: ViewerThemePreference = useMemo(
    () =>
      viewerThemeOverride ?? {
        theme: data.config.theme || 'dark',
        customTheme: data.config.customTheme,
      },
    [viewerThemeOverride, data.config.theme, data.config.customTheme]
  );

  const activeThemeSource = themePreview ?? persistedThemeSource;
  const resolvedTheme = useMemo(
    () => resolveEffectiveTheme(activeThemeSource, systemPrefersDark),
    [activeThemeSource, systemPrefersDark]
  );
  const isDark = resolvedTheme.effectiveColorMode === 'dark';

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useLayoutEffect(() => {
    applyThemeToDocument(activeThemeSource, systemPrefersDark);
  }, [activeThemeSource, systemPrefersDark]);

  useEffect(() => {
    document.title = data.config.siteTitle
      ? `${data.config.siteTitle} - Open source repository bookmark manager`
      : 'GitMark';
  }, [data.config.siteTitle]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const updateData = (newData: GitMarkData, markDirty: boolean = true) => {
    setData(newData);
    GitStorageService.saveDataLocally(newData, markDirty);
    setHasUncommittedChanges(markDirty);
  };

  const repoCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    data.repos.forEach((r) => {
      counts[r.categoryId] = (counts[r.categoryId] || 0) + 1;
    });
    return counts;
  }, [data.repos]);

  const repoCountByDirectory = useMemo(() => {
    const counts: Record<string, number> = {};
    data.repos.forEach((r) => {
      if (r.directoryId) {
        counts[r.directoryId] = (counts[r.directoryId] || 0) + 1;
      }
    });
    return counts;
  }, [data.repos]);

  const repoCountByProject = useMemo(() => {
    const counts: Record<string, number> = {};
    data.repos.forEach((r) => {
      (r.projectIds || []).forEach((pid) => {
        counts[pid] = (counts[pid] || 0) + 1;
      });
    });
    return counts;
  }, [data.repos]);

  const existingRepoIds = useMemo(() => {
    return new Set(data.repos.map((r) => r.id));
  }, [data.repos]);

  const filteredRepos = useMemo(() => {
    let list = [...data.repos];

    if (selectedCategory) {
      list = list.filter((r) => r.categoryId === selectedCategory);
    }

    if (selectedDirectory) {
      list = list.filter((r) => r.directoryId === selectedDirectory);
    }

    if (selectedProject) {
      list = list.filter((r) => (r.projectIds || []).includes(selectedProject));
    }

    if (selectedTag) {
      list = list.filter((r) => r.tags && r.tags.includes(selectedTag));
    }

    if (selectedStatus) {
      list = list.filter((r) => r.status === selectedStatus);
    }

    if (onlyPinned) {
      list = list.filter((r) => r.pinned);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const projectNameById = new Map((data.projects || []).map((p) => [p.id, p.name.toLowerCase()]));
      list = list.filter(
        (r) =>
          r.fullName.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.language?.toLowerCase().includes(q) ||
          r.notes?.toLowerCase().includes(q) ||
          r.tags?.some((t) => t.toLowerCase().includes(q.replace(/^#/, ''))) ||
          r.projectIds?.some((pid) => (projectNameById.get(pid) || '').includes(q))
      );
    }

    list.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;

      switch (sortBy) {
        case 'stars':
          return b.stars - a.stars;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'updated':
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        default:
          return 0;
      }
    });

    return list;
  }, [
    data.repos,
    data.projects,
    selectedCategory,
    selectedDirectory,
    selectedProject,
    selectedTag,
    selectedStatus,
    onlyPinned,
    searchQuery,
    sortBy,
  ]);

  const currentCategory = data.categories.find((c) => c.id === selectedCategory);
  const currentDirectory = data.directories.find((d) => d.id === selectedDirectory);
  const currentProject = (data.projects || []).find((p) => p.id === selectedProject);

  const handleSaveRepo = (repo: RepoBookmark) => {
    const exists = data.repos.some((r) => r.id === repo.id);
    const nextRepos = exists
      ? data.repos.map((r) => (r.id === repo.id ? repo : r))
      : [repo, ...data.repos];
    updateData({ ...data, repos: nextRepos });
  };

  const handleDeleteRepo = (repoId: string) => {
    const target = data.repos.find((r) => r.id === repoId);
    setPendingConfirm({
      title: 'Delete repository',
      message: `Remove "${target?.fullName || repoId}" from your bookmark index?`,
      confirmLabel: 'Delete',
      onConfirm: () => {
        const nextRepos = data.repos.filter((r) => r.id !== repoId);
        updateData({ ...data, repos: nextRepos });
        setPendingConfirm(null);
      },
    });
  };

  const handleTogglePin = (repoId: string) => {
    const nextRepos = data.repos.map((r) =>
      r.id === repoId ? { ...r, pinned: !r.pinned } : r
    );
    updateData({ ...data, repos: nextRepos });
  };

  const handleBulkImportStars = (importedRepos: RepoBookmark[]) => {
    const existingIds = new Set(data.repos.map((r) => r.id));
    const uniqueImported = importedRepos
      .filter((r) => !existingIds.has(r.id))
      .map((r) =>
        selectedProject
          ? { ...r, projectIds: Array.from(new Set([...(r.projectIds || []), selectedProject])) }
          : r
      );
    if (uniqueImported.length === 0) return;
    updateData({ ...data, repos: [...uniqueImported, ...data.repos] });
  };

  const handleAddNewTag = (tagName: string) => {
    const tagId = tagName.toLowerCase();
    if (!data.tags.some((t) => t.name.toLowerCase() === tagId)) {
      const newTag = {
        id: tagId,
        name: tagName,
        color: '#3b82f6',
      };
      updateData({ ...data, tags: [...data.tags, newTag] });
    }
  };

  const handleSaveCategory = (cat: Category) => {
    const exists = data.categories.some((c) => c.id === cat.id);
    const nextCategories = exists
      ? data.categories.map((c) => (c.id === cat.id ? cat : c))
      : [...data.categories, cat];
    updateData({ ...data, categories: nextCategories });
  };

  const handleSaveDirectory = (dir: Directory) => {
    const exists = data.directories.some((d) => d.id === dir.id);
    const nextDirectories = exists
      ? data.directories.map((d) => (d.id === dir.id ? dir : d))
      : [...data.directories, dir];
    updateData({ ...data, directories: nextDirectories });
  };

  const handleQuickAddCategory = (name: string): Category => {
    const existingIds = new Set(data.categories.map((c) => c.id));
    const base =
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'category';
    let slug = base;
    let idx = 2;
    while (existingIds.has(slug)) {
      slug = `${base}-${idx}`;
      idx += 1;
    }
    const created: Category = {
      id: slug,
      name: name.trim(),
      slug,
      icon: 'Folder',
      color: '#3b82f6',
      order: data.categories.length + 1,
    };
    updateData({ ...data, categories: [...data.categories, created] });
    return created;
  };

  const handleRenameCategory = (category: Category, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    handleSaveCategory({ ...category, name: trimmed });
  };

  const handleQuickAddDirectory = (name: string, parentCategoryId: string): Directory => {
    const existingIds = new Set(data.directories.map((d) => d.id));
    const base =
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'directory';
    let slug = base;
    let idx = 2;
    while (existingIds.has(slug)) {
      slug = `${base}-${idx}`;
      idx += 1;
    }
    const created: Directory = {
      id: slug,
      name: name.trim(),
      slug,
      categoryId: parentCategoryId,
      icon: 'Folder',
      order: data.directories.filter((d) => d.categoryId === parentCategoryId).length + 1,
    };
    updateData({ ...data, directories: [...data.directories, created] });
    return created;
  };

  const handleRenameDirectory = (directory: Directory, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    handleSaveDirectory({ ...directory, name: trimmed });
  };

  const handleSaveProject = (project: Project, linkedRepoIds: string[]) => {
    const existingProjects = data.projects || [];
    const exists = existingProjects.some((p) => p.id === project.id);
    const nextProjects = exists
      ? existingProjects.map((p) => (p.id === project.id ? project : p))
      : [...existingProjects, project];

    const linkedSet = new Set(linkedRepoIds);
    const nextRepos = data.repos.map((repo) => {
      const currentIds = repo.projectIds || [];
      const hasProject = currentIds.includes(project.id);
      if (linkedSet.has(repo.id) && !hasProject) {
        return { ...repo, projectIds: [...currentIds, project.id] };
      }
      if (!linkedSet.has(repo.id) && hasProject) {
        return { ...repo, projectIds: currentIds.filter((id) => id !== project.id) };
      }
      return repo;
    });

    updateData({
      ...data,
      projects: nextProjects,
      repos: nextRepos,
    });
  };

  const handleQuickAddProject = (projectName: string): Project => {
    const existingProjects = data.projects || [];
    const existingIds = new Set(existingProjects.map((p) => p.id));
    const base = projectName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'project';
    let slug = base;
    let index = 2;
    while (existingIds.has(slug)) {
      slug = `${base}-${index}`;
      index += 1;
    }

    const created: Project = {
      id: slug,
      name: projectName.trim(),
      slug,
      color: '#3b82f6',
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    updateData({ ...data, projects: [...existingProjects, created] });
    return created;
  };

  const handleDeleteProject = (project: Project) => {
    const linkedCount = data.repos.filter((r) => (r.projectIds || []).includes(project.id)).length;
    setPendingConfirm({
      title: 'Delete project',
      message: `Delete "${project.name}"?${
        linkedCount > 0
          ? ` It will be untagged from ${linkedCount} repositor${linkedCount === 1 ? 'y' : 'ies'} (the bookmarked repositories themselves will stay).`
          : ''
      }`,
      confirmLabel: 'Delete project',
      onConfirm: () => {
        const nextProjects = (data.projects || []).filter((p) => p.id !== project.id);
        const nextRepos = data.repos.map((r) =>
          (r.projectIds || []).includes(project.id)
            ? { ...r, projectIds: (r.projectIds || []).filter((id) => id !== project.id) }
            : r
        );
        if (selectedProject === project.id) {
          setSelectedProject(null);
        }
        updateData({
          ...data,
          projects: nextProjects,
          repos: nextRepos,
        });
        setPendingConfirm(null);
      },
    });
  };

  const handleDeleteCategory = (category: Category) => {
    const dirsInCat = data.directories.filter((d) => d.categoryId === category.id).length;
    const reposInCat = data.repos.filter((r) => r.categoryId === category.id).length;

    setPendingConfirm({
      title: 'Delete category',
      message: `Delete "${category.name}"?${
        dirsInCat > 0 || reposInCat > 0
          ? ` This will also remove ${dirsInCat} director${dirsInCat === 1 ? 'y' : 'ies'} and ${reposInCat} repositor${reposInCat === 1 ? 'y' : 'ies'}.`
          : ''
      }`,
      confirmLabel: 'Delete category',
      onConfirm: () => {
        const nextCategories = data.categories.filter((c) => c.id !== category.id);
        const nextDirectories = data.directories.filter((d) => d.categoryId !== category.id);
        const nextRepos = data.repos.filter((r) => r.categoryId !== category.id);
        if (selectedCategory === category.id) {
          setSelectedCategory(null);
          setSelectedDirectory(null);
        }
        updateData({
          ...data,
          categories: nextCategories,
          directories: nextDirectories,
          repos: nextRepos,
        });
        setPendingConfirm(null);
      },
    });
  };

  const handleDeleteDirectory = (directory: Directory) => {
    const reposInDir = data.repos.filter((r) => r.directoryId === directory.id).length;

    setPendingConfirm({
      title: 'Delete directory',
      message: `Delete "${directory.name}"?${
        reposInDir > 0
          ? ` ${reposInDir} repositor${reposInDir === 1 ? 'y' : 'ies'} will remain under the parent category.`
          : ''
      }`,
      confirmLabel: 'Delete directory',
      onConfirm: () => {
        const nextDirectories = data.directories.filter((d) => d.id !== directory.id);
        const nextRepos = data.repos.map((r) =>
          r.directoryId === directory.id ? { ...r, directoryId: '' } : r
        );
        if (selectedDirectory === directory.id) {
          setSelectedDirectory(null);
        }
        updateData({
          ...data,
          directories: nextDirectories,
          repos: nextRepos,
        });
        setPendingConfirm(null);
      },
    });
  };

  const handleSaveConfig = (newConfig: GitMarkConfig) => {
    updateData({ ...data, config: newConfig });
  };

  const handleQuickToggleTheme = () => {
    const nextMode: ThemeMode = isDark ? 'light' : 'dark';
    if (effectiveCmsMode) {
      clearViewerThemeOverride();
      setViewerThemeOverride(null);
      updateData({
        ...data,
        config: {
          ...data.config,
          theme: nextMode,
        },
      });
    } else {
      const nextPref: ViewerThemePreference = {
        theme: nextMode,
        customTheme: persistedThemeSource.customTheme,
      };
      saveViewerThemeOverride(nextPref);
      setViewerThemeOverride(nextPref);
    }
  };

  const handlePreviewTheme = useCallback(
    (theme: ThemeMode, customTheme: CustomThemeConfig) => {
      setThemePreview({ theme, customTheme });
    },
    []
  );

  const handleSaveTheme = (theme: ThemeMode, customTheme: CustomThemeConfig) => {
    setThemePreview(null);
    if (effectiveCmsMode) {
      clearViewerThemeOverride();
      setViewerThemeOverride(null);
      updateData({
        ...data,
        config: {
          ...data.config,
          theme,
          customTheme,
        },
      });
    } else {
      const nextPref: ViewerThemePreference = { theme, customTheme };
      saveViewerThemeOverride(nextPref);
      setViewerThemeOverride(nextPref);
    }
  };

  const handleResetToSiteDefaultTheme = () => {
    setThemePreview(null);
    clearViewerThemeOverride();
    setViewerThemeOverride(null);
  };

  const handleDiscardChanges = () => {
    const resetData = GitStorageService.discardLocalChanges();
    setData(resetData);
    setHasUncommittedChanges(false);
    setVaultPassphrase(null);
  };

  const handleToggleCmsMode = (nextVal: boolean) => {
    if (nextVal && isAdminLocked) {
      setIsAdminUnlockModalOpen(true);
      return;
    }
    setIsCmsMode(nextVal);
  };

  const handleUnlockAdmin = () => {
    GitStorageService.setAdminSessionUnlocked(true);
    setIsAdminUnlocked(true);
    setIsCmsMode(true);
  };

  const handleLockSession = () => {
    setIsCmsMode(false);
    setIsAdminUnlocked(false);
    setVaultPassphrase(null);
    GitStorageService.setAdminSessionUnlocked(false);
    if (data.config.security?.isEncrypted) {
      GitStorageService.clearUnlockedVaultSession();
      setData(GitStorageService.loadData());
    }
  };

  const handleUnlockVault = (content: VaultContent, passphrase: string) => {
    const { encryptedVault: _removed, ...rest } = data;
    const unlocked: GitMarkData = {
      ...rest,
      ...content,
    };
    setVaultPassphrase(passphrase);
    setData(unlocked);
    GitStorageService.saveDataLocally(unlocked, false);
    setHasUncommittedChanges(false);
  };

  const handleSaveSecurity = (nextSecurity: GitMarkSecurityConfig, nextVaultPassphrase?: string) => {
    if (nextSecurity.adminLockEnabled) {
      GitStorageService.setAdminSessionUnlocked(true);
      setIsAdminUnlocked(true);
      setIsCmsMode(true);
    }
    if (nextVaultPassphrase) {
      setVaultPassphrase(nextVaultPassphrase);
    } else if (!nextSecurity.isEncrypted) {
      setVaultPassphrase(null);
    }
    updateData({
      ...data,
      config: {
        ...data.config,
        security: nextSecurity,
      },
    });
  };

  const handleEnterWorkspace = (openSettings: boolean = false) => {
    GitStorageService.setLandingDismissed(true);
    setShowLanding(false);
    if (openSettings) {
      if (isAdminLocked) {
        setIsAdminUnlockModalOpen(true);
      } else {
        setIsCmsMode(true);
        setIsSettingsModalOpen(true);
      }
    }
  };

  if (showLanding) {
    return (
      <LandingPage
        config={data.config}
        repoCount={data.repos.length}
        categoryCount={data.categories.length}
        projectCount={(data.projects || []).length}
        isDark={isDark}
        onToggleTheme={handleQuickToggleTheme}
        onEnterWorkspace={handleEnterWorkspace}
      />
    );
  }

  if (isVaultLocked) {
    return (
      <VaultUnlockScreen
        data={data}
        isDark={isDark}
        onToggleTheme={handleQuickToggleTheme}
        onUnlockVault={handleUnlockVault}
        onOpenLanding={data.config.showLandingPage !== false ? () => setShowLanding(true) : undefined}
      />
    );
  }

  return (
    <div className="gl-app min-h-screen flex flex-col bg-slate-50 dark:bg-dark-950 text-slate-900 dark:text-dark-200 bg-radial-glow transition-colors">
      
      {/* Navigation Bar */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchInputRef={searchInputRef}
        isCmsMode={effectiveCmsMode}
        setIsCmsMode={handleToggleCmsMode}
        onOpenStarImporter={() => setIsStarImporterOpen(true)}
        onOpenCommit={() => setIsCommitModalOpen(true)}
        onOpenExport={() => setIsExportModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenSecurity={() => setIsSecurityModalOpen(true)}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        onOpenLanding={() => setShowLanding(true)}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
        isAdminLocked={isAdminLocked}
        adminLockEnabled={adminLockEnabled}
        onLockSession={handleLockSession}
        isDark={isDark}
        themeMode={resolvedTheme.mode}
        toggleTheme={handleQuickToggleTheme}
        hasUncommittedChanges={hasUncommittedChanges}
        repoCount={data.repos.length}
        siteTitle={data.config.siteTitle}
      />

      {/* Main Workspace */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Sidebar */}
        <Sidebar
          categories={data.categories}
          directories={data.directories}
          projects={data.projects || []}
          tags={data.tags}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedDirectory={selectedDirectory}
          setSelectedDirectory={setSelectedDirectory}
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          selectedTag={selectedTag}
          setSelectedTag={setSelectedTag}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          onlyPinned={onlyPinned}
          setOnlyPinned={setOnlyPinned}
          isCmsMode={effectiveCmsMode}
          onAddCategory={() => {
            setEditingCategory(null);
            setEditingDirectory(null);
            setCategoryModalIsFolder(false);
            setCategoryModalTargetCat(undefined);
            setIsCategoryModalOpen(true);
          }}
          onAddDirectory={(catId) => {
            setEditingCategory(null);
            setEditingDirectory(null);
            setCategoryModalIsFolder(true);
            setCategoryModalTargetCat(catId);
            setIsCategoryModalOpen(true);
          }}
          onEditCategory={(cat) => {
            setEditingCategory(cat);
            setEditingDirectory(null);
            setCategoryModalIsFolder(false);
            setIsCategoryModalOpen(true);
          }}
          onEditDirectory={(dir) => {
            setEditingDirectory(dir);
            setEditingCategory(null);
            setCategoryModalIsFolder(true);
            setCategoryModalTargetCat(dir.categoryId);
            setIsCategoryModalOpen(true);
          }}
          onDeleteCategory={handleDeleteCategory}
          onDeleteDirectory={handleDeleteDirectory}
          onAddProject={() => {
            setEditingProject(null);
            setIsProjectModalOpen(true);
          }}
          onEditProject={(proj) => {
            setEditingProject(proj);
            setIsProjectModalOpen(true);
          }}
          onDeleteProject={handleDeleteProject}
          repoCountByCategory={repoCountByCategory}
          repoCountByDirectory={repoCountByDirectory}
          repoCountByProject={repoCountByProject}
          totalReposCount={data.repos.length}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Content area */}
        <main className="gl-main flex-1 p-4 sm:p-5 flex flex-col gap-4 overflow-y-auto min-w-0">
          
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-dark-750">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-semibold text-slate-900 dark:text-white">
                  {currentProject
                    ? `Project: ${currentProject.name}`
                    : currentDirectory
                    ? currentDirectory.name
                    : currentCategory
                    ? currentCategory.name
                    : selectedTag
                    ? `Tag: #${selectedTag}`
                    : selectedStatus
                    ? `Status: ${selectedStatus}`
                    : 'All repositories'}
                </h1>
                <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200 dark:bg-dark-800 text-slate-600 dark:text-dark-400">
                  {filteredRepos.length}
                </span>
                {currentProject?.repoUrl && (
                  <a
                    href={currentProject.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-blue-500 hover:underline"
                  >
                    <span>Project link</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-dark-400 mt-0.5">
                {currentProject?.description ||
                  currentDirectory?.description ||
                  currentCategory?.description ||
                  data.config.siteDescription}
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-dark-400">
                <ArrowUpDown className="w-3 h-3" />
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'stars' | 'name' | 'rating' | 'updated')}
                  className="px-2 py-1 rounded bg-white dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white text-xs focus:outline-none"
                >
                  <option value="stars">Stars</option>
                  <option value="rating">Rating</option>
                  <option value="updated">Updated</option>
                  <option value="name">Name</option>
                </select>
              </div>

              {effectiveCmsMode && currentProject && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProject(currentProject);
                    setIsProjectModalOpen(true);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 dark:border-dark-700 text-slate-700 dark:text-dark-200 hover:bg-slate-100 dark:hover:bg-dark-800 font-medium transition-colors"
                >
                  <Briefcase className="w-3 h-3" />
                  <span>Manage project repos</span>
                </button>
              )}

              {effectiveCmsMode && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingRepo(null);
                    setIsRepoModalOpen(true);
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 font-medium transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add repo</span>
                </button>
              )}
            </div>
          </div>

          {/* Uncommitted changes banner */}
          {hasUncommittedChanges && effectiveCmsMode && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-xs text-blue-600 dark:text-blue-400">
              <div className="flex items-center gap-2">
                <UploadCloud className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                <span>Uncommitted changes in local storage.</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDiscardChanges}
                  className="px-2 py-1 rounded text-slate-600 dark:text-dark-300 hover:bg-slate-200/60 dark:hover:bg-dark-800 transition-colors"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={() => setIsCommitModalOpen(true)}
                  className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium transition-colors"
                >
                  Commit changes
                </button>
              </div>
            </div>
          )}

          {/* Repos Grid */}
          {filteredRepos.length > 0 ? (
            <div className="gl-repo-grid grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredRepos.map((repo) => {
                const category = data.categories.find((c) => c.id === repo.categoryId);
                const directory = data.directories.find((d) => d.id === repo.directoryId);
                const repoProjects = (data.projects || []).filter((p) =>
                  (repo.projectIds || []).includes(p.id)
                );

                return (
                  <RepoCard
                    key={repo.id}
                    repo={repo}
                    category={category}
                    directory={directory}
                    projects={repoProjects}
                    isCmsMode={effectiveCmsMode}
                    onEdit={(r) => {
                      setEditingRepo(r);
                      setIsRepoModalOpen(true);
                    }}
                    onDelete={handleDeleteRepo}
                    onTogglePin={handleTogglePin}
                    onTagClick={(t) => setSelectedTag(t)}
                    onProjectClick={(pid) => setSelectedProject(pid)}
                  />
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-slate-300 dark:border-dark-750 rounded-lg p-6 bg-slate-50/50 dark:bg-dark-900/20 text-xs">
              <BookMarked className="w-8 h-8 text-slate-400 dark:text-dark-600 mb-2" />
              <p className="font-medium text-slate-700 dark:text-dark-300">
                No repositories match the current filter
              </p>
              <p className="text-slate-400 dark:text-dark-500 mt-0.5 mb-3">
                Change search terms or add a new repository.
              </p>
              {effectiveCmsMode && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingRepo(null);
                    setIsRepoModalOpen(true);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 font-medium"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add repository</span>
                </button>
              )}
            </div>
          )}

        </main>
      </div>

      {/* Footer */}
      <footer className="gl-footer border-t border-slate-200 dark:border-dark-800 py-3 px-6 text-center text-[11px] text-slate-500 dark:text-dark-500 bg-white dark:bg-dark-950">
        GitMark repository index. Hostable directly on GitHub Pages.
      </footer>

      {/* Modals */}
      <RepoModal
        isOpen={isRepoModalOpen}
        onClose={() => setIsRepoModalOpen(false)}
        onSave={handleSaveRepo}
        editingRepo={editingRepo}
        categories={data.categories}
        directories={data.directories}
        projects={data.projects || []}
        tags={data.tags}
        defaultProjectId={selectedProject}
        onAddNewTag={handleAddNewTag}
        onQuickAddProject={handleQuickAddProject}
        onQuickAddCategory={handleQuickAddCategory}
        onRenameCategory={handleRenameCategory}
        onDeleteCategory={handleDeleteCategory}
        onQuickAddDirectory={handleQuickAddDirectory}
        onRenameDirectory={handleRenameDirectory}
        onDeleteDirectory={handleDeleteDirectory}
      />

      <StarImporterModal
        isOpen={isStarImporterOpen}
        onClose={() => setIsStarImporterOpen(false)}
        onImportBulk={handleBulkImportStars}
        categories={data.categories}
        directories={data.directories}
        existingRepoIds={existingRepoIds}
      />

      <CommitModal
        isOpen={isCommitModalOpen}
        onClose={() => setIsCommitModalOpen(false)}
        data={data}
        vaultPassphrase={vaultPassphrase}
        onProvideVaultPassphrase={(pass) => setVaultPassphrase(pass)}
        onCommitSuccess={() => setHasUncommittedChanges(false)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        config={data.config}
        hasUncommittedChanges={hasUncommittedChanges}
        onSaveConfig={handleSaveConfig}
        onSyncFromGitHub={(synced) => {
          setData(synced);
          setHasUncommittedChanges(false);
          if (isEncryptedLockedData(synced)) {
            setVaultPassphrase(null);
          }
        }}
        onDiscardChanges={handleDiscardChanges}
        onOpenThemeModal={() => setIsThemeModalOpen(true)}
        onOpenSecurityModal={() => setIsSecurityModalOpen(true)}
      />

      <ThemeModal
        isOpen={isThemeModalOpen}
        onClose={() => {
          setThemePreview(null);
          setIsThemeModalOpen(false);
        }}
        currentTheme={persistedThemeSource.theme}
        currentCustomTheme={persistedThemeSource.customTheme}
        isCmsMode={effectiveCmsMode}
        onPreview={handlePreviewTheme}
        onSave={handleSaveTheme}
        onResetToSiteDefault={handleResetToSiteDefaultTheme}
        hasViewerOverride={Boolean(viewerThemeOverride)}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        data={data}
        canImport={effectiveCmsMode}
        onImportSuccess={(imported) => {
          setData(imported);
          setHasUncommittedChanges(true);
        }}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => {
          setIsCategoryModalOpen(false);
          setEditingCategory(null);
          setEditingDirectory(null);
        }}
        categories={data.categories}
        directories={data.directories}
        targetCategoryId={categoryModalTargetCat}
        isFolderMode={categoryModalIsFolder}
        editingCategory={editingCategory}
        editingDirectory={editingDirectory}
        onSaveCategory={handleSaveCategory}
        onSaveDirectory={handleSaveDirectory}
      />

      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        projects={data.projects || []}
        repos={data.repos}
        editingProject={editingProject}
        onSaveProject={handleSaveProject}
      />

      <AdminUnlockModal
        isOpen={isAdminUnlockModalOpen}
        onClose={() => setIsAdminUnlockModalOpen(false)}
        config={data.config}
        onUnlockSuccess={handleUnlockAdmin}
      />

      <SecurityModal
        isOpen={isSecurityModalOpen}
        onClose={() => setIsSecurityModalOpen(false)}
        security={data.config.security}
        hasActiveVaultPassphrase={Boolean(vaultPassphrase)}
        onSaveSecurity={handleSaveSecurity}
      />

      {/* In-app Confirmation Modal */}
      {pendingConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                  {pendingConfirm.title}
                </h3>
                <p className="text-slate-600 dark:text-dark-300 leading-relaxed">
                  {pendingConfirm.message}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="px-3 py-1.5 rounded-md text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-800 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={pendingConfirm.onConfirm}
                className="px-3.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white font-medium transition-colors"
              >
                {pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
