# Repository Guidelines

## Scope

These instructions apply to the entire repository.

The active website is in `beatrice-portfolio/`. The `archive/` directory contains
a frozen historical application and must not be modified unless the task explicitly
targets the archive.

## Architecture

The active site uses vanilla HTML, CSS, and JavaScript. Node.js scripts generate a
fully static site in `beatrice-portfolio/dist/`.

Primary sources:

- `beatrice-portfolio/app/home.ts`: homepage markup, styles, scripts, and translations.
- `beatrice-portfolio/content/articles.json`: section article content.
- `beatrice-portfolio/public/`: source assets.
- `beatrice-portfolio/scripts/build-static.mjs`: static generator.
- `beatrice-portfolio/scripts/check-static.mjs`: output validation.
- `beatrice-portfolio/scripts/serve-static.mjs`: local preview server.

`dist/` is generated and ignored by Git. Do not edit it directly.

## Language Policy

Write all source code, identifiers, function and variable names, comments, technical
documentation, configuration descriptions, commit messages, and agent instructions
in English.

User-facing website content may remain in its intended language, including Italian
and German. Do not translate or rewrite user-facing content unless explicitly asked.

## Change Constraints

- Keep the website framework-free unless the user explicitly approves a framework.
- Do not add dependencies without a concrete need and explicit approval.
- Preserve static hosting compatibility with GitHub Pages.
- Preserve `PAGES_BASE_PATH` handling for project sites and custom domains.
- Do not add server-only APIs, databases, authentication, or runtime requirements.
- Do not commit credentials, environment files, or generated output.
- Preserve accessible names, keyboard behavior, visible focus, reduced-motion support,
  semantic headings, and meaningful image alternative text.
- Render untrusted or content-file text with safe text APIs. Do not insert it as HTML.
- Optimize new raster images and provide intrinsic dimensions.

## Content Schema

Articles use these fields:

- `section`: `research`, `intensification`, `sustainability`, `about`, or `languages`.
- `language`: `it`, `en`, or `de`.
- `title`: nonempty string.
- `body`: nonempty string.
- `published`: boolean.
- `updated`: ISO date in `YYYY-MM-DD` format.

Preserve the language of each article.

## Commands

Run commands from `beatrice-portfolio/`:

- `npm run build`: generate `dist/`.
- `npm run check`: rebuild and validate generated output.
- `npm test`: run dependency-free Node.js tests.
- `npm run validate`: run tests, rebuild, and validate generated output.
- `npm run dev`: rebuild and serve locally.
- `npm run preview`: serve an existing build.

On Windows systems where PowerShell blocks `npm.ps1`, use `npm.cmd`.

## Verification

Before handing off a change:

1. Review `git status` and preserve unrelated user changes.
2. Run the relevant Node.js syntax or unit tests.
3. Run `npm run build`.
4. Run `npm run check`.
5. Verify both root-path and GitHub Pages base-path behavior when routing changes.
6. Check navigation and language switching at mobile and desktop widths.
7. Confirm that all internal links and referenced assets resolve.
8. Report what was tested and any checks that were not performed.

Do not commit, push, deploy, rewrite history, or modify the archive unless explicitly
requested.
