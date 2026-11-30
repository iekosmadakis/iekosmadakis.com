# Professional Card Website

A modern, responsive professional card/portfolio website built with Astro. This project showcases professional information, skills, and contact details in an elegant and interactive way.

## Features

- 🚀 Built with Astro for optimal performance
- 🎨 Stylish design with gradient card and dark theme
- 📱 Fully responsive layout across all devices
- 🗂️ Projects showcase page
- 🖥️ Self-hosted projects gallery
- 🔧 Customizable content through JSON data files
- 🎯 Comprehensive SEO optimization
- 💎 Elegant translucent card surfaces
- ♿ Enhanced accessibility with ARIA labels

## Installation

Requires **Node.js 26 LTS**. The `engines` field in `package.json` pins Vercel's production builds to the
same major version.

```bash
# Clone the repository
git clone https://github.com/iekosmadakis/professional-card.git

# Navigate to project directory
cd professional-card

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Technologies Used

- **Astro** - Static site generator
- **TypeScript** - Type-safe JavaScript
- **CSS3** - Custom styling with modern features
- **Bootstrap Icons** - Inlined as SVG paths in `Icon.astro` (no runtime dependency)
- **Lato** - Self-hosted latin subset (SIL Open Font License 1.1), preloaded and served from the same origin
- **astro:assets** - Generates the responsive profile image (`srcset`, 160-600px WebP) and the JPEG used for social previews at build time

The built site makes **no third-party requests** - all CSS is inlined into the HTML and the only
subresources are the self-hosted font and the responsive profile image. In production, Cloudflare's proxy
injects its Web Analytics beacon (and, on the homepage, its JavaScript bot-detection script); those come
from the Cloudflare dashboard settings, not from this repository.

Security headers (clickjacking protection, `nosniff`, referrer and permissions policies, COOP) are set in
`vercel.json`. The Content-Security-Policy deliberately has no `script-src`, so it cannot block the scripts
Cloudflare injects.

## Project Structure

```
professional-card/
├── public/
│   ├── favicon.ico
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/
│   │   └── profile.webp
│   ├── components/
│   │   ├── Card.astro
│   │   ├── Icon.astro
│   │   ├── ProjectCard.astro
│   │   ├── Projects.astro
│   │   └── SelfHostedProjects.astro
│   ├── data/
│   │   ├── aboutMe.json
│   │   ├── projects.json
│   │   └── selfHostedProjects.json
│   ├── fonts/
│   │   └── lato-latin-400.woff2
│   ├── layouts/
│   │   └── BaseLayout.astro
│   ├── pages/
│   │   ├── projects/
│   │   │   └── [...page].astro
│   │   ├── 404.astro
│   │   ├── index.astro
│   │   └── self-hosted.astro
│   └── styles/
│       ├── global.css
│       ├── card.css
│       └── projects.css
├── astro.config.mjs
├── package.json
├── tsconfig.json
└── vercel.json
```

## Pages

- **Home (/)** - Main professional card with personal information and social links
- **Projects (/projects/)** - Showcase of featured projects with live demos and GitHub links, paginated 4 per page with Astro's `paginate()` (`/projects/2/`, ...)
- **Self-Hosted (/self-hosted)** - Gallery of self-hosted open-source projects running on personal infrastructure
- **404** - Styled not-found page, excluded from search indexing

## Customization

To customize the content:

1. **Personal Information**: Edit `src/data/aboutMe.json`
2. **Projects**: Update `src/data/projects.json`
3. **Self-Hosted Projects**: Update `src/data/selfHostedProjects.json`
4. **Profile Image**: Replace `src/assets/profile.webp` (square, at least 600px); the responsive sizes and
   the social-preview JPEG are generated from it at build time
5. **Styling**: Modify CSS files in `src/styles/`
6. **Font**: Replace `src/fonts/lato-latin-400.woff2` and update the `@font-face` block at the top of
   `src/styles/global.css`. Note that Lato ships no 500 weight - the site uses 400 throughout; add a
   second `@font-face` (weight 700) if you want bolder headings.

## Development

The project uses Astro's static site generation capabilities with TypeScript for type safety. The styling is handled through custom CSS with modern features like gradients, backdrop filters, and smooth animations.

## License

This project is licensed under the **GNU General Public License v3.0 (GPLv3)**.

Copyright (c) 2026 Ioannis E. Kosmadakis

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this program. If not, see <https://www.gnu.org/licenses/>.
