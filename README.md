# Dom's blog

Personal blog built with [AstroPaper](https://github.com/satnaing/astro-paper).
Visit [domzor.github.io/blog](https://domzor.github.io/blog/).

## Development

Use Node.js 22.23.4+ (22.x), 24.16.0+ (24.x), or 26.3.0+ and npm. CI uses
Node 24.16.0.

```bash
npm ci
npm run dev
```

Run `npm run build` to type-check, build the site and generate the search index.
The build checks relative and root-relative links and assets, but not absolute
URLs or fragments.
Use `npm run preview` to preview the production build.
Run `npm test` to build and run the site validation tests.

## Writing posts

Add a Markdown or MDX file to `src/content/posts/`. The filename becomes the
post slug; directories become part of the URL. Each post needs a `title`,
`description` and `pubDatetime` in its frontmatter. Optional tags are an array.
Keep local images under `src/assets/` and reference them relative to the post.

## Deployment

Pushes to `main` build and deploy `dist/` to GitHub Pages. Pull requests run the
same build without deploying. The site uses the `/blog/` base path.
