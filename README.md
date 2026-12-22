# Portfolio Website

Personal portfolio and blog of Arijit Samal, built with Next.js (App Router), TypeScript and Tailwind CSS.
Live at [arijitportfolio-sigma.vercel.app](https://arijitportfolio-sigma.vercel.app).

## Features

- One editorial page: education, experience, publications, projects, photos and contact (content in `src/lib/portfolio.ts`, `src/components/Moments.tsx` and `src/app/page.tsx`)
- Two colours, black and warm white, in a light and a dark theme; every colour is a token at the top of `src/app/globals.css`
- Every page ends in the same dusk, which melts into the footer (`.night` in `globals.css`); changing the theme lets night fall,
  or day rise, in the same soft gradient
- Entries are rows (`src/components/Row.tsx`), projects and articles are cards in a grid; everything that opens answers the pointer
  in the same way
- Quiet motion that only moves opacity and transforms, and switches off with reduced-motion settings
- Blog written in MDX (`content/blog/`) with formulas as MathML (Temml), syntax highlighting (Shiki), interactive figures and
  explainer videos that follow the theme
- Structured data, sitemap and share images for search engines (`src/lib/seo.tsx`), and 100 in every Lighthouse category
- Every page is made at build time, articles as plain HTML (`src/components/blog/PostBody.tsx`), so any of them opens within a few
  frames

## Getting started

Requires Node.js 22 (see `engines` in `package.json`).

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm start       # serve the production build
```

## Settings

All optional, in `.env.local` here and under Settings → Environment Variables on Vercel. Without them the site works, except
that the contact form tells visitors to write an email instead.

| Name | What it does |
| --- | --- |
| `GMAIL_ADDRESS` | The Gmail account the contact form delivers to. |
| `GMAIL_APP_PASSWORD` | Lets the contact form send through that account. Create one for it at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) (it needs 2-Step Verification). |
| `NEXT_PUBLIC_GA_ID` | Switches on Google Analytics: the `G-…` measurement ID of a web data stream. Read at build time. |
| `GOOGLE_SITE_VERIFICATION` | Proves to Google Search Console that the site is yours: the code from its "HTML tag" method. Read at build time. |

## Writing a blog post

Add an `.mdx` file to `content/blog/` with front matter (`title`, `description`, `date`, `tags`, `category`,
`coverImage`, `published`). Covers live in `public/images/blog-covers/`, videos in `public/videos/`. A component used in an article
has to be listed in `src/components/blog/PostBody.tsx`.

## Generated assets

- `scripts/photos/build.mjs`: turns `assets/photos/*.jpg` into the sizes in `public/images/photos/` (run it after adding a photo)
- `scripts/fonts/math.py`: cuts the maths font down to the signs the articles use (run it after writing a formula with a new one)
- `scripts/logos/build.mjs`: turns `assets/logos/*` into the matching full-colour set in `public/logos/`
- `scripts/share/build.mjs`: draws the share image, and the initials as the site's icon
- `src/app/fonts/`: Newsreader (OFL) cut to one weight and the Latin letters, as `.woff2` for the site and `.woff` for the
  share images. Made from the variable font with `fonttools varLib.instancer Newsreader.ttf opsz=56 wght=350 -o n.ttf`, then
  `pyftsubset n.ttf --unicodes=U+20-7E,U+A0-FF,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026 --flavor=woff2`
- `scripts/covers/`: generators for the journey-map and RAG blog covers (usage line at the top of each file)
- `scripts/videos/`: renders the blog explainer videos and fits their music; see `scripts/videos/README.md`

## Tech stack

Next.js 15, React 19, TypeScript, Tailwind CSS, unified (remark and rehype), Temml, Shiki, Nodemailer.

## Deployment

Deployed on Vercel from the `main` branch: every push to `main` builds and publishes automatically.
