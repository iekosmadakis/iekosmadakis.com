import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://iekosmadakis.com',
  devToolbar: {
    enabled: false
  },
  // Inline every stylesheet: no render-blocking CSS request.
  build: {
    inlineStylesheets: 'always'
  },
  // Astro's Fonts API self-hosts the files, writes the @font-face rules and generates
  // metric-matched fallbacks (size-adjust) so the font swap does not shift the layout.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Geist',
      cssVariable: '--font-geist',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'],
            weight: '100 900',
            style: 'normal'
          }
        ]
      }
    },
    {
      provider: fontProviders.local(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      fallbacks: ['monospace'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2'],
            weight: '100 900',
            style: 'normal'
          }
        ]
      }
    }
  ]
});
