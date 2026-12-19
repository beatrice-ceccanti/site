# Beatrice Ceccanti's static portfolio

The portfolio is compiled as a fully static website in `dist/`. It does not require
a server, database, or npm dependencies and is ready for GitHub Pages.

## Requirements

- Node.js 20 or later.

## Local preview

Open a terminal in VS Code. If the terminal starts in the repository root
(`website-project`), enter the website directory first and then start the preview:

```sh
cd beatrice-portfolio
npm run dev
```

If the terminal is already in `beatrice-portfolio`, run only `npm run dev`. On
Windows, if PowerShell blocks `npm.ps1`, use `npm.cmd run dev` instead.

The command rebuilds the site and serves it at <http://127.0.0.1:4173>. Press
`Ctrl+C` to stop the server.

To generate only the static files:

```sh
npm run build
```

## Validation

Run the dependency-free Node.js tests:

```sh
npm test
```

Rebuild and validate the generated output:

```sh
npm run check
```

Run the complete local validation sequence:

```sh
npm run validate
```

`npm run check` always rebuilds `dist/` before inspecting it, so validation cannot
accidentally pass against stale generated files.

## GitHub Pages deployment

The `.github/workflows/pages.yml` workflow at the repository root builds and deploys
the site on every push to `main`. It handles the `/site` repository prefix and custom
domains through `PAGES_BASE_PATH`.

For the initial GitHub Pages setup:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Push to `main` or manually run **Deploy portfolio to GitHub Pages** from the
   **Actions** tab.

The site is normally available at <https://beatrice-ceccanti.github.io/site/>.

Pull requests run a separate validation workflow. That workflow does not upload or
deploy the site.

## Project structure

- `app/home.ts`: homepage markup, styles, scripts, and translations.
- `content/articles.json`: multilingual article content.
- `content/projects.json`: multilingual project content and project groups.
- `public/portrait.png`: portrait image.
- `public/sustainable-processes.png`: sustainability illustration.
- `public/favicon.svg`: favicon.
- `scripts/build-static.mjs`: static-site generator.
- `scripts/check-static.mjs`: generated-output validator.
- `scripts/serve-static.mjs`: local preview server.
- `tests/`: dependency-free Node.js tests.
- `dist/`: ignored generated output; do not edit it directly.

## Article content

Add articles to `content/articles.json` using this structure:

```json
{
  "section": "sustainability",
  "language": "it",
  "title": "Titolo dell'articolo",
  "body": "Testo dell'articolo.",
  "published": true,
  "updated": "2026-10-08"
}
```

Valid sections are `research`, `intensification`, `sustainability`, `about`, and
`languages`. Valid language codes are `it`, `en`, and `de`. Set `published` to
`false` to exclude an article from generated pages. When provided, `updated` must be
a real calendar date in `YYYY-MM-DD` format.

User-facing article content remains in its intended language. Source code, comments,
technical documentation, configuration descriptions, tests, and commit messages must
be written in English.

## Project content

Add projects to `content/projects.json` using this structure:

```json
{
  "slug": "project-name",
  "category": "research",
  "language": "en",
  "title": "Project title",
  "period": "2026–2030",
  "body": "Project description.",
  "focus": "Optional description of the personal research focus.",
  "sources": [
    {
      "label": "Official source",
      "url": "https://example.com/project"
    }
  ],
  "published": true,
  "updated": "2026-12-19"
}
```

Valid project categories are `research` and `academic`. Project source URLs must use
HTTPS. The optional `focus` field adds a highlighted personal contribution alongside
the general project description. Each project must provide one localized entry per
supported language.

## Archived dynamic version

GitHub Pages hosts only static files, so the authenticated editor, online drafts, API,
and D1 database from the previous version are not part of the active site.

The complete dynamic version is preserved in
`../archive/beatrice-portfolio-dynamic-990b2ba.zip`. Treat the archive as immutable
unless a task explicitly targets it.
