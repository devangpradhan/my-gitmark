import { CustomThemeConfig, GitMarkConfig, ThemeBorderRadius, ThemeMode } from '../types';

const VIEWER_THEME_KEY = 'gitmark_viewer_theme_v1';
const CUSTOM_CSS_ELEMENT_ID = 'gitmark-custom-css';

function getScopedViewerThemeKey(): string {
  if (typeof window === 'undefined' || !window.location) {
    return `${VIEWER_THEME_KEY}:default`;
  }
  const host = (window.location.hostname || '').toLowerCase();
  const firstSegment = (window.location.pathname || '').split('/').filter(Boolean)[0];
  const scope = host.endsWith('.github.io')
    ? `${host}:${(firstSegment || 'root').toLowerCase()}`
    : host || 'default';
  return `${VIEWER_THEME_KEY}:${scope}`;
}

export const DEFAULT_CUSTOM_THEME: CustomThemeConfig = {
  name: 'Midnight Blue',
  baseMode: 'dark',
  background: '#07080b',
  surface: '#0c0e14',
  card: '#11141c',
  border: '#1d2230',
  text: '#d0daea',
  mutedText: '#7c8ba1',
  accent: '#3b82f6',
  fontFamily: 'inter',
  borderRadius: 'default',
  backgroundGlow: true,
  applyCssInAllModes: false,
  customCss: '',
};

export const DEFAULT_LIGHT_CUSTOM_THEME: CustomThemeConfig = {
  name: 'Clean Slate',
  baseMode: 'light',
  background: '#f8fafc',
  surface: '#ffffff',
  card: '#ffffff',
  border: '#e2e8f0',
  text: '#0f172a',
  mutedText: '#64748b',
  accent: '#2563eb',
  fontFamily: 'inter',
  borderRadius: 'default',
  backgroundGlow: true,
  applyCssInAllModes: false,
  customCss: '',
};

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  theme: CustomThemeConfig;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'midnight',
    name: 'Midnight Blue',
    description: 'Default deep obsidian with crisp blue accents',
    theme: { ...DEFAULT_CUSTOM_THEME },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    description: 'Deep indigo canvas with neon cyan-blue highlights',
    theme: {
      name: 'Tokyo Night',
      baseMode: 'dark',
      background: '#1a1b26',
      surface: '#16161e',
      card: '#24283b',
      border: '#3b4261',
      text: '#c0caf5',
      mutedText: '#7aa2f7',
      accent: '#7dcfff',
      fontFamily: 'inter',
      borderRadius: 'rounded',
      backgroundGlow: true,
      applyCssInAllModes: false,
      customCss: '',
    },
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    description: 'Warm pastel dark palette with mauve accents',
    theme: {
      name: 'Catppuccin Mocha',
      baseMode: 'dark',
      background: '#1e1e2e',
      surface: '#181825',
      card: '#313244',
      border: '#45475a',
      text: '#cdd6f4',
      mutedText: '#a6adc8',
      accent: '#cba6f7',
      fontFamily: 'inter',
      borderRadius: 'rounded',
      backgroundGlow: true,
      applyCssInAllModes: false,
      customCss: '',
    },
  },
  {
    id: 'nord',
    name: 'Nord Frost',
    description: 'Arctic slate-blue tones with icy teal accents',
    theme: {
      name: 'Nord Frost',
      baseMode: 'dark',
      background: '#2e3440',
      surface: '#272c36',
      card: '#3b4252',
      border: '#4c566a',
      text: '#eceff4',
      mutedText: '#d8dee9',
      accent: '#88c0d0',
      fontFamily: 'inter',
      borderRadius: 'default',
      backgroundGlow: true,
      applyCssInAllModes: false,
      customCss: '',
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    description: 'Vibrant purple-pink dark theme for late-night coding',
    theme: {
      name: 'Dracula',
      baseMode: 'dark',
      background: '#21222c',
      surface: '#191a21',
      card: '#282a36',
      border: '#44475a',
      text: '#f8f8f2',
      mutedText: '#9ea8c7',
      accent: '#ff79c6',
      fontFamily: 'inter',
      borderRadius: 'rounded',
      backgroundGlow: true,
      applyCssInAllModes: false,
      customCss: '',
    },
  },
  {
    id: 'emerald-terminal',
    name: 'Emerald Matrix',
    description: 'Monospace hacker terminal aesthetic with emerald glow',
    theme: {
      name: 'Emerald Matrix',
      baseMode: 'dark',
      background: '#050a07',
      surface: '#09120c',
      card: '#0d1912',
      border: '#1b3526',
      text: '#d1fae5',
      mutedText: '#6ee7b7',
      accent: '#10b981',
      fontFamily: 'mono',
      borderRadius: 'sharp',
      backgroundGlow: true,
      applyCssInAllModes: false,
      customCss: '',
    },
  },
  {
    id: 'clean-slate',
    name: 'Clean Slate',
    description: 'Crisp daylight palette with neutral slate surfaces',
    theme: { ...DEFAULT_LIGHT_CUSTOM_THEME },
  },
  {
    id: 'warm-paper',
    name: 'Warm Paper',
    description: 'Editorial cream paper aesthetic with terracotta accent',
    theme: {
      name: 'Warm Paper',
      baseMode: 'light',
      background: '#faf6ef',
      surface: '#f5efe4',
      card: '#fffdf9',
      border: '#e6dccb',
      text: '#29221a',
      mutedText: '#786b59',
      accent: '#d97706',
      fontFamily: 'serif',
      borderRadius: 'rounded',
      backgroundGlow: false,
      applyCssInAllModes: false,
      customCss: '',
    },
  },
];

