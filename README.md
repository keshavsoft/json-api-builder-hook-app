# json-api-builder-hook-app

[![npm version](https://img.shields.io/npm/v/json-api-builder-hook-app)](https://www.npmjs.com/package/json-api-builder-hook-app) [![docs](https://img.shields.io/badge/docs-GitHub%20Pages-0f766e)](https://keshavsoft.github.io/json-api-builder-hook-app/)

Discover hookable files for **`app.js`** directly inside `process.cwd()`, powered by rules and mappings from [`json-api-builder-input`](https://github.com/keshavsoft/json-api-builder-input).

## Quick Start (`npx`)

```bash
cd my-hono-api
npx json-api-builder-hook-app
```

Optionally pass a target filename:

```bash
npx json-api-builder-hook-app app.js
```

## Programmatic Usage

Pass only **`cwd`** and **`target`** — all rules and filename mappings stay inside this package via `json-api-builder-input`.

```js
import { checkHooks } from "json-api-builder-hook-app";

const result = checkHooks({
    cwd: process.cwd(),
    target: "app.js"
});

console.log(result.matches);
console.log(result.filteredTree);
```

## Structure

```text
json-api-builder-hook-app/
├── bin/cli.js                    # npx CLI entry
├── src/
│   ├── index.js                  # Root barrel exporting checkHooks
│   └── v1/
│       ├── index.js              # Pure orchestrator
│       ├── readInputRules/       # Reads rules & mappings from json-api-builder-input
│       ├── scanProjectTree/      # Scans cwd and immediate folders
│       ├── compareMatches/       # Filters matching hookable files
│       └── buildFilteredTree/    # Builds nested result tree
└── docs/index.html               # GitHub Pages docs
```

---

Package on [npm](https://www.npmjs.com/package/json-api-builder-hook-app) · Docs on [GitHub Pages](https://keshavsoft.github.io/json-api-builder-hook-app/).
# json-api-builder-hook-app
