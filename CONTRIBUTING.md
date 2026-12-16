# Contributing to GitMark

Thanks for considering contributing to GitMark!

## Development Setup

1. Fork and clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
4. Run checks before opening a pull request:
   ```bash
   npm test
   npm run build
   ```

## Guidelines

- Keep TypeScript strict mode clean (`npm run build` runs `tsc && vite build`).
- Avoid committing `node_modules/`, `dist/`, or personal access tokens.
- Keep `data/gitmark.json` clean unless your PR intentionally updates the default seed catalog.
- Write concise commit messages (e.g., `feat: ...`, `fix: ...`, `docs: ...`).
