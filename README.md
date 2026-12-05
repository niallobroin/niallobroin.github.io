# niallobroin.github.io

Personal photo site, built with [Astro](https://astro.build) and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `master`.

## Edit photos and captions

Everything lives in **`src/photos/photos.md`**:

```markdown
# Mountain                         <- chapter: a page + nav link, in file order (URL /mountain)

## Fall To The Left                <- one full-screen slide
![](mountain/denali+summit.jpg)    <- image path, relative to src/photos/
Taken from just below the summit.  <- caption (Markdown, line breaks kept)
Best advice is to fall to the left.
```

- `home:` in the file's front matter picks the chapter shown at `/`.
- Put image files in `src/photos/<chapter>/`. Images are resized to WebP automatically.
- Folders starting with `_` (e.g. `src/photos/_unused/`) are ignored.
- A typo in an image path fails the build with the file name in the error.

## Blog (hidden)

Posts go in `src/content/blog/*.md`:

```yaml
---
title: My post
date: 2026-12-05
description: optional
draft: true        # default; drafts are never built for production
---
```

Nothing under `/blog` is built until `BLOG_ENABLED = true` in `src/config.ts` (that also adds the nav link). `npm run dev` always shows the blog, drafts included, at `/blog/`.

## Local

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

Requires Node 22.12+.
