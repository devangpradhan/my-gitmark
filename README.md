<div align="center">
  <img src="./public/images/Banner.png" alt="GitMark — Git-Backed Repository Bookmark Manager & CMS" width="100%" />

  <h1>GitMark</h1>
  <p>
    <strong>Open-source, Git-backed repository bookmark manager and developer directory.</strong><br />
    Bookmark, organize, rate, link to personal projects, encrypt privately, and commit directly to GitHub — zero backend or database required.
  </p>

  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT" /></a>
    <img src="https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white" alt="React 18" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Deploy-GitHub%20Pages-222?logo=github" alt="GitHub Pages" />
  </p>
</div>

---

## Why GitMark?

GitHub Stars only give you flat lists without nested folders, personal project links, workflow statuses, or private evaluation notes. **GitMark** turns a single JSON file ([data/gitmark.json](data/gitmark.json)) in your repository into a fast, static, searchable CMS hosted for free on GitHub Pages, Cloudflare Pages, or Netlify.

---

## Key Features

- **Nested Categories & Directories** — Group repositories cleanly into top-level categories and sub-directories with live counts and easy management.
- **Personal Projects Linking** — Maintain your own list of personal projects, tag any library or repo with one or multiple projects, and add/manage repositories directly inside a project view.
- **Instant Command Search & Filtering** — Press `/` to focus search (and `Esc` to clear) across repo names, descriptions, languages, notes, `#tags`, and linked project names, plus filter by status (`Production`, `Testing`, `Bookmarked`, `Archived`) or pinned items.
- **GitHub API Metadata & Star Importer** — Fetch live stars, forks, primary language, license, topics, and avatars automatically, or bulk-import your starred repositories with pagination and duplicate detection.
- **Zero-Backend Git Storage** — Edit locally in **Admin** mode, preview changes, and commit straight to `data/gitmark.json` via the GitHub Contents API — or switch to **Reader** mode for a clean public showcase.
- **Security & Privacy Controls** — Lock CRUD actions behind an **Admin Passcode** or **GitHub write PAT**, and optionally enable **AES-256-GCM Private Encrypted Vault** so only people with your Access Passphrase can view your list.
- **Theme & Custom CSS Studio** — Switch between `dark`, `light`, `system`, or create fully custom color palettes, typography, border radius, and custom CSS overrides.
- **Markdown & JSON Export / Import** — Generate a formatted `README.md` awesome-list (grouped by categories, directories, and personal projects) or download/restore full JSON backups.

---

## Step-by-Step Deployment Guide

### Option A: Deploy Free on GitHub Pages (Public Repository)

