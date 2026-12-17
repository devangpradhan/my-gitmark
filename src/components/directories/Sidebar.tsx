import React from 'react';
import {
  Folder,
  Plus,
  Hash,
  Pin,
  Layers,
  ChevronRight,
  Brain,
  Globe,
  Terminal,
  Wrench,
  Cpu,
  Bot,
  Box,
  Palette,
  TerminalSquare,
  Trash2,
  X,
  Briefcase,
  Edit2,
} from 'lucide-react';
import { Category, Directory, Project, Tag } from '../../types';

interface SidebarProps {
  categories: Category[];
  directories: Directory[];
  projects: Project[];
  tags: Tag[];
  selectedCategory: string | null;
  setSelectedCategory: (id: string | null) => void;
  selectedDirectory: string | null;
  setSelectedDirectory: (id: string | null) => void;
  selectedProject: string | null;
  setSelectedProject: (id: string | null) => void;
  selectedTag: string | null;
  setSelectedTag: (tag: string | null) => void;
  selectedStatus: string | null;
  setSelectedStatus: (status: string | null) => void;
  onlyPinned: boolean;
  setOnlyPinned: (val: boolean) => void;
  isCmsMode: boolean;
  onAddCategory: () => void;
  onAddDirectory: (categoryId?: string) => void;
  onEditCategory: (category: Category) => void;
  onEditDirectory: (directory: Directory) => void;
  onDeleteCategory: (category: Category) => void;
  onDeleteDirectory: (directory: Directory) => void;
  onAddProject: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
  repoCountByCategory: Record<string, number>;
  repoCountByDirectory: Record<string, number>;
  repoCountByProject: Record<string, number>;
  totalReposCount: number;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain,
  Globe,
  Terminal,
  Wrench,
  Bot,
  Cpu,
  Layers,
  Palette,
  Box,
  TerminalSquare,
};

