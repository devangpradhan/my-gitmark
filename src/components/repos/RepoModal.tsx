import React, { useState, useEffect } from 'react';
import {
  X,
  Tag,
  Folder,
  Layers,
  AlertCircle,
  Loader2,
  Briefcase,
  Plus,
} from 'lucide-react';
import { RepoBookmark, Category, Directory, Project, Tag as TagType } from '../../types';
import { parseGitHubRepo, fetchGitHubRepoDetails } from '../../services/githubApi';
import { GitStorageService } from '../../services/gitStorage';
import { LANGUAGE_COLORS } from '../../data/defaultData';

interface RepoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (repo: RepoBookmark) => void;
  editingRepo?: RepoBookmark | null;
  categories: Category[];
  directories: Directory[];
  projects: Project[];
  tags: TagType[];
  defaultProjectId?: string | null;
  onAddNewTag: (tagName: string) => void;
  onQuickAddProject: (projectName: string) => Project;
}

export const RepoModal: React.FC<RepoModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingRepo,
  categories,
  directories,
  projects,
  tags,
  defaultProjectId,
  onAddNewTag,
  onQuickAddProject,
}) => {
  const [repoInput, setRepoInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [fullName, setFullName] = useState('');
  const [description, setDescription] = useState('');
  const [stars, setStars] = useState(0);
  const [forks, setForks] = useState(0);
  const [language, setLanguage] = useState('');
  const [license, setLicense] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [directoryId, setDirectoryId] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
  const [newProjectInput, setNewProjectInput] = useState('');
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState(5);
  const [status, setStatus] = useState<RepoBookmark['status']>('bookmarked');
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (editingRepo) {
      setRepoInput(editingRepo.fullName);
      setFullName(editingRepo.fullName);
      setDescription(editingRepo.description);
      setStars(editingRepo.stars);
      setForks(editingRepo.forks);
      setLanguage(editingRepo.language);
      setLicense(editingRepo.license || '');
      setAvatarUrl(editingRepo.avatarUrl);
      setCategoryId(editingRepo.categoryId);
      setDirectoryId(editingRepo.directoryId);
      setSelectedTags(editingRepo.tags || []);
      setNewTagInput('');
      setSelectedProjectIds(editingRepo.projectIds || []);
      setNewProjectInput('');
      setNotes(editingRepo.notes || '');
      setRating(editingRepo.rating || 5);
      setStatus(editingRepo.status || 'bookmarked');
      setPinned(editingRepo.pinned || false);
      setError(null);
    } else {
      const defaultCatId = categories[0]?.id || '';
      const firstDirs = directories.filter((d) => d.categoryId === defaultCatId);
      setRepoInput('');
      setFullName('');
      setDescription('');
      setStars(0);
      setForks(0);
      setLanguage('');
      setLicense('');
      setAvatarUrl('');
      setCategoryId(defaultCatId);
      setDirectoryId(firstDirs[0]?.id || '');
      setSelectedTags([]);
      setNewTagInput('');
      setSelectedProjectIds(defaultProjectId ? [defaultProjectId] : []);
      setNewProjectInput('');
      setNotes('');
      setRating(5);
      setStatus('bookmarked');
      setPinned(false);
      setError(null);
    }
  }, [editingRepo, isOpen, categories, directories]);

  if (!isOpen) return null;

  const handleFetchDetails = async () => {
    const parsed = parseGitHubRepo(repoInput);
    if (!parsed) {
      setError('Enter a valid repository path (owner/repo or GitHub URL).');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = GitStorageService.getGitHubToken();
      const data = await fetchGitHubRepoDetails(parsed.owner, parsed.repo, token);

      setFullName(data.full_name);
      setDescription(data.description || '');
      setStars(data.stargazers_count);
      setForks(data.forks_count);
      setLanguage(data.language || 'Unknown');
      setLicense(data.license ? data.license.name : '');
      setAvatarUrl(data.owner.avatar_url);

      if (data.topics && data.topics.length > 0) {
        const newTags = Array.from(new Set([...selectedTags, ...data.topics.slice(0, 4)]));
        setSelectedTags(newTags);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch repository metadata.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagInput.trim()) {
      e.preventDefault();
      const formatted = newTagInput.trim().toLowerCase().replace(/^#/, '');
      if (formatted && !selectedTags.includes(formatted)) {
        setSelectedTags([...selectedTags, formatted]);
        onAddNewTag(formatted);
      }
      setNewTagInput('');
    }
  };

  const handleToggleProject = (projectId: string) => {
    if (selectedProjectIds.includes(projectId)) {
      setSelectedProjectIds(selectedProjectIds.filter((id) => id !== projectId));
    } else {
      setSelectedProjectIds([...selectedProjectIds, projectId]);
    }
  };

  const handleQuickCreateProject = () => {
    const trimmed = newProjectInput.trim();
    if (!trimmed) return;
    const existing = projects.find((p) => p.name.toLowerCase() === trimmed.toLowerCase());
    if (existing) {
      if (!selectedProjectIds.includes(existing.id)) {
        setSelectedProjectIds([...selectedProjectIds, existing.id]);
      }
    } else {
      const created = onQuickAddProject(trimmed);
      setSelectedProjectIds([...selectedProjectIds, created.id]);
    }
    setNewProjectInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = parseGitHubRepo(fullName);
    if (!parsed) {
      setError('Repository path must be formatted as "owner/repo".');
      return;
    }

    const normalizedFullName = `${parsed.owner}/${parsed.repo}`;
    const resolvedLanguage = language.trim() || 'Unknown';

    const repo: RepoBookmark = {
      id: editingRepo ? editingRepo.id : `${parsed.owner}-${parsed.repo}`.toLowerCase(),
      owner: parsed.owner,
      name: parsed.repo,
      fullName: normalizedFullName,
      url: `https://github.com/${normalizedFullName}`,
      description: description.trim(),
      stars,
      forks,
      language: resolvedLanguage,
      languageColor: LANGUAGE_COLORS[resolvedLanguage] || '#8b949e',
      license: license || undefined,
      topics: selectedTags,
      avatarUrl: avatarUrl || 'https://github.githubassets.com/favicons/favicon.svg',
      defaultBranch: editingRepo ? editingRepo.defaultBranch : 'main',
      createdAt: editingRepo ? editingRepo.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      directoryId,
      categoryId,
      tags: selectedTags,
      projectIds: selectedProjectIds,
      notes: notes.trim(),
      rating,
      status,
      addedAt: editingRepo ? editingRepo.addedAt : new Date().toISOString(),
      pinned,
    };

    onSave(repo);
    onClose();
  };

  const filteredDirectories = directories.filter((d) => d.categoryId === categoryId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-750 flex items-center justify-between">
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
            {editingRepo ? 'Edit repository' : 'Add repository'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-dark-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3.5 text-xs">
          
          {/* URL fetch input */}
          <div>
            <label className="block font-medium text-slate-700 dark:text-dark-300 mb-1">
              GitHub repository (owner/name or URL)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleFetchDetails();
                  }
                }}
                placeholder="astral-sh/uv"
                className="flex-1 px-3 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none focus:border-dark-600 font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleFetchDetails}
                disabled={loading}
                className="px-3 py-1.5 rounded-md bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 font-medium hover:bg-slate-800 dark:hover:bg-white disabled:opacity-50 transition-colors"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Fetch'}
              </button>
            </div>
            {error && (
              <div className="flex items-center gap-1.5 text-rose-500 mt-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Full name and language */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                Repository path
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="owner/repo"
                required
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                Language
              </label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Category & Directory */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1 flex items-center gap-1">
                <Layers className="w-3 h-3" />
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  const relatedDirs = directories.filter((d) => d.categoryId === e.target.value);
                  setDirectoryId(relatedDirs[0]?.id || '');
                }}
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1 flex items-center gap-1">
                <Folder className="w-3 h-3" />
                Directory
              </label>
              <select
                value={directoryId}
                onChange={(e) => setDirectoryId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
              >
                {filteredDirectories.length === 0 && (
                  <option value="">No directory</option>
                )}
                {filteredDirectories.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status, Rating, Pin */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RepoBookmark['status'])}
                className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="bookmarked">Bookmarked</option>
                <option value="evaluating">Testing</option>
                <option value="production">Production</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                Rating
              </label>
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setRating(s)}
                    className="p-0.5 text-xs text-amber-500"
                  >
                    {s <= rating ? '★' : '☆'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center pt-4">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <span className="font-medium text-slate-700 dark:text-dark-300">
                  Pin item
                </span>
              </label>
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1 flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Tags
            </label>
            <div className="flex flex-wrap gap-1 mb-1.5">
              {tags.map((t) => {
                const isSelected = selectedTags.includes(t.name);
                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={() => handleToggleTag(t.name)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-dark-800 text-slate-600 dark:text-dark-400 hover:bg-slate-200'
                    }`}
                  >
                    #{t.name}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={newTagInput}
              onChange={(e) => setNewTagInput(e.target.value)}
              onKeyDown={handleAddCustomTag}
              placeholder="Type tag and press Enter"
              className="w-full px-2.5 py-1 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none font-mono text-[11px]"
            />
          </div>

          {/* Personal Projects */}
          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1 flex items-center gap-1">
              <Briefcase className="w-3 h-3" />
              Used in personal projects
            </label>
            {projects.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                {projects.map((proj) => {
                  const isSelected = selectedProjectIds.includes(proj.id);
                  return (
                    <button
                      type="button"
                      key={proj.id}
                      onClick={() => handleToggleProject(proj.id)}
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border transition-colors ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-500'
                          : 'bg-slate-100 dark:bg-dark-800 text-slate-700 dark:text-dark-300 border-slate-200 dark:border-dark-700 hover:bg-slate-200'
                      }`}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: isSelected ? '#ffffff' : proj.color }}
                      />
                      <span>{proj.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newProjectInput}
                onChange={(e) => setNewProjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newProjectInput.trim()) {
                    e.preventDefault();
                    handleQuickCreateProject();
                  }
                }}
                placeholder="Create new project & link (e.g. Portfolio App)"
                className="flex-1 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none text-[11px]"
              />
              <button
                type="button"
                onClick={handleQuickCreateProject}
                disabled={!newProjectInput.trim()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-200 dark:bg-dark-800 text-slate-700 dark:text-dark-200 hover:bg-slate-300 dark:hover:bg-dark-750 disabled:opacity-40 font-medium text-[11px]"
              >
                <Plus className="w-3 h-3" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Personal Notes */}
          <div>
            <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Use cases, alternatives, or benchmarks"
              className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
            />
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 dark:border-dark-750 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-md text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-800 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-md bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 font-medium hover:bg-slate-800 dark:hover:bg-white transition-colors"
            >
              Save
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
