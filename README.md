# Dom's blog

Personal blog built with [AstroPaper](https://github.com/satnaing/astro-paper) - see it live at [domzor.github.io/blog](https://domzor.github.io/blog/).

## Development

Requires Node.js 24.16.0/26.3.0 or higher.

```sh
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
post slug and directories become part of the URL. Each post needs a `title`,
`description` and `pubDatetime` in its frontmatter. Optional tags are an array.
Keep local images under `src/assets/` and reference them relative to the post.

## Deployment

Pushes to `main` build and deploy `dist/` to GitHub Pages. Pull requests run the
same build without deploying.

## License

- **Code:** The source code, theme, and configuration in this repository are licensed under the [MIT License](./LICENSE).
- **Content:** All blog posts and articles (located in `src/content/posts/`) are **All Rights Reserved** — © 2026 Dominic van Blerk. You may not reproduce, distribute, or republish the written content without explicit permission.
- **Third-Party Assets:** Licenses and attributions for third-party content is listed in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