> **Note:** GitHub Free plans only allow GitHub Pages on **Public** repositories. If you want your repository to remain **Private**, follow [Option B (Cloudflare Pages / Netlify / Vercel)](#option-b-deploy-a-private-repository-cloudflare-pages--netlify--vercel) or [Option C (Private Vault Encryption)](#option-c-enable-admin-lock--share-only-encrypted-vault).

#### Step 1: Create Your Copy of the Repository
1. Open [https://github.com/devangpradhan/GitMark](https://github.com/devangpradhan/GitMark).
2. Click **Use this template → Create a new repository** (for a clean fresh repo) **or** click **Fork**.
3. Keep the repository **Public** and leave **Include all branches** unchecked (only the `main` branch is needed).

#### Step 2: Enable GitHub Pages via GitHub Actions
1. Open your new repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
   > **Important:** Do **not** select *Deploy from a branch*. Serving raw `index.html` from `main` without building will show a blank page (`/src/main.tsx` 404).

#### Step 3: Run the First Deployment Workflow
1. Go to the **Actions** tab in your repository.
2. Select **Deploy GitMark to GitHub Pages** on the left sidebar.
3. Click **Run workflow** (Branch: `main`) → **Run workflow**.
4. Wait ~1–2 minutes for `build` (`typecheck` + `test` + `vite build`) and `deploy` to finish. Your live URL will appear at:
   `https://<your-username>.github.io/<your-repo-name>/`

#### Step 4: Create a Fine-Grained Personal Access Token (PAT)
To save bookmarks from the web UI directly into `data/gitmark.json`:
1. Click your GitHub profile picture (top right) → **Settings** *(Account settings, not repository settings)*.
2. Scroll down to **Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
3. Configure the token:
   - **Token name:** e.g. `gitmark-cms`
   - **Repository access:** Select **Only select repositories** → pick your GitMark repository (`<your-username>/<your-repo-name>`).
   - **Repository permissions:**
     - **Contents:** `Read and write`
     - **Metadata:** `Read-only` *(selected automatically)*
4. Click **Generate token** and copy the token (`github_pat_...`).

#### Step 5: Configure the App & Push Your First Commit
1. Open your deployed site (`https://<your-username>.github.io/<your-repo-name>/`).
2. Click **Already forked? Configure** on the landing page *(or click **Open Workspace → Admin → Settings ⚙️**)*.
3. Fill in the **Settings** modal:
   - **GitHub personal access token:** Paste your `github_pat_...` token *(stored only in your browser's `localStorage`)*.
   - **Repository:** `<your-username>/<your-repo-name>` *(auto-detected on `*.github.io` if left as `username/gitmark`)*.
   - **Branch:** `main`
   - **Data file path:** `data/gitmark.json`
   - **Show landing page to first-time visitors:** Uncheck if you want your site to open straight into your bookmark workspace.
4. Click **Save settings**, then click **Commit → Commit and push** to save your configuration to `data/gitmark.json`.

---

### Option B: Deploy a Private Repository (Cloudflare Pages / Netlify / Vercel)

If you want your repository to be **Private** for free with its own live URL:

1. Create your repository from the template with **Private** visibility.
2. Connect the private repository to **Cloudflare Pages**, **Netlify**, or **Vercel**:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node version:** `20`
3. Deploy the site to get a free URL (e.g., `https://my-gitmark.pages.dev` or `https://my-gitmark.netlify.app`).
4. Open the deployed site → **Settings (⚙️)** → set **Repository** explicitly to `<your-username>/<your-private-repo>` + paste your Fine-Grained PAT → **Save settings** → **Commit** once.
5. *(Optional)* On **Cloudflare Pages**, enable **Cloudflare Zero Trust → Access** (free tier) to require an email OTP login before anyone can open your URL.

> **No extra hosting needed alternative:** You can also keep a **Private** data repo (`<you>/my-gitmark`) and manage it directly from the public app (`https://devangpradhan.github.io/GitMark/`) by pointing **Settings → Repository** to `<you>/my-gitmark` with your PAT.

---

### Option C: Enable Admin Lock & Share-Only Encrypted Vault

To ensure **only the Admin can add/edit/delete** and **only people with your passphrase can view your list**:

1. In **Admin** mode, click the **Shield** icon in the navbar (or **Settings → Security & Privacy → Configure**).
2. **Admin-Only CRUD Lock:** Enable it and set an **Admin Passcode** (stored as a salted PBKDF2-SHA256 hash). Visitors stay in locked **Read-Only** mode; only the Admin Passcode or a GitHub PAT with push permission unlocks CRUD.
3. **Private Encrypted Vault (Optional):** Enable it and set an **Access Passphrase**. On **Commit**, all repositories, categories, directories, tags, and personal projects are encrypted client-side with **AES-256-GCM** before pushing to GitHub — nobody can view your list without the Access Passphrase.
4. Click **Save security** and then **Commit** your changes.

---

## How to Use

### 1. Choose Your View (`Reader` vs `Admin`) & Landing Page
- First-time visitors see the **Landing Page** with **Try Live Demo**, **Fork & Deploy Free**, and **Already forked? Configure**.
- Click **Open Workspace** (or click the **GitMark** logo in the top bar anytime to switch back to the overview).
- Use the **Reader / Admin** toggle in the navbar:
  - **Reader** gives visitors a clean, distraction-free directory.
  - **Admin** unlocks adding/editing repos, categories, directories, personal projects, star importing, and committing to GitHub.

### 2. Add Repositories & Import GitHub Stars
- Click **Add repo**, enter `owner/repo` or a full GitHub URL, and press **Enter** (or click **Fetch**) to pull stars, forks, primary language, license, topics, and owner avatar.
- Assign a **Category**, **Directory**, **Status** (`Bookmarked`, `Testing`, `Production`, `Archived`), **Rating** (`1–5★`), custom `#tags`, personal **Notes**, and optional **Pin**.
- To bulk-import existing stars, click **Import stars**, enter a GitHub username, choose a target category/directory, and use **Load more stars** to paginate.

### 3. Tag Libraries with Personal Projects
- Create projects in the sidebar's **Projects** section (`+`) or inline inside the **Add / Edit repo** modal.
- Tag any repository with **one or multiple personal projects**, or click a project pill on any card to filter by that project.
- Open any project from the sidebar to see its stack, click **Manage project repos** to check/uncheck existing bookmarks, or click **Add repo** to add a new repository directly inside that project.

### 4. Search, Filter & Shortcuts
- Press **`/`** anywhere to focus the search bar (searches repo names, descriptions, languages, notes, `#tags`, and linked project names). Press **`Esc`** to clear or unfocus.
- Combine sidebar filters (**Views**, **Directories**, **Status**, **Projects**, **Tags**) with **Sort** (`Stars`, `Rating`, `Updated`, `Name`).

### 5. Customize Theme & Export Data
- Click the **Palette** icon in the navbar to switch between `dark`, `light`, `system`, preset themes, or custom colors, fonts, border radius, and live CSS.
- Click the **Export** icon to copy/download a formatted `README.md` list or export/import a full `.json` backup.

---

## Troubleshooting

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **Blank white page on GitHub Pages** (`/src/main.tsx` 404) | Pages Source is set to *Deploy from a branch* | Go to **Settings → Pages → Source → GitHub Actions**, then run **Deploy GitMark to GitHub Pages** in **Actions**. |
| **`Resource not accessible by personal access token`** | Token does not cover the repository shown in **Settings → Repository** | Edit your Fine-Grained PAT under **Developer settings** → add the exact target repo under **Only select repositories** with **Contents: Read and write**, and verify **Settings → Repository** matches `owner/repo`. |
| **GitHub Pages says "Upgrade to enable Pages"** | Repository is **Private** on a GitHub Free plan | Make the repo **Public** (optionally enable **Private Encrypted Vault**), or deploy the private repo on **Cloudflare Pages / Netlify / Vercel**. |
| **Wrong target repo cached across forks on `*.github.io`** | Old localStorage cache from another repo | Update to the latest version (storage keys are scoped per repo subpath) or click **Discard** / re-save **Settings → Repository**. |

---

## Local Development

```bash
git clone https://github.com/devangpradhan/GitMark.git
cd GitMark
npm install
npm run dev
```

The development server starts at `http://localhost:3000`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run unit tests via `scripts/run-tests.mjs` |
| `npm run build` | Typecheck and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Project Structure

```text
.
├── .github/workflows/deploy.yml
├── data/
│   └── gitmark.json
├── public/
│   ├── favico/
│   │   ├── android-chrome-192x192.png
│   │   ├── android-chrome-512x512.png
│   │   ├── apple-touch-icon.png
│   │   ├── favicon-16x16.png
│   │   ├── favicon-32x32.png
│   │   ├── favicon.ico
│   │   └── site.webmanifest
│   └── images/
│       ├── Banner.png
│       └── heroimg.png
├── scripts/
│   └── run-tests.mjs
├── src/
│   ├── components/
│   │   ├── cms/
│   │   ├── common/
│   │   ├── directories/
│   │   ├── export/
│   │   ├── landing/
│   │   ├── projects/
│   │   ├── repos/
│   │   └── security/
│   ├── data/
│   ├── services/
│   ├── styles/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
├── tests/
│   └── gitmark.test.ts
├── CONTRIBUTING.md
├── LICENSE
├── index.html
├── package.json
└── vite.config.ts
```

---

## Contributing

Contributions, bug reports, and feature ideas are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

Released under the [MIT License](LICENSE).
