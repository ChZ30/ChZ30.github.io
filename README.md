# Portfolio

My personal portfolio site. Written in **TypeScript** with **Vite** (no framework) and hosted free on **GitHub Pages**.

## Edit the content

All the text, links and projects live in one file: `src/data.ts`. Change it, save, and the site updates.

- **Projects:** each has a summary, a `role` (shown in the "View details" panel), highlights, tags and links. To add a screenshot, put the image in `public/images/` and add it to that project's `shots` list. Projects without screenshots get a coloured letter cover on the page, and no image strip in the details panel.
- **At a glance card:** the four lines in the About section come from `profile.glance`. Update them when your availability changes.
- **Skills and education:** `skills` (each group is in the Software or Systems tab) and `education`.
- **Resume:** save the PDF as `public/Chester_Peregrino_Resume.pdf`. The "Download resume" button stays hidden until that file exists.
- **Contact form:** it has no server. It opens the visitor's email app with the message filled in.

## Run it on your computer (or in a Codespace)

Needs Node.js 20.19 or newer (Codespaces already has it).

```bash
npm install
npm run dev        # opens a live preview, usually at http://localhost:5173
npm run build      # checks the TypeScript and builds the site into dist/
```

To check the mobile layout, open the preview in your browser, press F12, and switch on the device toolbar (the phone and tablet icon). Try a width of 320px, which is the smallest phone size the layout is built for.

## How it is built

| File | What it does |
|---|---|
| `index.html` | The page structure: hero, about, projects, skills, education, contact, and the project details panel |
| `src/data.ts` | The content, described with TypeScript types (`Project`, `SkillGroup`) |
| `src/main.ts` | Builds the project cards, skills and education from the data. Runs the mobile menu (it closes with Escape or a tap outside it), the light and dark toggle, the details panel, the scroll animations, the email copy button and the contact form |
| `src/effects.ts` | The interactive parts: cursor-aware particles, headings that type themselves, tilting project cards |
| `src/style.css` | The look. Dark by default, with a light theme the visitor can switch to; their choice is remembered. Responsive from 320px phones up, with layout changes at 900px, 800px (menu becomes a button) and 560px (small phones) |
| `vite.config.ts` | Uses relative paths so the build works at any web address |

## Motion

Project cards rise and fade in one after another as you scroll to them, their contents follow in turn, and the details panel fades and slides open. Together with the particles, typed headings and tilting cards, all of this switches off for visitors who ask their device for reduced motion.
