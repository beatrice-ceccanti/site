import assert from "node:assert/strict";
import test from "node:test";

import {
  extractHome,
  normalizeBasePath,
  rewriteRootUrls,
  serializeForScript,
  siteUrl,
  validateArticles,
  validateProjects,
} from "../scripts/build-static.mjs";

test("normalizeBasePath normalizes supported root and project paths", () => {
  assert.equal(normalizeBasePath(undefined), "");
  assert.equal(normalizeBasePath(""), "");
  assert.equal(normalizeBasePath("/"), "");
  assert.equal(normalizeBasePath("site"), "/site");
  assert.equal(normalizeBasePath(" /site/ "), "/site");
});

test("normalizeBasePath rejects unsafe values", () => {
  for (const value of [
    "../site",
    "//site",
    "\\site",
    "/site name",
    "/site?preview=1",
    "/site#content",
  ]) {
    assert.throws(() => normalizeBasePath(value), /Invalid PAGES_BASE_PATH/);
  }
});

test("siteUrl generates root and GitHub Pages URLs", () => {
  assert.equal(siteUrl("/", ""), "/");
  assert.equal(siteUrl("/section/projects", ""), "/section/projects");
  assert.equal(siteUrl("/section/contacts", ""), "/section/contacts");
  assert.equal(siteUrl("/", "/site"), "/site/");
  assert.equal(siteUrl("/section/projects", "/site"), "/site/section/projects");
  assert.equal(siteUrl("/section/contacts", "/site"), "/site/section/contacts");
});

test("rewriteRootUrls prefixes only root-relative HTML references", () => {
  const source = [
    '<a href="/section/projects">Projects</a>',
    "<img src='/portrait.png'>",
    '<a href="//example.com/path">External</a>',
    '<a href="https://example.com/path">External</a>',
    '<a href="#content">Content</a>',
  ].join("");

  const result = rewriteRootUrls(source, "/site");

  assert.match(result, /href="\/site\/section\/projects"/);
  assert.match(result, /src='\/site\/portrait\.png'/);
  assert.match(result, /href="\/\/example\.com\/path"/);
  assert.match(result, /href="https:\/\/example\.com\/path"/);
  assert.match(result, /href="#content"/);
});

test("extractHome decodes the serialized homepage source", () => {
  const html = "<!doctype html><html lang=\"en\"></html>";
  const source = `export const home=${JSON.stringify(html)};\n`;
  assert.equal(extractHome(source), html);
  assert.throws(() => extractHome("export const page = '';"), /Unable to find/);
});

test("serializeForScript prevents literal HTML tag starts in inline data", () => {
  const value = { body: "</script><p>Safe text</p>" };
  const serialized = serializeForScript(value);

  assert.equal(serialized.includes("<"), false);
  assert.deepEqual(JSON.parse(serialized), value);
});

test("validateArticles normalizes valid article data", () => {
  const result = validateArticles([
    {
      section: "sustainability",
      language: "en",
      title: "  A title  ",
      body: "  Article body  ",
      published: false,
      updated: "2026-10-08",
    },
    {
      section: "about",
      language: "de",
      title: "Profile",
      body: "Body",
    },
  ]);

  assert.deepEqual(result, [
    {
      section: "sustainability",
      language: "en",
      title: "A title",
      body: "Article body",
      published: false,
      updated: "2026-10-08",
    },
    {
      section: "about",
      language: "de",
      title: "Profile",
      body: "Body",
      published: true,
      updated: "",
    },
  ]);
});

test("validateArticles rejects invalid containers and required fields", () => {
  assert.throws(() => validateArticles({}), /must contain an array/);
  assert.throws(() => validateArticles([null]), /expected an object/);
  assert.throws(
    () => validateArticles([{ section: "unknown", language: "en", title: "Title", body: "Body" }]),
    /invalid section/,
  );
  assert.throws(
    () => validateArticles([{ section: "about", language: "fr", title: "Title", body: "Body" }]),
    /language must be it, en or de/,
  );
  assert.throws(
    () => validateArticles([{ section: "about", language: "en", title: " ", body: "Body" }]),
    /title is required/,
  );
  assert.throws(
    () => validateArticles([{ section: "about", language: "en", title: "Title", body: " " }]),
    /body is required/,
  );
});

test("validateArticles rejects invalid publication and date values", () => {
  const baseArticle = {
    section: "research",
    language: "en",
    title: "Title",
    body: "Body",
  };

  assert.throws(
    () => validateArticles([{ ...baseArticle, published: "false" }]),
    /published must be a boolean/,
  );
  assert.throws(
    () => validateArticles([{ ...baseArticle, updated: "08-10-2026" }]),
    /updated must be a valid date/,
  );
  assert.throws(
    () => validateArticles([{ ...baseArticle, updated: "2025-02-29" }]),
    /updated must be a valid date/,
  );
});

test("validateProjects normalizes complete multilingual project content", () => {
  const project = {
    slug: "hycarb",
    category: "research",
    language: "en",
    title: " HyCARB ",
    period: " 2026–2030 ",
    body: " Project body ",
    sources: [{ label: " TNO ", url: "https://example.com/project" }],
    updated: "2026-12-19",
  };
  const result = validateProjects([
    project,
    { ...project, language: "it" },
    { ...project, language: "de" },
  ]);

  assert.equal(result.length, 3);
  assert.deepEqual(result[0], {
    slug: "hycarb",
    category: "research",
    language: "en",
    title: "HyCARB",
    period: "2026–2030",
    body: "Project body",
    focus: "",
    sources: [{ label: "TNO", url: "https://example.com/project" }],
    published: true,
    updated: "2026-12-19",
  });
});

test("validateProjects rejects invalid and duplicate project content", () => {
  const validProject = {
    slug: "project-name",
    category: "academic",
    language: "it",
    title: "Project",
    period: "2025",
    body: "Body",
    sources: [],
  };

  assert.throws(() => validateProjects({}), /must contain an array/);
  assert.throws(
    () => validateProjects([{ ...validProject, slug: "Invalid slug" }]),
    /slug must use lowercase/,
  );
  assert.throws(
    () => validateProjects([{ ...validProject, category: "international" }]),
    /category must be research or academic/,
  );
  assert.throws(
    () => validateProjects([{ ...validProject, focus: 42 }]),
    /focus must be a string/,
  );
  assert.throws(
    () =>
      validateProjects([
        {
          ...validProject,
          sources: [{ label: "Source", url: "http://example.com" }],
        },
      ]),
    /URL must use HTTPS/,
  );
  assert.throws(
    () => validateProjects([validProject, { ...validProject }]),
    /duplicate slug and language/,
  );
  assert.throws(() => validateProjects([validProject]), /missing languages: en, de/);
});
