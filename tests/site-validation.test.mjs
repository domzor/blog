import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { getFileInfo } from "prettier";

const root = fileURLToPath(new URL("../", import.meta.url));

test("the project build rejects broken internal links and assets", async (t) => {
  const fixture = await mkdtemp(path.join(tmpdir(), "blog-link-check-"));
  t.after(() => rm(fixture, { recursive: true, force: true }));

  await mkdir(path.join(fixture, "src/pages"), { recursive: true });
  await symlink(path.join(root, "node_modules"), path.join(fixture, "node_modules"), "junction");
  await writeFile(
    path.join(fixture, "src/pages/index.astro"),
    '<html><body><a href="/blog/">Home</a><a href="/blog/missing/">Broken</a><a href="/wrong-base/">Wrong base</a><img src="/blog/missing.webp" alt=""></body></html>'
  );

  const result = await new Promise((resolve) => {
    execFile(
      process.execPath,
      [
        path.join(root, "node_modules/astro/bin/astro.mjs"),
        "build",
        "--root",
        fixture,
        "--config",
        path.relative(fixture, path.join(root, "astro.config.ts")),
      ],
      { cwd: root, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
      (error, stdout, stderr) => resolve({ error, output: stdout + stderr })
    );
  });

  assert.ok(result.error, "A build with broken links must fail");
  assert.match(result.output, /Found 3 broken links/);
  assert.match(result.output, /\/blog\/missing\//);
  assert.match(result.output, /\/wrong-base\//);
  assert.match(result.output, /\/blog\/missing\.webp/);
});

test("format checks include AstroPaper configuration and MDX posts", async () => {
  for (const file of ["astro-paper.config.ts", "src/content/posts/example.mdx"]) {
    const info = await getFileInfo(path.join(root, file), {
      ignorePath: path.join(root, ".prettierignore"),
    });
    assert.equal(info.ignored, false, `${file} must not be ignored`);
  }
});

test("404 metadata does not advertise a canonical URL", async () => {
  const notFound = await readFile(path.join(root, "dist/404.html"), "utf8");
  const home = await readFile(path.join(root, "dist/index.html"), "utf8");

  assert.match(notFound, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(notFound, /rel="canonical"|property="(?:og|twitter):url"/);
  assert.match(home, /rel="canonical" href="https:\/\/domzor\.github\.io\/blog\/"/);
});

test("legacy post URLs redirect to their new URLs", async () => {
  const sitemap = await readFile(path.join(root, "dist/sitemap-0.xml"), "utf8");

  for (const slug of ["hello-world", "top-10-games-2025"]) {
    const redirect = await readFile(path.join(root, "dist", slug, "index.html"), "utf8");
    const destination = `/blog/posts/2025/12/${slug}/`;

    assert.match(redirect, /<meta name="robots" content="noindex">/);
    assert.ok(redirect.includes(`<meta http-equiv="refresh" content="0;url=${destination}">`));
    assert.ok(redirect.includes(`href="${destination}"`));
    assert.match(redirect, /window\.location\.replace\(destination\)/);
    assert.match(redirect, /<body class="bg-background font-app text-foreground/);
    assert.match(redirect, /localStorage\.getItem\("theme"\)/);
    assert.match(redirect, /<header\b/);
    assert.match(redirect, /<footer\b/);
    assert.ok(!sitemap.includes(`<loc>https://domzor.github.io/blog/${slug}/</loc>`));
    assert.ok(sitemap.includes(`<loc>https://domzor.github.io${destination}</loc>`));
  }
});

test("the Bluesky profile link renders an accessible icon", async () => {
  const home = await readFile(path.join(root, "dist/index.html"), "utf8");
  const link = home.match(
    /<a\b[^>]*href="https:\/\/bsky\.app\/profile\/domzor\.bsky\.social"[^>]*>[\s\S]*?<\/a>/
  );
  assert.ok(link, "Bluesky profile link must exist");
  assert.match(link[0], /<svg\b[\s\S]*?<\/svg>/);
  assert.match(link[0], /<span class="sr-only">Dom&#39;s blog on Bluesky<\/span>/);
});