export const Sidebar: React.FC<SidebarProps> = ({
  categories,
  directories,
  projects,
  tags,
  selectedCategory,
  setSelectedCategory,
  selectedDirectory,
  setSelectedDirectory,
  selectedProject,
  setSelectedProject,
  selectedTag,
  setSelectedTag,
  selectedStatus,
  setSelectedStatus,
  onlyPinned,
  setOnlyPinned,
  isCmsMode,
  onAddCategory,
  onAddDirectory,
  onEditCategory,
  onEditDirectory,
  onDeleteCategory,
  onDeleteDirectory,
  onAddProject,
  onEditProject,
  onDeleteProject,
  repoCountByCategory,
  repoCountByDirectory,
  repoCountByProject,
  totalReposCount,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const closeIfMobile = () => {
    if (onCloseMobile) onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col gap-5 p-3.5 text-xs h-full overflow-y-auto">
      {isMobileOpen && onCloseMobile && (
        <div className="flex items-center justify-between md:hidden pb-2 border-b border-slate-200 dark:border-dark-750">
          <span className="font-semibold text-sm text-slate-900 dark:text-white">
            Browse
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-dark-200"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Filter Section */}
      <div>
        <p className="font-semibold text-slate-400 dark:text-dark-500 uppercase tracking-wider text-[10px] px-2 mb-1.5">
          Views
        </p>
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory(null);
              setSelectedDirectory(null);
              setSelectedProject(null);
              setSelectedTag(null);
              setSelectedStatus(null);
              setOnlyPinned(false);
              closeIfMobile();
            }}
            className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md font-medium transition-colors ${
              selectedCategory === null &&
              selectedDirectory === null &&
              selectedProject === null &&
              selectedTag === null &&
              selectedStatus === null &&
              !onlyPinned
                ? 'bg-slate-200 dark:bg-dark-800 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-850 hover:text-slate-900 dark:hover:text-dark-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" />
              <span>All repositories</span>
            </div>
            <span className="font-mono text-[11px] text-slate-400 dark:text-dark-500">
              {totalReposCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setOnlyPinned(!onlyPinned);
              closeIfMobile();
            }}
            className={`w-full flex items-center justify-between px-2 py-1.5 rounded-md font-medium transition-colors ${
              onlyPinned
                ? 'bg-slate-200 dark:bg-dark-800 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-850 hover:text-slate-900 dark:hover:text-dark-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Pin className="w-3.5 h-3.5" />
              <span>Pinned</span>
            </div>
          </button>
        </div>
      </div>

      {/* Categories & Directories Tree */}
      <div>
        <div className="flex items-center justify-between px-2 mb-1.5">
          <p className="font-semibold text-slate-400 dark:text-dark-500 uppercase tracking-wider text-[10px]">
            Directories
          </p>
          {isCmsMode && (
            <button
              type="button"
              onClick={onAddCategory}
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              title="Add category"
              aria-label="Add category"
            >
              <Plus className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-0.5">
          {categories.map((cat) => {
            const isCatActive = selectedCategory === cat.id;
            const catDirs = directories.filter((d) => d.categoryId === cat.id);
            const count = repoCountByCategory[cat.id] || 0;
            const IconComponent = ICON_MAP[cat.icon] || Folder;

            return (
              <div key={cat.id} className="flex flex-col">
                {/* Category row */}
                <div className="flex items-center group">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory(isCatActive ? null : cat.id);
                      setSelectedDirectory(null);
                    }}
                    className={`flex-1 min-w-0 flex items-center justify-between px-2 py-1.5 rounded-md font-medium transition-colors ${
                      isCatActive && selectedDirectory === null
                        ? 'bg-slate-200 dark:bg-dark-800 text-slate-900 dark:text-white'
                        : 'text-slate-700 dark:text-dark-300 hover:bg-slate-100 dark:hover:bg-dark-850'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <IconComponent className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-[10px] text-slate-400 dark:text-dark-500">
                        {count}
                      </span>
                      <ChevronRight
                        className={`w-3 h-3 text-slate-400 transition-transform ${
                          isCatActive ? 'rotate-90' : ''
                        }`}
                      />
                    </div>
                  </button>
                  {isCmsMode && (
                    <div className="flex items-center opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditCategory(cat)}
                        className="p-1 rounded text-slate-400 hover:text-blue-500"
                        title={`Edit ${cat.name}`}
                        aria-label={`Edit category ${cat.name}`}
                      >
                        <Edit2 className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCategory(cat)}
                        className="p-1 rounded text-slate-400 hover:text-rose-500"
                        title={`Delete ${cat.name}`}
                        aria-label={`Delete category ${cat.name}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Subdirectories */}
                {isCatActive && (
                  <div className="pl-4 pr-1 py-0.5 flex flex-col gap-0.5 border-l border-slate-200 dark:border-dark-750 ml-3.5 my-0.5">
                    {catDirs.map((dir) => {
                      const isDirActive = selectedDirectory === dir.id;
                      const dirCount = repoCountByDirectory[dir.id] || 0;

                      return (
                        <div key={dir.id} className="flex items-center group/dir">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedDirectory(isDirActive ? null : dir.id);
                              closeIfMobile();
                            }}
                            className={`flex-1 min-w-0 flex items-center justify-between px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                              isDirActive
                                ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                : 'text-slate-600 dark:text-dark-400 hover:text-slate-900 dark:hover:text-dark-200 hover:bg-slate-100 dark:hover:bg-dark-850'
                            }`}
                          >
                            <span className="truncate">{dir.name}</span>
                            <span className="font-mono text-[10px] text-slate-400 dark:text-dark-500">
                              {dirCount}
                            </span>
                          </button>
                          {isCmsMode && (
                            <div className="flex items-center opacity-100 md:opacity-0 md:group-hover/dir:opacity-100 transition-opacity shrink-0">
                              <button
                                type="button"
                                onClick={() => onEditDirectory(dir)}
                                className="p-0.5 rounded text-slate-400 hover:text-blue-500"
                                title={`Edit ${dir.name}`}
                                aria-label={`Edit directory ${dir.name}`}
                              >
                                <Edit2 className="w-2.5 h-2.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteDirectory(dir)}
                                className="p-0.5 rounded text-slate-400 hover:text-rose-500"
                                title={`Delete ${dir.name}`}
                                aria-label={`Delete directory ${dir.name}`}
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {isCmsMode && (
                      <button
                        type="button"
                        onClick={() => onAddDirectory(cat.id)}
                        className="w-full flex items-center gap-1 px-2 py-1 rounded text-[10px] text-slate-400 hover:text-slate-800 dark:hover:text-dark-200 transition-colors"
                      >
                        <Plus className="w-2.5 h-2.5" />
                        <span>Add directory</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Workflow Status Filter */}
      <div>
        <p className="font-semibold text-slate-400 dark:text-dark-500 uppercase tracking-wider text-[10px] px-2 mb-1.5">
          Status
        </p>
        <div className="flex flex-col gap-0.5">
          {[
            { id: 'production', label: 'Production', dot: 'bg-emerald-500' },
            { id: 'evaluating', label: 'Testing', dot: 'bg-blue-500' },
            { id: 'bookmarked', label: 'Bookmarked', dot: 'bg-amber-500' },
            { id: 'archived', label: 'Archived', dot: 'bg-slate-400' },
          ].map((st) => {
            const isActive = selectedStatus === st.id;
            return (
              <button
                type="button"
                key={st.id}
                onClick={() => {
                  setSelectedStatus(isActive ? null : st.id);
                  closeIfMobile();
                }}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-200 dark:bg-dark-800 text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-850 hover:text-slate-900 dark:hover:text-dark-200'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Personal Projects Section */}
      <div>
        <div className="flex items-center justify-between px-2 mb-1.5">
          <p className="font-semibold text-slate-400 dark:text-dark-500 uppercase tracking-wider text-[10px]">
            Projects
          </p>
          {isCmsMode && (
            <button
              type="button"
              onClick={onAddProject}
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              title="Add personal project"
              aria-label="Add personal project"
            >
              <Plus className="w-3 h-3" />
            </button>
          )}
        </div>

        {projects.length > 0 ? (
          <div className="flex flex-col gap-0.5">
            {projects.map((proj) => {
              const isProjActive = selectedProject === proj.id;
              const count = repoCountByProject[proj.id] || 0;
              return (
                <div key={proj.id} className="flex items-center group">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProject(isProjActive ? null : proj.id);
                      closeIfMobile();
                    }}
                    className={`flex-1 min-w-0 flex items-center justify-between px-2 py-1.5 rounded-md font-medium transition-colors ${
                      isProjActive
                        ? 'bg-slate-200 dark:bg-dark-800 text-slate-900 dark:text-white'
                        : 'text-slate-700 dark:text-dark-300 hover:bg-slate-100 dark:hover:bg-dark-850'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: proj.color || '#3b82f6' }}
                      />
                      <span className="truncate">{proj.name}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 dark:text-dark-500 shrink-0">
                      {count}
                    </span>
                  </button>
                  {isCmsMode && (
                    <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button
                        type="button"
                        onClick={() => onEditProject(proj)}
                        className="p-1 rounded text-slate-400 hover:text-blue-500"
                        title={`Edit ${proj.name}`}
                        aria-label={`Edit project ${proj.name}`}
                      >
                        <Edit2 className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(proj)}
                        className="p-1 rounded text-slate-400 hover:text-rose-500"
                        title={`Delete ${proj.name}`}
                        aria-label={`Delete project ${proj.name}`}
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="px-2">
            {isCmsMode ? (
              <button
                type="button"
                onClick={onAddProject}
                className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md border border-dashed border-slate-300 dark:border-dark-700 text-[11px] text-slate-500 dark:text-dark-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 transition-colors"
              >
                <Briefcase className="w-3 h-3" />
                <span>Create first project</span>
              </button>
            ) : (
              <p className="text-[11px] text-slate-400 dark:text-dark-500">
                No personal projects yet.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Tags Section */}
      <div className="mt-auto pt-3 border-t border-slate-200 dark:border-dark-750">
        <div className="flex items-center justify-between px-2 mb-1.5">
          <p className="font-semibold text-slate-400 dark:text-dark-500 uppercase tracking-wider text-[10px]">
            Tags
          </p>
          {selectedTag && (
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className="text-[10px] text-blue-500 hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1 px-1">
          {tags.map((tag) => {
            const isTagActive = selectedTag === tag.name;
            return (
              <button
                type="button"
                key={tag.id}
                onClick={() => {
                  setSelectedTag(isTagActive ? null : tag.name);
                  closeIfMobile();
                }}
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors ${
                  isTagActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-200/70 dark:bg-dark-800 text-slate-600 dark:text-dark-400 hover:text-slate-900 dark:hover:text-dark-200 hover:bg-slate-300 dark:hover:bg-dark-750'
                }`}
              >
                <Hash className="w-2.5 h-2.5 opacity-40" />
                <span>{tag.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="gl-sidebar hidden md:flex w-60 shrink-0 flex-col border-r border-slate-200 dark:border-dark-750 bg-slate-50/50 dark:bg-dark-900/40 min-h-[calc(100vh-3.5rem)]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-white dark:bg-dark-900 border-r border-slate-200 dark:border-dark-750 h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
