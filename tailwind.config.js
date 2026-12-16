import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        slate: {
          ...colors.slate,
          50: 'rgb(var(--gl-slate-50, 248 250 252) / <alpha-value>)',
          100: 'rgb(var(--gl-slate-100, 241 245 249) / <alpha-value>)',
          200: 'rgb(var(--gl-slate-200, 226 232 240) / <alpha-value>)',
          300: 'rgb(var(--gl-slate-300, 203 213 225) / <alpha-value>)',
          400: 'rgb(var(--gl-slate-400, 148 163 184) / <alpha-value>)',
          500: 'rgb(var(--gl-slate-500, 100 116 139) / <alpha-value>)',
          600: 'rgb(var(--gl-slate-600, 71 85 105) / <alpha-value>)',
          700: 'rgb(var(--gl-slate-700, 51 65 85) / <alpha-value>)',
          800: 'rgb(var(--gl-slate-800, 30 41 59) / <alpha-value>)',
          900: 'rgb(var(--gl-slate-900, 15 23 42) / <alpha-value>)',
          950: 'rgb(var(--gl-slate-950, 2 6 23) / <alpha-value>)',
        },
        blue: {
          ...colors.blue,
          400: 'rgb(var(--gl-accent-400, 96 165 250) / <alpha-value>)',
          500: 'rgb(var(--gl-accent-500, 59 130 246) / <alpha-value>)',
          600: 'rgb(var(--gl-accent-600, 37 99 235) / <alpha-value>)',
        },
        dark: {
          950: 'rgb(var(--gl-dark-950, 7 8 11) / <alpha-value>)',
          900: 'rgb(var(--gl-dark-900, 12 14 20) / <alpha-value>)',
          850: 'rgb(var(--gl-dark-850, 17 20 28) / <alpha-value>)',
          800: 'rgb(var(--gl-dark-800, 23 27 38) / <alpha-value>)',
          750: 'rgb(var(--gl-dark-750, 29 34 48) / <alpha-value>)',
          700: 'rgb(var(--gl-dark-700, 37 43 61) / <alpha-value>)',
          600: 'rgb(var(--gl-dark-600, 52 60 84) / <alpha-value>)',
          500: 'rgb(var(--gl-dark-500, 79 91 125) / <alpha-value>)',
          400: 'rgb(var(--gl-dark-400, 124 139 161) / <alpha-value>)',
          300: 'rgb(var(--gl-dark-300, 166 180 201) / <alpha-value>)',
          200: 'rgb(var(--gl-dark-200, 208 218 234) / <alpha-value>)',
          100: 'rgb(var(--gl-dark-100, 238 243 251) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--gl-accent-500, 59 130 246) / <alpha-value>)',
          hover: 'rgb(var(--gl-accent-600, 37 99 235) / <alpha-value>)',
        }
      },
      fontFamily: {
        sans: [
          'var(--gl-font-sans)',
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif'
        ],
        mono: [
          'JetBrains Mono',
          'Fira Code',
          'ui-monospace',
          'monospace'
        ],
      },
      boxShadow: {
        'glow-sm': '0 0 20px -5px rgb(var(--gl-accent-rgb, 59 130 246) / 0.15)',
        'card': '0 1px 2px 0 rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)',
        'card-hover': '0 8px 24px -4px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.12)',
      }
    },
  },
  plugins: [],
};