export const FONT_FAMILY_OPTIONS: Array<{ id: string; label: string; stack: string }> = [
  {
    id: 'inter',
    label: 'Inter (Default)',
    stack: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  {
    id: 'system',
    label: 'System UI',
    stack: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  {
    id: 'mono',
    label: 'JetBrains Mono',
    stack: "'JetBrains Mono', 'Fira Code', ui-monospace, monospace",
  },
  {
    id: 'serif',
    label: 'Editorial Serif',
    stack: "Georgia, Cambria, 'Times New Roman', Times, serif",
  },
];

export const CUSTOM_CSS_SNIPPETS: Array<{ id: string; label: string; css: string }> = [
  {
    id: 'glass-cards',
    label: 'Glassmorphism Cards',
    css: `.gl-repo-card {
  backdrop-filter: blur(12px);
  background: color-mix(in srgb, var(--gl-card) 75%, transparent) !important;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
}`,
  },
  {
    id: 'hover-lift',
    label: 'Card Hover Lift & Glow',
    css: `.gl-repo-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}
.gl-repo-card:hover {
  transform: translateY(-2px);
  border-color: var(--gl-accent) !important;
  box-shadow: 0 10px 25px -8px color-mix(in srgb, var(--gl-accent) 45%, transparent);
}`,
  },
  {
    id: 'mesh-bg',
    label: 'Ambient Gradient Backdrop',
    css: `.gl-app {
  background-image:
    radial-gradient(at 15% 10%, color-mix(in srgb, var(--gl-accent) 18%, transparent) 0px, transparent 50%),
    radial-gradient(at 85% 90%, color-mix(in srgb, var(--gl-accent) 12%, transparent) 0px, transparent 50%);
}`,
  },
  {
    id: 'compact-grid',
    label: '3-Column Dense Grid',
    css: `@media (min-width: 1024px) {
  .gl-repo-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
  }
}`,
  },
];

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function isValidHex(value: string): boolean {
  return HEX_COLOR_RE.test(value.trim());
}

/**
 * Normalize 3- or 6-digit hex strings to lowercase 6-digit hex (#rrggbb).
 */
export function normalizeHex(value: string, fallback: string = '#000000'): string {
  const trimmed = value.trim();
  if (!isValidHex(trimmed)) {
    return fallback;
  }
  if (trimmed.length === 4) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return trimmed.toLowerCase();
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const normalized = normalizeHex(hex, '#000000');
  const intVal = parseInt(normalized.slice(1), 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

/**
 * Convert a hex color to Tailwind-compatible space-separated RGB triplet ("r g b").
 */
export function hexToRgbTriplet(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

/**
 * Linearly blend two hex colors. weight=0 returns hexA, weight=1 returns hexB.
 */
export function mixHex(hexA: string, hexB: string, weight: number): string {
  const w = Math.max(0, Math.min(1, weight));
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a.r + (b.r - a.r) * w);
  const g = Math.round(a.g + (b.g - a.g) * w);
  const bl = Math.round(a.b + (b.b - a.b) * w);
  return `#${[r, g, bl].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

export function resolveFontStack(fontFamily?: string): string {
  if (!fontFamily || !fontFamily.trim()) {
    return FONT_FAMILY_OPTIONS[0].stack;
  }
  const preset = FONT_FAMILY_OPTIONS.find((f) => f.id === fontFamily);
  return preset ? preset.stack : fontFamily.trim();
}

/**
 * Fill in any missing or invalid fields in a user/persisted CustomThemeConfig.
 */
export function sanitizeCustomTheme(input?: Partial<CustomThemeConfig> | null): CustomThemeConfig {
  const baseMode: 'dark' | 'light' = input?.baseMode === 'light' ? 'light' : 'dark';
  const fallback = baseMode === 'light' ? DEFAULT_LIGHT_CUSTOM_THEME : DEFAULT_CUSTOM_THEME;
  const validRadii: ThemeBorderRadius[] = ['sharp', 'default', 'rounded', 'pill'];
  const borderRadius =
    input?.borderRadius && validRadii.includes(input.borderRadius)
      ? input.borderRadius
      : fallback.borderRadius;

  return {
    name: typeof input?.name === 'string' && input.name.trim() ? input.name.trim() : fallback.name,
    baseMode,
    background: normalizeHex(input?.background || '', fallback.background),
    surface: normalizeHex(input?.surface || '', fallback.surface),
    card: normalizeHex(input?.card || '', fallback.card),
    border: normalizeHex(input?.border || '', fallback.border),
    text: normalizeHex(input?.text || '', fallback.text),
    mutedText: normalizeHex(input?.mutedText || '', fallback.mutedText),
    accent: normalizeHex(input?.accent || '', fallback.accent),
    fontFamily: typeof input?.fontFamily === 'string' && input.fontFamily.trim()
      ? input.fontFamily.trim()
      : fallback.fontFamily,
    borderRadius,
    backgroundGlow: typeof input?.backgroundGlow === 'boolean'
      ? input.backgroundGlow
      : fallback.backgroundGlow,
    applyCssInAllModes: Boolean(input?.applyCssInAllModes),
    customCss: typeof input?.customCss === 'string' ? input.customCss : '',
  };
}

export interface ViewerThemePreference {
  theme: ThemeMode;
  customTheme?: CustomThemeConfig;
}

export function loadViewerThemeOverride(): ViewerThemePreference | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(getScopedViewerThemeKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ViewerThemePreference>;
    if (
      parsed.theme === 'dark' ||
      parsed.theme === 'light' ||
      parsed.theme === 'system' ||
      parsed.theme === 'custom'
    ) {
      return {
        theme: parsed.theme,
        customTheme: parsed.customTheme ? sanitizeCustomTheme(parsed.customTheme) : undefined,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveViewerThemeOverride(pref: ViewerThemePreference): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(getScopedViewerThemeKey(), JSON.stringify(pref));
  } catch {
    // ignore storage errors
  }
}

export function clearViewerThemeOverride(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(getScopedViewerThemeKey());
  } catch {
    // ignore storage errors
  }
}

export interface EffectiveThemeResolution {
  mode: ThemeMode;
  effectiveColorMode: 'dark' | 'light';
  isCustom: boolean;
  customTheme: CustomThemeConfig;
}

export function resolveEffectiveTheme(
  config: Pick<GitMarkConfig, 'theme' | 'customTheme'>,
  systemPrefersDark: boolean
): EffectiveThemeResolution {
  const mode: ThemeMode = config.theme || 'dark';
  const customTheme = sanitizeCustomTheme(config.customTheme);

  if (mode === 'custom') {
    return {
      mode,
      effectiveColorMode: customTheme.baseMode,
      isCustom: true,
      customTheme,
    };
  }

  if (mode === 'system') {
    return {
      mode,
      effectiveColorMode: systemPrefersDark ? 'dark' : 'light',
      isCustom: false,
      customTheme,
    };
  }

  return {
    mode,
    effectiveColorMode: mode === 'light' ? 'light' : 'dark',
    isCustom: false,
    customTheme,
  };
}

const DEFAULT_DARK_VARS: Record<string, string> = {
  '--gl-dark-950': '7 8 11',
  '--gl-dark-900': '12 14 20',
  '--gl-dark-850': '17 20 28',
  '--gl-dark-800': '23 27 38',
  '--gl-dark-750': '29 34 48',
  '--gl-dark-700': '37 43 61',
  '--gl-dark-600': '52 60 84',
  '--gl-dark-500': '79 91 125',
  '--gl-dark-400': '124 139 161',
  '--gl-dark-300': '166 180 201',
  '--gl-dark-200': '208 218 234',
  '--gl-dark-100': '238 243 251',
};

const DEFAULT_SLATE_VARS: Record<string, string> = {
  '--gl-slate-50': '248 250 252',
  '--gl-slate-100': '241 245 249',
  '--gl-slate-200': '226 232 240',
  '--gl-slate-300': '203 213 225',
  '--gl-slate-400': '148 163 184',
  '--gl-slate-500': '100 116 139',
  '--gl-slate-600': '71 85 105',
  '--gl-slate-700': '51 65 85',
  '--gl-slate-800': '30 41 59',
  '--gl-slate-900': '15 23 42',
  '--gl-slate-950': '2 6 23',
};

/**
 * Apply the resolved theme tokens, Tailwind CSS variables, and custom CSS to `document`.
 */
export function applyThemeToDocument(
  config: Pick<GitMarkConfig, 'theme' | 'customTheme'>,
  systemPrefersDark: boolean = true
): EffectiveThemeResolution {
  const resolved = resolveEffectiveTheme(config, systemPrefersDark);
  if (typeof document === 'undefined') {
    return resolved;
  }

  const root = document.documentElement;
  const { effectiveColorMode, isCustom, customTheme } = resolved;

  if (effectiveColorMode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.setAttribute('data-theme', resolved.mode);
  root.setAttribute('data-theme-base', effectiveColorMode);

  if (isCustom) {
    root.setAttribute('data-theme-radius', customTheme.borderRadius || 'default');
    root.setAttribute('data-theme-glow', customTheme.backgroundGlow === false ? 'off' : 'on');

    const { background, surface, card, border, text, mutedText, accent } = customTheme;

    // Semantic CSS variables for custom CSS authors and globals.css
    root.style.setProperty('--gl-bg', background);
    root.style.setProperty('--gl-surface', surface);
    root.style.setProperty('--gl-card', card);
    root.style.setProperty('--gl-border', border);
    root.style.setProperty('--gl-text', text);
    root.style.setProperty('--gl-muted', mutedText);
    root.style.setProperty('--gl-accent', accent);
    root.style.setProperty('--gl-accent-rgb', hexToRgbTriplet(accent));
    root.style.setProperty('--gl-surface-rgb', hexToRgbTriplet(surface));
    root.style.setProperty('--gl-card-rgb', hexToRgbTriplet(card));
    root.style.setProperty('--gl-text-rgb', hexToRgbTriplet(text));
    root.style.setProperty('--gl-font-sans', resolveFontStack(customTheme.fontFamily));

    // Accent shades
    root.style.setProperty('--gl-accent-400', hexToRgbTriplet(mixHex(accent, '#ffffff', 0.25)));
    root.style.setProperty('--gl-accent-500', hexToRgbTriplet(accent));
    root.style.setProperty('--gl-accent-600', hexToRgbTriplet(mixHex(accent, '#000000', 0.15)));

    if (customTheme.baseMode === 'dark') {
      // Map Tailwind `dark-*` palette to user's custom dark colors
      root.style.setProperty('--gl-dark-950', hexToRgbTriplet(background));
      root.style.setProperty('--gl-dark-900', hexToRgbTriplet(surface));
      root.style.setProperty('--gl-dark-850', hexToRgbTriplet(card));
      root.style.setProperty('--gl-dark-800', hexToRgbTriplet(mixHex(card, border, 0.55)));
      root.style.setProperty('--gl-dark-750', hexToRgbTriplet(border));
      root.style.setProperty('--gl-dark-700', hexToRgbTriplet(mixHex(border, text, 0.1)));
      root.style.setProperty('--gl-dark-600', hexToRgbTriplet(mixHex(border, text, 0.22)));
      root.style.setProperty('--gl-dark-500', hexToRgbTriplet(mixHex(mutedText, background, 0.2)));
      root.style.setProperty('--gl-dark-400', hexToRgbTriplet(mutedText));
      root.style.setProperty('--gl-dark-300', hexToRgbTriplet(mixHex(mutedText, text, 0.5)));
      root.style.setProperty('--gl-dark-200', hexToRgbTriplet(text));
      root.style.setProperty('--gl-dark-100', hexToRgbTriplet(mixHex(text, '#ffffff', 0.35)));

      Object.entries(DEFAULT_SLATE_VARS).forEach(([key, val]) => {
        root.style.setProperty(key, val);
      });
    } else {
      // Map Tailwind `slate-*` palette to user's custom light colors
      root.style.setProperty('--gl-slate-50', hexToRgbTriplet(background));
      root.style.setProperty('--gl-slate-100', hexToRgbTriplet(mixHex(background, border, 0.4)));
      root.style.setProperty('--gl-slate-200', hexToRgbTriplet(border));
      root.style.setProperty('--gl-slate-300', hexToRgbTriplet(mixHex(border, mutedText, 0.35)));
      root.style.setProperty('--gl-slate-400', hexToRgbTriplet(mixHex(mutedText, background, 0.2)));
      root.style.setProperty('--gl-slate-500', hexToRgbTriplet(mutedText));
      root.style.setProperty('--gl-slate-600', hexToRgbTriplet(mixHex(mutedText, text, 0.4)));
      root.style.setProperty('--gl-slate-700', hexToRgbTriplet(mixHex(mutedText, text, 0.7)));
      root.style.setProperty('--gl-slate-800', hexToRgbTriplet(mixHex(text, surface, 0.1)));
      root.style.setProperty('--gl-slate-900', hexToRgbTriplet(text));
      root.style.setProperty('--gl-slate-950', hexToRgbTriplet(mixHex(text, '#000000', 0.2)));

      Object.entries(DEFAULT_DARK_VARS).forEach(([key, val]) => {
        root.style.setProperty(key, val);
      });
    }
  } else {
    root.removeAttribute('data-theme-radius');
    root.removeAttribute('data-theme-glow');

    const isDarkMode = effectiveColorMode === 'dark';
    root.style.setProperty('--gl-bg', isDarkMode ? '#07080b' : '#f8fafc');
    root.style.setProperty('--gl-surface', isDarkMode ? '#0c0e14' : '#ffffff');
    root.style.setProperty('--gl-card', isDarkMode ? '#11141c' : '#ffffff');
    root.style.setProperty('--gl-border', isDarkMode ? '#1d2230' : '#e2e8f0');
    root.style.setProperty('--gl-text', isDarkMode ? '#d0daea' : '#0f172a');
    root.style.setProperty('--gl-muted', isDarkMode ? '#7c8ba1' : '#64748b');
    root.style.setProperty('--gl-accent', '#3b82f6');
    root.style.setProperty('--gl-accent-rgb', '59 130 246');
    root.style.setProperty('--gl-surface-rgb', isDarkMode ? '12 14 20' : '255 255 255');
    root.style.setProperty('--gl-card-rgb', isDarkMode ? '17 20 28' : '255 255 255');
    root.style.setProperty('--gl-text-rgb', isDarkMode ? '208 218 234' : '15 23 42');
    root.style.setProperty('--gl-font-sans', FONT_FAMILY_OPTIONS[0].stack);
    root.style.setProperty('--gl-accent-400', '96 165 250');
    root.style.setProperty('--gl-accent-500', '59 130 246');
    root.style.setProperty('--gl-accent-600', '37 99 235');

    Object.entries(DEFAULT_DARK_VARS).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
    Object.entries(DEFAULT_SLATE_VARS).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
  }

  // Inject or clean up user's Custom CSS
  const shouldInjectCustomCss =
    Boolean(customTheme.customCss.trim()) &&
    (isCustom || Boolean(customTheme.applyCssInAllModes));

  let styleEl = document.getElementById(CUSTOM_CSS_ELEMENT_ID) as HTMLStyleElement | null;
  if (shouldInjectCustomCss) {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = CUSTOM_CSS_ELEMENT_ID;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = customTheme.customCss;
  } else if (styleEl) {
    styleEl.remove();
  }

  return resolved;
}
