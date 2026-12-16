import React, { useState, useEffect } from 'react';
import {
  X,
  Palette,
  Sun,
  Moon,
  Monitor,
  Sparkles,
  Code2,
  Sliders,
  Check,
  RotateCcw,
  Upload,
  Download,
  Trash2,
  Plus,
  Star,
} from 'lucide-react';
import { CustomThemeConfig, ThemeBorderRadius, ThemeMode } from '../../types';
import {
  CUSTOM_CSS_SNIPPETS,
  DEFAULT_CUSTOM_THEME,
  DEFAULT_LIGHT_CUSTOM_THEME,
  FONT_FAMILY_OPTIONS,
  THEME_PRESETS,
  isValidHex,
  sanitizeCustomTheme,
} from '../../services/themeService';

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeMode;
  currentCustomTheme?: CustomThemeConfig;
  isCmsMode: boolean;
  onPreview: (theme: ThemeMode, customTheme: CustomThemeConfig) => void;
  onSave: (theme: ThemeMode, customTheme: CustomThemeConfig) => void;
  onResetToSiteDefault?: () => void;
  hasViewerOverride?: boolean;
}

type ActiveTab = 'presets' | 'customize' | 'css';

const COLOR_FIELDS: Array<{
  key: keyof Pick<
    CustomThemeConfig,
    'background' | 'surface' | 'card' | 'border' | 'text' | 'mutedText' | 'accent'
  >;
  label: string;
  hint: string;
}> = [
  { key: 'background', label: 'Page Background', hint: 'Main canvas & footer' },
  { key: 'surface', label: 'Surface', hint: 'Navbar, sidebar & modals' },
  { key: 'card', label: 'Card & Inputs', hint: 'Repo cards & form fields' },
  { key: 'border', label: 'Borders', hint: 'Dividers & outlines' },
  { key: 'text', label: 'Primary Text', hint: 'Body & headings' },
  { key: 'mutedText', label: 'Muted Text', hint: 'Descriptions & labels' },
  { key: 'accent', label: 'Accent', hint: 'Links, highlights & glow' },
];

const RADIUS_OPTIONS: Array<{ id: ThemeBorderRadius; label: string }> = [
  { id: 'sharp', label: 'Sharp' },
  { id: 'default', label: 'Default' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'pill', label: 'Soft' },
];

