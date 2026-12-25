<p align="left"><img src="public/pwa-512x512.png" width="96" alt="pockettorah icon"></p>

# Pocket Tanach (pockettorah)

A mobile-first Hebrew and English Tanach reader with Rashi commentary, the
weekly Parasha, cross-references, audio reading, and guided onboarding.
Book data for 39 books is bundled as JSON in `public/data/books/`, with
search indexes for Torah, Neviim, and Ketuvim and a cross-reference file.

## Features

- Read view with verse cards, quick-jump, and parasha data
- Full-text search view, saved verses, and reading progress
- Glossary, beginner intro, and onboarding tour
- Offline sheet and PWA support (`useOfflinePWA`), settings sheet

## Run

```sh
npm install
npm run dev
```

The dev server runs on port 3000.

## Build

```sh
npm run build
npm run preview
npm run lint
```

Built with React, TypeScript, Vite, and Tailwind CSS.

**Mirrors:** [GitHub](https://github.com/testednation/pockettorah) · [GitLab](https://gitlab.com/ibay770/pockettorah) · [GitFlic](https://gitflic.ru/project/ibay770/pockettorah)
