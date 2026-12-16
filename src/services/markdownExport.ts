import { GitMarkData } from '../types';

/**
 * Generates a clean Markdown document from the curated repositories,
 * categories, and directories.
 */
export function generateAwesomeMarkdown(data: GitMarkData): string {
  const { config, categories, directories, repos } = data;
  const projects = data.projects || [];
  const projectMap = new Map(projects.map((p) => [p.id, p]));
  const now = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  let md = `# ${config.siteTitle}\n\n`;
  md += `> ${config.siteDescription}\n\n`;
  md += `Maintained with [GitMark](https://github.com/${config.githubRepo}).  \n`;
  md += `Last updated: ${now}. Total repositories: ${repos.length}.\n\n`;

  // Table of Contents
  md += `## Table of contents\n\n`;
  categories.forEach((cat) => {
    md += `- [${cat.name}](#${slugify(cat.name)})\n`;
    const catDirs = directories.filter((d) => d.categoryId === cat.id);
    catDirs.forEach((dir) => {
      md += `  - [${dir.name}](#${slugify(dir.name)})\n`;
    });
  });
  if (projects.length > 0) {
    md += `- [Personal Projects](#personal-projects)\n`;
  }
  md += `\n---\n\n`;

  // Content Sections
  categories.forEach((cat) => {
    md += `## ${cat.name}\n\n`;
    if (cat.description) {
      md += `_${cat.description}_\n\n`;
    }

    const catDirs = directories.filter((d) => d.categoryId === cat.id);
    if (catDirs.length === 0) {
      const directRepos = repos.filter((r) => r.categoryId === cat.id);
      md += renderRepoList(directRepos, projectMap);
    } else {
      const dirIds = new Set(catDirs.map((d) => d.id));
      catDirs.forEach((dir) => {
        md += `### ${dir.name}\n\n`;
        if (dir.description) {
          md += `> ${dir.description}\n\n`;
        }
        const dirRepos = repos.filter((r) => r.directoryId === dir.id);
        md += renderRepoList(dirRepos, projectMap);
      });

      const ungrouped = repos.filter((r) => r.categoryId === cat.id && !dirIds.has(r.directoryId));
      if (ungrouped.length > 0) {
        md += `### General\n\n`;
        md += renderRepoList(ungrouped, projectMap);
      }
    }

    md += `\n`;
  });

  if (projects.length > 0) {
    md += `## Personal Projects\n\n`;
    projects.forEach((proj) => {
      const linkedRepos = repos.filter((r) => (r.projectIds || []).includes(proj.id));
      md += `### ${proj.name}\n\n`;
      if (proj.description) {
        md += `_${proj.description}_\n\n`;
      }
      if (proj.repoUrl) {
        md += `Repository: ${proj.repoUrl}\n\n`;
      }
      md += renderRepoList(linkedRepos, projectMap);
    });
  }

  md += `---\n\n`;
  md += `## About GitMark\n\n`;
  md += `Generated using GitMark. Repositories, directories, projects, and tags are stored in \`${config.dataFile}\`.\n`;

  return md;
}

function renderRepoList(repos: any[], projectMap: Map<string, { name: string }>): string {
  if (repos.length === 0) {
    return `_No repositories in this section._\n\n`;
  }

  let text = '';
  repos.forEach((repo) => {
    const starStr = repo.stars >= 1000 ? `${(repo.stars / 1000).toFixed(1)}k` : `${repo.stars}`;
    const tagBadges = (repo.tags || [])
      .map((t: string) => `\`#${t}\``)
      .join(' ');
    const projectNames = (repo.projectIds || [])
      .map((id: string) => projectMap.get(id)?.name)
      .filter(Boolean)
      .join(', ');

    text += `- [${repo.fullName}](${repo.url}) (${starStr} stars) - ${repo.description}\n`;
    if (repo.notes) {
      text += `  - Note: ${repo.notes}\n`;
    }
    if (tagBadges) {
      text += `  - Tags: ${tagBadges} | Language: ${repo.language}`;
      if (repo.status && repo.status !== 'bookmarked') {
        text += ` | Status: ${repo.status}`;
      }
      text += `\n`;
    }
    if (projectNames) {
      text += `  - Used in projects: ${projectNames}\n`;
    }
    text += `\n`;
  });

  return text;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
