# json-api-builder-hook-app

[![npm version](https://img.shields.io/npm/v/json-api-builder-hook-app)](https://www.npmjs.com/package/json-api-builder-hook-app) [![docs](https://img.shields.io/badge/docs-GitHub%20Pages-0f766e)](https://keshavsoft.github.io/json-api-builder-hook-app/)

Automatically discover and wire hookable files (`routes.js`, `create.js`, `read.js`, `update.js`, `delete.js`, and more) straight into **`app.js`** inside `process.cwd()` — **zero hardcoded route maps**, driven completely by [`json-api-builder-input`](https://github.com/keshavsoft/json-api-builder-input) snippets and [`estree-printer`](https://github.com/keshavsoft/estree-printer).

## Quick Start (`npx`)

```bash
cd my-hono-api
npx json-api-builder-hook-app
```

Optionally pass a target file:

```bash
npx json-api-builder-hook-app app.js
```

## The Story (3 Clean Stages)

1. **`discoverHooks`** — reads `app.js`, loads `rules` & `mappings` from `json-api-builder-input`, scans `cwd`, matches files, and inspects every matched file's `export`.
2. **`applyHooks`** — builds missing ES imports from the common `snippets.crud.import` AST and route calls from each folder's `consume.json` AST via `estree-printer` (in memory, idempotent — skips duplicates).
3. **`writeTargetApp`** — writes the updated `app.js` once to disk only if something changed.

## Programmatic Usage

Pass only **`cwd`** and **`target`** — all rules, mappings, and AST snippets live inside `json-api-builder-input`.

```js
import { checkHooks } from "json-api-builder-hook-app";

const result = checkHooks({
    cwd: process.cwd(),
    target: "app.js"
});

console.log(result.importResult, result.routeResult);
```

## Structure

```text
json-api-builder-hook-app/
├── bin/cli.js                  # npx CLI entry
├── src/
│   ├── index.js                # Root barrel exporting ./v7/
│   ├── v1/ .. v6/              # Preserved versions
│   └── v7/
│       ├── index.js            # Pure 3-stage orchestrator
│       ├── discoverHooks/      # Stage 1: read app, rules, scan, match, checkExports
│       ├── applyHooks/         # Stage 2: injectImports & injectRoutes via AST snippets
│       └── writeTargetApp/     # Stage 3: Single safe write to disk
└── docs/index.html             # GitHub Pages docs
```

---

Place files first with [`json-api-builder-templates-app`](https://www.npmjs.com/package/json-api-builder-templates-app), or launch the full browser studio with [`json-api-builder-http`](https://www.npmjs.com/package/json-api-builder-http).
