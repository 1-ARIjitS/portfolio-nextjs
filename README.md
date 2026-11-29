# Portfolio Website

Personal portfolio and blog of Arijit Samal, built with Next.js (App Router), TypeScript and Tailwind CSS.
Live at [arijitportfolio-sigma.vercel.app](https://arijitportfolio-sigma.vercel.app).

## Features

- Sections for About (with an interactive skill graph), Education, Experience, Publications, Projects and Contact
- Dark/light theme, responsive layout, restrained motion
- Blog written in MDX (`content/blog/`) with math (KaTeX), syntax highlighting (Shiki), a table of contents,
  interactive figures and embedded explainer videos
- Every page is prerendered at build time, so navigation is instant

## Getting started

Requires Node.js 22 (see `engines` in `package.json`).

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm start       # serve the production build
```

## Writing a blog post

Add an `.mdx` file to `content/blog/` with front matter (`title`, `description`, `date`, `tags`, `category`,
`coverImage`, `published`). Covers live in `public/images/blog-covers/`, videos in `public/videos/`.

## Generated assets

- `scripts/covers/`: generators for the journey-map and RAG blog covers (usage line at the top of each file)
- `scripts/videos/`: renders the blog explainer videos and their soundtracks; see `scripts/videos/README.md`

## Tech stack

Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion, next-mdx-remote, KaTeX, Shiki.

## Deployment

Deployed on Vercel from the `main` branch: every push to `main` builds and publishes automatically.
