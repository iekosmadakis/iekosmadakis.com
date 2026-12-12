# iekosmadakis.com

Personal website of Ioannis E. Kosmadakis and website of IEK Technology Consulting L.P., built with Astro.
The design, "Signal", reads like an engineering datasheet crossed with an oscilloscope: a light "paper"
theme and a dark "scope" theme, a specifications table, a logic-analyser trace of the record, and figures
generated at build time.

## Features

- 🚀 Static Astro build: every page ships its CSS inline, and the only JavaScript is two small inline scripts for the theme and printing
- 🌗 Light and dark themes that follow the system, with a manual toggle and a circular reveal
- 📈 Generative SVG drawn at build time: the hero waveform, a channel glyph per service, a Lissajous signature per project, the 404 flatline
- 📊 The record as a logic-analyser trace: consulting, R&D, ventures and research run as parallel channels, laid out from the data at build time
- 🗂️ Projects page with category filters that work without JavaScript (radio inputs and `:has()`)
- 🖨️ Print stylesheet: the home page prints as a one-page A4 profile (the "PDF" button in the header)
- ↔️ Cross-document view transitions and scroll-driven reveals, only when reduced motion is not requested
- 🎯 SEO: canonical URLs, Open Graph and Twitter cards, JSON-LD `Person` and `Organization`, sitemap
- ♿ Accessibility: skip link, landmarks, visible focus styles, AA contrast in both themes

## Installation

Requires **Node.js 26 LTS**. The `engines` field in `package.json` pins Vercel's production builds to the
same major version.

```bash
# Clone the repository
git clone https://github.com/iekosmadakis/iekosmadakis.com.git

# Navigate to project directory
cd iekosmadakis.com

# Install dependencies
npm install

# Run development server (http://localhost:4321)
npm run dev

# Build for production, then serve the build locally
npm run build
npm run preview
```

## Technologies Used

- **Astro** - Static site generator
- **TypeScript** - Data helpers and the build-time SVG generators in `src/lib/`
- **CSS** - `light-dark()` colour tokens, container queries, `:has()`, `@starting-style`, and scroll-driven
  animations as progressive enhancement
- **Geist and Geist Mono** - Self-hosted latin subsets (SIL Open Font License 1.1) through Astro's Fonts API,
  which preloads them and generates metric-matched fallbacks so the font swap does not shift the layout
- **Feather Icons and Bootstrap Icons** (MIT) - Inlined as SVG in `Icon.astro` (no runtime dependency)
- **astro:assets** - Generates the responsive profile image (`srcset`, 160-640px WebP) and the JPEG used for
  social previews at build time

The built site makes **no third-party requests** - all CSS is inlined into the HTML and the only
subresources are the self-hosted fonts and the responsive profile image. In production, Cloudflare's proxy
injects its Web Analytics beacon (and, on the homepage, its JavaScript bot-detection script); those come
from the Cloudflare dashboard settings, not from this repository.

Security headers (clickjacking protection, `nosniff`, referrer and permissions policies, COOP) and the
redirect for the retired `/projects/2/` page are set in `vercel.json`. The Content-Security-Policy
deliberately has no `script-src`, so it cannot block the scripts Cloudflare injects.

## Project Structure

```
iekosmadakis.com/
├── public/
│   ├── apple-touch-icon.png
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/
│   │   └── profile.webp
│   ├── components/
│   │   ├── Footer.astro
│   │   ├── Header.astro
│   │   ├── Icon.astro
│   │   ├── ProjectCard.astro
│   │   ├── SectionHead.astro
│   │   └── ThemeToggle.astro
│   ├── data/
│   │   ├── profile.json
│   │   └── projects.json
│   ├── layouts/
│   │   └── Base.astro
│   ├── lib/
│   │   ├── signal.ts
│   │   └── site.ts
│   ├── pages/
│   │   ├── 404.astro
│   │   ├── index.astro
│   │   └── projects.astro
│   └── styles/
│       ├── base.css
│       └── signal.css
├── astro.config.mjs
├── package.json
├── tsconfig.json
└── vercel.json
```

## Pages

- **Home (/)** - Hero, profile with a specifications table, services, featured projects, the record (trace
  plus experience, recognition and credentials) and contact with the company details
- **Projects (/projects/)** - All projects on one page with category filters; the old paginated
  `/projects/2/` redirects here
- **404** - "Signal lost." page, excluded from search indexing

## Customization

1. **Profile, services, record and links**: Edit `src/data/profile.json`. `services` fill the Services
   cards. `experience` roles (`start` and `end` as `YYYY-MM`, `end: null` while current) draw the trace's
   channels by `track`, and `papers` its research pulses. `recognition` and `credentials` are listed newest
   first. `company` holds the legal name shown in Contact, in the footer and in the JSON-LD
2. **Projects**: Update `src/data/projects.json`. `featured: true` puts a project on the home page, and each
   project's generative signature is seeded from its `slug`
3. **Profile Image**: Replace `src/assets/profile.webp` (square, at least 640px); the responsive sizes and
   the social-preview JPEG are generated from it at build time
4. **Colours and layout**: Edit the tokens at the top of `src/styles/signal.css`
5. **Fonts**: Change the `fonts` entries in `astro.config.mjs`

## License

This project is licensed under the **GNU General Public License v3.0 (GPLv3)**.

Copyright (c) 2026 Ioannis E. Kosmadakis

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this program. If not, see <https://www.gnu.org/licenses/>.
