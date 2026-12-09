# Portfolio

My personal portfolio site. Written in **TypeScript** with **Vite** (no framework) and hosted free on **GitHub Pages**.

## Edit the content

All the text, links and projects live in one file: `src/data.ts`. Change it, save, and the site updates.

- Add a screenshot to a project: put the image in `public/images/`, then add it to that project's `shots` list in `src/data.ts`.
- Add my resume: save the PDF as `public/Chester_Peregrino_Resume.pdf`. The "Download resume" button stays hidden until that file exists.

## Run it on your computer (or in a Codespace)

Needs Node.js 20.19 or newer (Codespaces already has it).

```bash
npm install
npm run dev        # opens a live preview, usually at http://localhost:5173
npm run build      # checks the TypeScript and builds the site into dist/
```

## Put it online (GitHub Pages)

1. Create a new GitHub repository named `ChZ30.github.io` (that exact name gives the address `https://chz30.github.io/`), and push this folder to it.
2. On GitHub open **Settings > Pages**, and under **Build and deployment** set **Source** to **GitHub Actions**.
3. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the site and publishes it. Watch the **Actions** tab; the first run takes about a minute.

A repository with any other name also works, at `https://chz30.github.io/<repository-name>/`.

## How it is built

| File | What it does |
|---|---|
| `index.html` | The page structure: hero, projects, skills, education, contact |
| `src/data.ts` | The content, described with TypeScript types (`Project`, `SkillGroup`) |
| `src/main.ts` | Builds the project cards and skills from the data, fades sections in as you scroll, copies the email |
| `src/style.css` | The look: light and dark themes follow the visitor's device |
| `vite.config.ts` | Uses relative paths so the build works at any web address |
