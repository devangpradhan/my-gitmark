import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Briefcase,
  Check,
  AlertCircle,
  Search,
  CheckSquare,
  Square,
  Link2,
} from 'lucide-react';
import { Project, RepoBookmark } from '../../types';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  projects: Project[];
  repos: RepoBookmark[];
  editingProject?: Project | null;
  onSaveProject: (project: Project, linkedRepoIds: string[]) => void;
}

const PROJECT_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];

function makeUniqueSlug(baseName: string, existingIds: Set<string>): string {
  const base = baseName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!base) return '';
  if (!existingIds.has(base)) return base;

  let index = 2;
  while (existingIds.has(`${base}-${index}`)) {
    index += 1;
  }
  return `${base}-${index}`;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  isOpen,
  onClose,
  projects,
  repos,
  editingProject,
  onSaveProject,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [status, setStatus] = useState<NonNullable<Project['status']>>('active');
  const [color, setColor] = useState('#3b82f6');
  const [selectedRepoIds, setSelectedRepoIds] = useState<Set<string>>(new Set());
  const [repoSearch, setRepoSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingProject) {
      setName(editingProject.name);
      setDescription(editingProject.description || '');
      setRepoUrl(editingProject.repoUrl || '');
      setStatus(editingProject.status || 'active');
      setColor(editingProject.color || '#3b82f6');
      const initialLinked = repos
        .filter((r) => (r.projectIds || []).includes(editingProject.id))
        .map((r) => r.id);
      setSelectedRepoIds(new Set(initialLinked));
    } else {
      setName('');
      setDescription('');
      setRepoUrl('');
      setStatus('active');
      setColor('#3b82f6');
      setSelectedRepoIds(new Set());
    }
    setRepoSearch('');
    setError(null);
  }, [isOpen, editingProject, repos]);

  const filteredRepos = useMemo(() => {
    const q = repoSearch.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter(
      (r) =>
        r.fullName.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.language?.toLowerCase().includes(q)
    );
  }, [repos, repoSearch]);

  if (!isOpen) return null;

  const toggleRepo = (repoId: string) => {
    const next = new Set(selectedRepoIds);
    if (next.has(repoId)) {
      next.delete(repoId);
    } else {
      next.add(repoId);
    }
    setSelectedRepoIds(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Project name is required.');
      return;
    }

    const trimmedUrl = repoUrl.trim();
    if (trimmedUrl) {
      try {
        const parsed = new URL(trimmedUrl.startsWith('http') ? trimmedUrl : `https://${trimmedUrl}`);
        if (!parsed.hostname.includes('.')) {
          setError('Enter a valid project URL.');
          return;
        }
      } catch {
        setError('Enter a valid project URL.');
        return;
      }
    }

    const normalizedUrl = trimmedUrl
      ? trimmedUrl.startsWith('http')
        ? trimmedUrl
        : `https://${trimmedUrl}`
      : undefined;

    if (editingProject) {
      const updatedProject: Project = {
        ...editingProject,
        name: name.trim(),
        description: description.trim() || undefined,
        repoUrl: normalizedUrl,
        status,
        color,
      };
      onSaveProject(updatedProject, Array.from(selectedRepoIds));
      onClose();
      return;
    }

    const existingIds = new Set(projects.map((p) => p.id));
    const slug = makeUniqueSlug(name, existingIds);
    if (!slug) {
      setError('Project name must contain at least one alphanumeric character.');
      return;
    }

    const newProject: Project = {
      id: slug,
      name: name.trim(),
      slug,
      description: description.trim() || undefined,
      repoUrl: normalizedUrl,
      status,
      color,
      createdAt: new Date().toISOString(),
    };

    onSaveProject(newProject, Array.from(selectedRepoIds));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-750 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-blue-500" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
              {editingProject ? 'Edit project & linked repositories' : 'New personal project'}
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3.5 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-medium text-slate-700 dark:text-dark-300 mb-1">
                Project name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My SaaS Dashboard"
                required
                autoFocus
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NonNullable<Project['status']>)}
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="planning">Planning</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
              Description (optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What this project builds and which stack/libraries it uses"
              className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1 flex items-center gap-1">
                <Link2 className="w-3 h-3" />
                Project URL (optional)
              </label>
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/you/project"
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                Color badge
              </label>
              <div className="flex items-center gap-2 py-1">
                {PROJECT_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className="w-5 h-5 rounded-full border flex items-center justify-center transition-transform"
                    style={{
                      backgroundColor: c,
                      borderColor: color === c ? '#ffffff' : 'transparent',
                    }}
                    aria-label={`Select color ${c}`}
                  >
                    {color === c && <Check className="w-3 h-3 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Add / Link existing repositories inside this project */}
          <div className="pt-1 border-t border-slate-200 dark:border-dark-750 space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-medium text-slate-700 dark:text-dark-300">
                Repositories in this project ({selectedRepoIds.size})
              </label>
              {selectedRepoIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedRepoIds(new Set())}
                  className="text-[11px] text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={repoSearch}
                onChange={(e) => setRepoSearch(e.target.value)}
                placeholder="Filter bookmarked repositories to add inside..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono text-[11px]"
              />
            </div>

            <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
              {filteredRepos.length > 0 ? (
                filteredRepos.map((repo) => {
                  const isLinked = selectedRepoIds.has(repo.id);
                  return (
                    <button
                      key={repo.id}
                      type="button"
                      onClick={() => toggleRepo(repo.id)}
                      className={`w-full flex items-center justify-between gap-2 p-2 rounded border text-left transition-colors ${
                        isLinked
                          ? 'bg-blue-500/10 border-blue-500/30 text-slate-900 dark:text-white'
                          : 'bg-slate-50 dark:bg-dark-850 border-slate-200 dark:border-dark-750 text-slate-700 dark:text-dark-300 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {isLinked ? (
                          <CheckSquare className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="font-mono font-medium text-[11px] truncate">
                            {repo.fullName}
                          </div>
                          {repo.description && (
                            <div className="text-[10px] text-slate-500 dark:text-dark-400 truncate">
                              {repo.description}
                            </div>
                          )}
                        </div>
                      </div>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">
                        {repo.language}
                      </span>
                    </button>
                  );
                })
              ) : (
                <p className="text-center py-4 text-slate-400 dark:text-dark-500">
                  No bookmarked repositories match "{repoSearch}".
                </p>
              )}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-1.5 text-rose-500">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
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
              className="px-4 py-1.5 rounded-md bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 font-medium hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              {editingProject ? 'Save project' : 'Create project'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
