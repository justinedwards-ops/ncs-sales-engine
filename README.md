# NCS Sales Engine

Metal & Polymer Bar Quoting Tool — built for NCS Industrial sales staff.

Calculates theoretical weight, +8% wastage buffer, cutting charges, and VAT for Special Steel, Stainless Steel, Bronze & Brass, and Supamide bars across Round, Hex, Square, and Hollow profiles.

**Live at:** `https://YOUR_USERNAME.github.io/ncs-sales-engine/`

---

## Quick Start (Local)

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`

---

## Deploy to GitHub Pages (One-Time Setup)

### Step 1 — Create the repo on GitHub

1. Go to [github.com/new](https://github.com/new)
2. Name it `ncs-sales-engine`
3. Set it to **Public** (required for free GitHub Pages)
4. Do **NOT** tick "Add a README" — we already have one
5. Click **Create repository**

### Step 2 — Push this code

GitHub will show you instructions. Run these in your terminal from inside this folder:

```bash
git init
git add .
git commit -m "Initial commit — NCS Sales Engine"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ncs-sales-engine.git
git push -u origin main
```

> Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3 — Enable GitHub Pages

1. Go to your repo → **Settings** → **Pages** (left sidebar)
2. Under **Source**, select **GitHub Actions**
3. That's it — the included workflow file handles the rest

### Step 4 — Wait ~2 minutes

The Actions workflow will build and deploy automatically. Your site will be live at:

```
https://YOUR_USERNAME.github.io/ncs-sales-engine/
```

Every future `git push` to `main` auto-deploys within ~90 seconds.

---

## Updating the App

Edit files locally, then:

```bash
git add .
git commit -m "Updated pricing / layout / etc"
git push
```

GitHub Actions rebuilds and redeploys automatically.

---

## Tech Stack

- **React 18** + **Vite 5** — fast builds
- **Tailwind CSS** — NCS dark industrial theme
- **Lucide React** — iconography
- **GitHub Pages** — free static hosting
- Zero backend, zero API keys, zero cost

---

© 2026 NCS Industrial · Richards Bay, ZA
