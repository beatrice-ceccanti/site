import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { normalizeBasePath } from "./build-static.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDirectory = path.join(projectRoot, "dist");
const basePath = normalizeBasePath(process.env.PAGES_BASE_PATH);
const sections = [
  "projects",
  "intensification",
  "sustainability",
  "about",
  "contacts",
];
const htmlFiles = [
  "index.html",
  ...sections.map((section) => `section/${section}/index.html`),
];
const requiredFiles = [
  ...htmlFiles,
  ".nojekyll",
  "favicon.svg",
  "portrait.png",
  "sustainable-processes.png",
];
const htmlCache = new Map();

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function countMatches(value, expression) {
  return [...value.matchAll(expression)].length;
}

function getAttribute(tag, name) {
  const expression = new RegExp(`\\s${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i");
  return expression.exec(tag)?.[2];
}

function getDocumentIds(html) {
  return new Set(
    [...html.matchAll(/\sid\s*=\s*(["'])(.*?)\1/gi)].map((match) => match[2]),
  );
}

async function getFileInfo(relativePath) {
  return stat(path.join(outputDirectory, relativePath)).catch(() => null);
}

async function readHtml(relativePath) {
  if (!htmlCache.has(relativePath)) {
    htmlCache.set(
      relativePath,
      await readFile(path.join(outputDirectory, relativePath), "utf8"),
    );
  }
  return htmlCache.get(relativePath);
}

function validateDocumentStructure(relativePath, html) {
  const location = `dist/${relativePath}`;
  assert(/^<!doctype html>/i.test(html), `Missing HTML doctype in ${location}`);
  assert(countMatches(html, /<html(?:\s|>)/gi) === 1, `Expected one html element in ${location}`);
  assert(countMatches(html, /<head(?:\s|>)/gi) === 1, `Expected one head element in ${location}`);
  assert(countMatches(html, /<body(?:\s|>)/gi) === 1, `Expected one body element in ${location}`);
  assert(countMatches(html, /<header(?:\s|>)/gi) === 1, `Expected one header element in ${location}`);
  assert(countMatches(html, /<main(?:\s|>)/gi) === 1, `Expected one main element in ${location}`);
  assert(countMatches(html, /<h1(?:\s|>)/gi) === 1, `Expected one h1 element in ${location}`);
  assert(!html.includes("\uFFFD"), `Unicode replacement character found in ${location}`);

  const htmlTag = /<html\b[^>]*>/i.exec(html)?.[0] ?? "";
  const language = getAttribute(htmlTag, "lang");
  assert(language?.trim(), `Missing document language in ${location}`);

  const titleMatches = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  assert(titleMatches.length === 1, `Expected one title element in ${location}`);
  assert(titleMatches[0][1].replace(/<[^>]*>/g, "").trim(), `Empty title in ${location}`);

  const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => match[0]);
  const charsetTags = metaTags.filter((tag) => getAttribute(tag, "charset"));
  assert(charsetTags.length === 1, `Expected one charset declaration in ${location}`);
  assert(
    getAttribute(charsetTags[0], "charset").toLowerCase() === "utf-8",
    `Expected UTF-8 charset in ${location}`,
  );

  const viewportTags = metaTags.filter(
    (tag) => getAttribute(tag, "name")?.toLowerCase() === "viewport",
  );
  assert(viewportTags.length === 1, `Expected one viewport metadata tag in ${location}`);
  assert(getAttribute(viewportTags[0], "content")?.trim(), `Empty viewport metadata in ${location}`);

  const descriptionTags = metaTags.filter(
    (tag) => getAttribute(tag, "name")?.toLowerCase() === "description",
  );
  assert(descriptionTags.length === 1, `Expected one meta description in ${location}`);
  assert(
    getAttribute(descriptionTags[0], "content")?.trim(),
    `Empty meta description in ${location}`,
  );

  const ids = [...html.matchAll(/\sid\s*=\s*(["'])(.*?)\1/gi)].map((match) => match[2]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  assert(!duplicateIds.length, `Duplicate id in ${location}: ${duplicateIds[0]}`);

  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const image = match[0];
    assert(getAttribute(image, "src")?.trim(), `Image without src in ${location}`);
    assert(getAttribute(image, "alt") !== undefined, `Image without alt in ${location}`);
    assert(/^\d+$/.test(getAttribute(image, "width") ?? ""), `Image without numeric width in ${location}`);
    assert(/^\d+$/.test(getAttribute(image, "height") ?? ""), `Image without numeric height in ${location}`);
  }

  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attributes = match[1];
    if (getAttribute(`<script${attributes}>`, "src")) continue;
    const type = getAttribute(`<script${attributes}>`, "type")?.toLowerCase();
    if (type === "application/ld+json") {
      JSON.parse(match[2]);
    } else {
      new Function(match[2]);
    }
  }

  assert(
    !html.includes("/api/articles") && !html.includes("/editor"),
    `Server-only URL found in ${location}`,
  );

  if (relativePath === "index.html") {
    assert(/<main\b[^>]*\bid=["']home["']/i.test(html), `Missing homepage main id in ${location}`);
  } else if (relativePath === "section/contacts/index.html") {
    assert(
      /<address\b[^>]*\bid=["']contact-details["']/i.test(html),
      `Missing contact details in ${location}`,
    );
    assert(
      html.includes("https://orcid.org/0009-0004-1772-2947"),
      `Missing ORCID profile in ${location}`,
    );
  } else if (relativePath === "section/projects/index.html") {
    assert(
      /<div\b[^>]*\bid=["']projects["']/i.test(html),
      `Missing project container in ${location}`,
    );
  } else {
    assert(
      /<div\b[^>]*\bid=["']articles["']/i.test(html),
      `Missing article container in ${location}`,
    );
  }
}

function parseReference(rawReference) {
  const hashIndex = rawReference.indexOf("#");
  const fragment = hashIndex === -1 ? "" : rawReference.slice(hashIndex + 1);
  const withoutFragment = hashIndex === -1 ? rawReference : rawReference.slice(0, hashIndex);
  const queryIndex = withoutFragment.indexOf("?");
  const pathname = queryIndex === -1 ? withoutFragment : withoutFragment.slice(0, queryIndex);
  return { fragment, pathname };
}

function resolveSitePath(sourceRelativePath, pathname) {
  if (!pathname) return `/${sourceRelativePath.replaceAll("\\", "/")}`;

  if (pathname.startsWith("/")) {
    if (!basePath) return pathname;
    if (pathname === basePath || pathname === `${basePath}/`) return "/";
    assert(
      pathname.startsWith(`${basePath}/`),
      `URL without Pages base path in dist/${sourceRelativePath}: ${pathname}`,
    );
    return pathname.slice(basePath.length);
  }

  const sourceUrl = `/${sourceRelativePath.replaceAll("\\", "/")}`;
  return path.posix.resolve(path.posix.dirname(sourceUrl), pathname);
}

async function findTargetFile(sourceRelativePath, rawReference) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(rawReference)) return null;
  assert(rawReference.trim(), `Empty URL reference in dist/${sourceRelativePath}`);

  const { fragment, pathname } = parseReference(rawReference);
  let sitePath;
  try {
    sitePath = decodeURIComponent(resolveSitePath(sourceRelativePath, pathname));
  } catch (error) {
    throw new Error(`Invalid URL reference in dist/${sourceRelativePath}: ${rawReference}`, {
      cause: error,
    });
  }

  assert(!sitePath.includes("\\"), `Backslash in URL reference in dist/${sourceRelativePath}: ${rawReference}`);
  const targetPath = sitePath.replace(/^\/+/, "");
  const candidates = [];

  if (!targetPath) {
    candidates.push("index.html");
  } else if (sitePath.endsWith("/")) {
    candidates.push(path.posix.join(targetPath, "index.html"));
  } else if (path.posix.extname(targetPath)) {
    candidates.push(targetPath);
  } else {
    candidates.push(targetPath, path.posix.join(targetPath, "index.html"));
  }

  for (const candidate of candidates) {
    const platformPath = candidate.split("/").join(path.sep);
    const absolutePath = path.resolve(outputDirectory, platformPath);
    assert(
      absolutePath === outputDirectory || absolutePath.startsWith(`${outputDirectory}${path.sep}`),
      `URL escapes the output directory in dist/${sourceRelativePath}: ${rawReference}`,
    );
    const info = await stat(absolutePath).catch(() => null);
    if (info?.isFile()) return { fragment, relativePath: candidate };
  }

  throw new Error(`Broken internal reference in dist/${sourceRelativePath}: ${rawReference}`);
}

async function validateReferences(relativePath, html) {
  for (const match of html.matchAll(/\s(?:href|src)\s*=\s*(["'])(.*?)\1/gi)) {
    const rawReference = match[2];
    const target = await findTargetFile(relativePath, rawReference);
    if (!target?.fragment) continue;

    assert(
      target.relativePath.endsWith(".html"),
      `Fragment points to a non-HTML file in dist/${relativePath}: ${rawReference}`,
    );
    const targetHtml = await readHtml(target.relativePath);
    const decodedFragment = decodeURIComponent(target.fragment);
    assert(
      getDocumentIds(targetHtml).has(decodedFragment),
      `Missing fragment target in dist/${relativePath}: ${rawReference}`,
    );
  }
}

for (const relativePath of requiredFiles) {
  const info = await getFileInfo(relativePath);
  assert(info?.isFile(), `Missing static file: dist/${relativePath}`);
  if (relativePath !== ".nojekyll") {
    assert(info.size > 0, `Empty static file: dist/${relativePath}`);
  }
}

for (const relativePath of htmlFiles) {
  const html = await readHtml(relativePath);
  validateDocumentStructure(relativePath, html);
  await validateReferences(relativePath, html);
}

console.log(
  `Static site checks passed for ${htmlFiles.length} HTML files${basePath ? ` at base path ${basePath}` : ""}`,
);
