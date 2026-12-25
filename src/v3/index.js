import { readTargetApp } from "./readTargetApp/index.js";
import { readInputRules } from "./readInputRules/index.js";
import { scanProjectTree } from "./scanProjectTree/index.js";
import { compareMatches } from "./compareMatches/index.js";
import { checkExports } from "./checkExports/index.js";
import { buildFilteredTree } from "./buildFilteredTree/index.js";
import { injectImports } from "./injectImports/index.js";
import { injectRoutes } from "./injectRoutes/index.js";

/**
 * Pure orchestrator telling the full v3 story step by step:
 * 1. Read target app.js in cwd
 * 2. Read rules & mappings from json-api-builder-input
 * 3. Scan project tree in cwd
 * 4. Compare matches against targetFiles
 * 5. Check exports in every matched file
 * 6. Build filtered tree of hookable files
 * 7. Inject missing ES imports into the top of app.js
 * 8. Register Hono CRUD routes right after `const app = new Hono();`
 */
export function checkHooks({ cwd = process.cwd(), target = "app.js" } = {}) {
    const appInfo = readTargetApp(cwd, target);
    const rules = readInputRules(target);
    const projectFiles = scanProjectTree(cwd);
    const matches = compareMatches(projectFiles, rules.targetFiles);
    const exportsReport = checkExports(cwd, matches);
    const filteredTree = buildFilteredTree(matches);
    const importResult = injectImports(appInfo, exportsReport);
    const routeResult = injectRoutes(appInfo, exportsReport);

    return {
        ok: true,
        cwd,
        target: appInfo.target,
        targetExists: appInfo.exists,
        canHook: rules.canHook,
        mappings: rules.mappings,
        targetFiles: rules.targetFiles,
        matches,
        exportsReport,
        filteredTree,
        importResult,
        routeResult
    };
}
