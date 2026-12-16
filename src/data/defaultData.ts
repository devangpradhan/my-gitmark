import { GitMarkData } from '../types';
import rawGitmarkData from '../../data/gitmark.json';

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f7df1e',
  Python: '#3572a5',
  Rust: '#dea584',
  Go: '#00add8',
  'C++': '#f34b7d',
  C: '#555555',
  Java: '#b07219',
  Kotlin: '#a97bff',
  Swift: '#f05138',
  PHP: '#4f5d95',
  Ruby: '#701516',
  Dart: '#00b4ab',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  Svelte: '#ff3e00',
  Zig: '#ec915c',
  Elixir: '#6e4a7e',
  Lua: '#000080',
};

/**
 * Single source of truth seeded directly from data/gitmark.json.
 * When commits update data/gitmark.json on GitHub, the rebuild bundles the updated catalog.
 */
export const INITIAL_GITMARK_DATA: GitMarkData = rawGitmarkData as GitMarkData;