export const ThemeModal: React.FC<ThemeModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  currentCustomTheme,
  isCmsMode,
  onPreview,
  onSave,
  onResetToSiteDefault,
  hasViewerOverride = false,
}) => {
  const [draftTheme, setDraftTheme] = useState<ThemeMode>(currentTheme);
  const [draftCustom, setDraftCustom] = useState<CustomThemeConfig>(() =>
    sanitizeCustomTheme(currentCustomTheme)
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>(
    currentTheme === 'custom' ? 'customize' : 'presets'
  );
  const [hexInputs, setHexInputs] = useState<Record<string, string>>({});
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const sanitized = sanitizeCustomTheme(currentCustomTheme);
      setDraftTheme(currentTheme);
      setDraftCustom(sanitized);
      setHexInputs({
        background: sanitized.background,
        surface: sanitized.surface,
        card: sanitized.card,
        border: sanitized.border,
        text: sanitized.text,
        mutedText: sanitized.mutedText,
        accent: sanitized.accent,
      });
      setActiveTab(currentTheme === 'custom' && sanitized.customCss ? 'css' : currentTheme === 'custom' ? 'customize' : 'presets');
      setSavedFeedback(false);
    }
  }, [isOpen, currentTheme, currentCustomTheme]);

  // Live preview whenever draft changes while modal is open
  useEffect(() => {
    if (isOpen) {
      onPreview(draftTheme, draftCustom);
    }
  }, [isOpen, draftTheme, draftCustom, onPreview]);

  if (!isOpen) return null;

  const updateCustomAndPreview = (
    updater: (prev: CustomThemeConfig) => CustomThemeConfig,
    forceCustomMode: boolean = true
  ) => {
    if (forceCustomMode) {
      setDraftTheme('custom');
    }
    setDraftCustom((prev) => {
      const next = updater(prev);
      setHexInputs({
        background: next.background,
        surface: next.surface,
        card: next.card,
        border: next.border,
        text: next.text,
        mutedText: next.mutedText,
        accent: next.accent,
      });
      return next;
    });
  };

  const handleApplyPreset = (presetTheme: CustomThemeConfig) => {
    updateCustomAndPreview((prev) => ({
      ...presetTheme,
      // Keep user's custom CSS when switching color presets
      customCss: prev.customCss,
      applyCssInAllModes: prev.applyCssInAllModes,
    }));
  };

  const handleBaseModeSwitch = (baseMode: 'dark' | 'light') => {
    const baseTemplate =
      baseMode === 'light' ? DEFAULT_LIGHT_CUSTOM_THEME : DEFAULT_CUSTOM_THEME;
    updateCustomAndPreview((prev) => ({
      ...baseTemplate,
      name: prev.name,
      fontFamily: prev.fontFamily,
      borderRadius: prev.borderRadius,
      customCss: prev.customCss,
      applyCssInAllModes: prev.applyCssInAllModes,
    }));
  };

  const handleColorHexChange = (
    key: (typeof COLOR_FIELDS)[number]['key'],
    rawValue: string
  ) => {
    setHexInputs((prev) => ({ ...prev, [key]: rawValue }));
    if (isValidHex(rawValue)) {
      setDraftTheme('custom');
      setDraftCustom((prev) => ({
        ...prev,
        [key]: rawValue.trim().toLowerCase(),
      }));
    }
  };

  const handleInsertSnippet = (snippetCss: string) => {
    updateCustomAndPreview(
      (prev) => ({
        ...prev,
        customCss: prev.customCss.trim()
          ? `${prev.customCss.trimEnd()}\n\n${snippetCss}`
          : snippetCss,
      }),
      draftTheme === 'custom' || !draftCustom.applyCssInAllModes
    );
  };

  const handleImportCssFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    updateCustomAndPreview(
      (prev) => ({ ...prev, customCss: text }),
      draftTheme === 'custom' || !draftCustom.applyCssInAllModes
    );
    e.target.value = '';
  };

  const handleDownloadCssFile = () => {
    const blob = new Blob([draftCustom.customCss || '/* GitMark Custom CSS */\n'], {
      type: 'text/css;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gitmark-custom-theme.css';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetAll = () => {
    setDraftTheme('dark');
    const resetCustom = { ...DEFAULT_CUSTOM_THEME };
    setDraftCustom(resetCustom);
    setHexInputs({
      background: resetCustom.background,
      surface: resetCustom.surface,
      card: resetCustom.card,
      border: resetCustom.border,
      text: resetCustom.text,
      mutedText: resetCustom.mutedText,
      accent: resetCustom.accent,
    });
  };

  const handleCancel = () => {
    onPreview(currentTheme, sanitizeCustomTheme(currentCustomTheme));
    onClose();
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeCustomTheme(draftCustom);
    onSave(draftTheme, clean);
    setSavedFeedback(true);
    setTimeout(() => {
      setSavedFeedback(false);
      onClose();
    }, 350);
  };

  const isPresetFont = FONT_FAMILY_OPTIONS.some((f) => f.id === draftCustom.fontFamily);
  const cssLineCount = draftCustom.customCss
    ? draftCustom.customCss.split('\n').length
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-xl bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-750 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-dark-750 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-blue-500" />
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
              Theme & Custom CSS Studio
            </h3>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-dark-200"
            aria-label="Close theme customizer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
            {/* Theme Mode Selector */}
            <div>
              <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1.5">
                Theme Mode
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'system', label: 'System', icon: Monitor },
                    { id: 'custom', label: 'Custom', icon: Palette },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = draftTheme === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setDraftTheme(m.id)}
                      className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border font-medium transition-all ${
                        active
                          ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400'
                          : 'bg-slate-50 dark:bg-dark-850 border-slate-200 dark:border-dark-750 text-slate-600 dark:text-dark-300 hover:border-slate-300 dark:hover:border-dark-600'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500 dark:text-dark-400">
                {isCmsMode
                  ? 'Changes save to your site config and can be committed to GitHub.'
                  : 'Reader mode: saved locally in your browser without altering site data.'}
              </p>
            </div>

            {/* Customizer Sub-tabs */}
            <div className="flex items-center gap-1 border-b border-slate-200 dark:border-dark-750">
              <button
                type="button"
                onClick={() => setActiveTab('presets')}
                className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
                  activeTab === 'presets'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-dark-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Presets</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('customize')}
                className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
                  activeTab === 'customize'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-dark-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Colors & Style</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('css')}
                className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
                  activeTab === 'css'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-dark-200'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Custom CSS</span>
                {draftCustom.customCss.trim() && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-blue-500/15 text-blue-500">
                    ON
                  </span>
                )}
              </button>
            </div>

            {/* Tab 1: Presets */}
            {activeTab === 'presets' && (
              <div className="space-y-3">
                <p className="text-[11px] text-slate-500 dark:text-dark-400">
                  Pick a starter theme to switch into <span className="font-medium">Custom</span> mode, then fine-tune any color or add your own CSS.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected =
                      draftTheme === 'custom' &&
                      draftCustom.background === preset.theme.background &&
                      draftCustom.accent === preset.theme.accent &&
                      draftCustom.card === preset.theme.card;

                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset.theme)}
                        className={`text-left p-3 rounded-lg border transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-500/10'
                            : 'border-slate-200 dark:border-dark-750 bg-slate-50 dark:bg-dark-850 hover:border-slate-300 dark:hover:border-dark-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {preset.name}
                          </span>
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-dark-800 text-slate-600 dark:text-dark-300">
                            {preset.theme.baseMode}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-dark-400 mb-2.5">
                          {preset.description}
                        </p>
                        {/* Palette Swatch Strip */}
                        <div className="flex items-center gap-1.5">
                          {[
                            preset.theme.background,
                            preset.theme.surface,
                            preset.theme.card,
                            preset.theme.border,
                            preset.theme.text,
                            preset.theme.accent,
                          ].map((hex, idx) => (
                            <span
                              key={idx}
                              className="w-4 h-4 rounded-full border border-black/20 dark:border-white/15 shrink-0"
                              style={{ backgroundColor: hex }}
                              title={hex}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 2: Colors & Style */}
            {activeTab === 'customize' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                      Custom theme name
                    </label>
                    <input
                      type="text"
                      value={draftCustom.name || ''}
                      onChange={(e) =>
                        updateCustomAndPreview((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      placeholder="My Custom Theme"
                      className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                      Base contrast mode
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleBaseModeSwitch('dark')}
                        className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md border font-medium transition-colors ${
                          draftCustom.baseMode === 'dark'
                            ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400'
                            : 'bg-slate-100 dark:bg-dark-850 border-slate-200 dark:border-dark-750 text-slate-600 dark:text-dark-300'
                        }`}
                      >
                        <Moon className="w-3 h-3" />
                        <span>Dark base</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBaseModeSwitch('light')}
                        className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md border font-medium transition-colors ${
                          draftCustom.baseMode === 'light'
                            ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400'
                            : 'bg-slate-100 dark:bg-dark-850 border-slate-200 dark:border-dark-750 text-slate-600 dark:text-dark-300'
                        }`}
                      >
                        <Sun className="w-3 h-3" />
                        <span>Light base</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Color Pickers */}
                <div>
                  <label className="block font-medium text-slate-600 dark:text-dark-400 mb-2">
                    Theme Colors
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {COLOR_FIELDS.map((field) => {
                      const hexVal = hexInputs[field.key] ?? draftCustom[field.key];
                      const valid = isValidHex(hexVal);
                      return (
                        <div
                          key={field.key}
                          className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-750"
                        >
                          <div className="min-w-0">
                            <div className="font-medium text-slate-800 dark:text-dark-100 truncate">
                              {field.label}
                            </div>
                            <div className="text-[10px] text-slate-400 dark:text-dark-400 truncate">
                              {field.hint}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <input
                              type="color"
                              value={draftCustom[field.key]}
                              onChange={(e) =>
                                handleColorHexChange(field.key, e.target.value)
                              }
                              aria-label={`${field.label} color picker`}
                              className="w-7 h-7 rounded cursor-pointer border border-slate-300 dark:border-dark-600 bg-transparent p-0"
                            />
                            <input
                              type="text"
                              value={hexVal}
                              onChange={(e) =>
                                handleColorHexChange(field.key, e.target.value)
                              }
                              aria-label={`${field.label} hex code`}
                              className={`w-20 px-2 py-1 rounded font-mono text-[11px] bg-white dark:bg-dark-900 border focus:outline-none ${
                                valid
                                  ? 'border-slate-200 dark:border-dark-700 text-slate-900 dark:text-white'
                                  : 'border-rose-500 text-rose-500'
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Typography, Radius & Glow */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                      Font family
                    </label>
                    <select
                      value={isPresetFont ? draftCustom.fontFamily : 'custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateCustomAndPreview((prev) => ({
                          ...prev,
                          fontFamily: val === 'custom' ? "'Poppins', sans-serif" : val,
                        }));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white focus:outline-none"
                    >
                      {FONT_FAMILY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                      <option value="custom">Custom CSS Font Stack</option>
                    </select>
                    {!isPresetFont && (
                      <input
                        type="text"
                        value={draftCustom.fontFamily || ''}
                        onChange={(e) =>
                          updateCustomAndPreview((prev) => ({
                            ...prev,
                            fontFamily: e.target.value,
                          }))
                        }
                        placeholder="'Fira Sans', sans-serif"
                        className="mt-1.5 w-full px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-slate-900 dark:text-white font-mono text-[11px] focus:outline-none"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block font-medium text-slate-600 dark:text-dark-400 mb-1">
                      Corner radius
                    </label>
                    <div className="grid grid-cols-4 gap-1">
                      {RADIUS_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateCustomAndPreview((prev) => ({
                              ...prev,
                              borderRadius: opt.id,
                            }))
                          }
                          className={`py-1.5 rounded-md border font-medium text-[11px] transition-colors ${
                            (draftCustom.borderRadius || 'default') === opt.id
                              ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400'
                              : 'bg-slate-100 dark:bg-dark-850 border-slate-200 dark:border-dark-750 text-slate-600 dark:text-dark-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <label className="mt-2 flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-600 dark:text-dark-300">
                      <input
                        type="checkbox"
                        checked={draftCustom.backgroundGlow !== false}
                        onChange={(e) =>
                          updateCustomAndPreview((prev) => ({
                            ...prev,
                            backgroundGlow: e.target.checked,
                          }))
                        }
                        className="rounded border-slate-300 text-blue-600 w-3.5 h-3.5"
                      />
                      <span>Enable top radial accent glow</span>
                    </label>
                  </div>
                </div>

                {/* Live Mini Preview Card */}
                <div
                  className="p-3.5 rounded-lg border transition-all"
                  style={{
                    backgroundColor: draftCustom.background,
                    borderColor: draftCustom.border,
                    color: draftCustom.text,
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="text-[10px] font-mono uppercase tracking-wider"
                      style={{ color: draftCustom.mutedText }}
                    >
                      Live Palette Preview
                    </span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-medium text-white"
                      style={{ backgroundColor: draftCustom.accent }}
                    >
                      Accent Pill
                    </span>
                  </div>
                  <div
                    className="p-3 rounded-md border"
                    style={{
                      backgroundColor: draftCustom.card,
                      borderColor: draftCustom.border,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs" style={{ color: draftCustom.accent }}>
                        facebook/react
                      </span>
                      <span
                        className="flex items-center gap-1 text-[11px] font-mono"
                        style={{ color: draftCustom.mutedText }}
                      >
                        <Star className="w-3 h-3" /> 230k
                      </span>
                    </div>
                    <p className="text-[11px] mt-1" style={{ color: draftCustom.mutedText }}>
                      The library for web and native user interfaces.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Custom CSS */}
            {activeTab === 'css' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700 dark:text-dark-200">
                    <input
                      type="checkbox"
                      checked={Boolean(draftCustom.applyCssInAllModes)}
                      onChange={(e) =>
                        updateCustomAndPreview(
                          (prev) => ({
                            ...prev,
                            applyCssInAllModes: e.target.checked,
                          }),
                          false
                        )
                      }
                      className="rounded border-slate-300 text-blue-600 w-3.5 h-3.5"
                    />
                    <span>Apply custom CSS in Dark / Light / System modes too</span>
                  </label>

                  <div className="flex items-center gap-1.5">
                    <label className="flex items-center gap-1 px-2 py-1 rounded bg-slate-100 dark:bg-dark-800 hover:bg-slate-200 dark:hover:bg-dark-750 text-slate-700 dark:text-dark-200 cursor-pointer font-medium">
                      <Upload className="w-3 h-3" />
                      <span>Load .css</span>
                      <input
                        type="file"
                        accept=".css,text/css"
                        onChange={handleImportCssFile}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleDownloadCssFile}
                      className="flex items-center gap-1 px-2 py-1 rounded bg-slate-100 dark:bg-dark-800 hover:bg-slate-200 dark:hover:bg-dark-750 text-slate-700 dark:text-dark-200 font-medium"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export .css</span>
                    </button>
                    {draftCustom.customCss.trim() && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCustomAndPreview((prev) => ({ ...prev, customCss: '' }), false)
                        }
                        className="flex items-center gap-1 px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-medium"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Snippets */}
                <div>
                  <span className="block text-[11px] font-medium text-slate-500 dark:text-dark-400 mb-1.5">
                    Quick CSS Snippets (click to append):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {CUSTOM_CSS_SNIPPETS.map((snippet) => (
                      <button
                        key={snippet.id}
                        type="button"
                        onClick={() => handleInsertSnippet(snippet.css)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 dark:bg-dark-850 hover:bg-slate-200 dark:hover:bg-dark-800 border border-slate-200 dark:border-dark-750 text-slate-700 dark:text-dark-200 text-[11px] font-medium transition-colors"
                      >
                        <Plus className="w-3 h-3 text-blue-500" />
                        <span>{snippet.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* CSS Editor */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-medium text-slate-600 dark:text-dark-400">
                      Custom CSS
                    </label>
                    <span className="font-mono text-[10px] text-slate-400 dark:text-dark-500">
                      {cssLineCount} lines · {draftCustom.customCss.length} chars
                    </span>
                  </div>
                  <textarea
                    rows={9}
                    value={draftCustom.customCss}
                    onChange={(e) => {
                      const val = e.target.value;
                      const shouldSwitchToCustom =
                        draftTheme !== 'custom' && !draftCustom.applyCssInAllModes && Boolean(val.trim());
                      updateCustomAndPreview(
                        (prev) => ({ ...prev, customCss: val }),
                        shouldSwitchToCustom
                      );
                    }}
                    spellCheck={false}
                    placeholder={`/* Write any CSS here — updates live!\n   Useful selectors: .gl-app, .gl-navbar, .gl-sidebar, .gl-main, .gl-repo-grid, .gl-repo-card, .gl-footer\n   CSS Variables: var(--gl-bg), var(--gl-surface), var(--gl-card), var(--gl-border), var(--gl-text), var(--gl-muted), var(--gl-accent) */\n\n.gl-repo-card {\n  border-radius: 14px;\n}`}
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-950 text-slate-100 border border-slate-700 dark:border-dark-700 font-mono text-[11px] leading-relaxed focus:outline-none focus:border-blue-500 resize-y"
                  />
                </div>

                {/* CSS Reference */}
                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-dark-850 border border-slate-200 dark:border-dark-750 text-[11px] text-slate-500 dark:text-dark-400 space-y-1">
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-dark-200">Classes:</span>{' '}
                    <span className="font-mono">.gl-app</span>,{' '}
                    <span className="font-mono">.gl-navbar</span>,{' '}
                    <span className="font-mono">.gl-sidebar</span>,{' '}
                    <span className="font-mono">.gl-main</span>,{' '}
                    <span className="font-mono">.gl-repo-grid</span>,{' '}
                    <span className="font-mono">.gl-repo-card</span>,{' '}
                    <span className="font-mono">.gl-footer</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700 dark:text-dark-200">Variables:</span>{' '}
                    <span className="font-mono">--gl-bg</span>,{' '}
                    <span className="font-mono">--gl-surface</span>,{' '}
                    <span className="font-mono">--gl-card</span>,{' '}
                    <span className="font-mono">--gl-border</span>,{' '}
                    <span className="font-mono">--gl-text</span>,{' '}
                    <span className="font-mono">--gl-muted</span>,{' '}
                    <span className="font-mono">--gl-accent</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-dark-750 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-dark-900">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetAll}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-md text-slate-600 dark:text-dark-400 hover:bg-slate-200/60 dark:hover:bg-dark-800 font-medium transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              {hasViewerOverride && onResetToSiteDefault && (
                <button
                  type="button"
                  onClick={() => {
                    onResetToSiteDefault();
                    onClose();
                  }}
                  className="px-2.5 py-1.5 rounded-md text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 font-medium transition-colors"
                >
                  Use site default
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="px-3 py-1.5 rounded-md text-slate-600 dark:text-dark-400 hover:bg-slate-100 dark:hover:bg-dark-800 font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1 px-4 py-1.5 rounded-md bg-slate-900 text-white dark:bg-dark-100 dark:text-dark-950 font-medium hover:bg-slate-800 dark:hover:bg-white transition-colors"
              >
                {savedFeedback ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Applied</span>
                  </>
                ) : (
                  <span>Save theme</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
