import { readTargetApp } from "./readTargetApp.js";
import { readInputRules } from "./readInputRules.js";
import { scanProjectTree } from "./scanProjectTree.js";
import { compareMatches } from "./compareMatches.js";
import { checkExports } from "./checkExports.js";

/**
 * Stage 1: Discover everything that can be hooked into app.js.
 * When `only` is provided (e.g. "read" or "read.js"), limits matching to just that item.
 */
export function discoverHooks(cwd, target = "app.js", only = null) {
    const appInfo = readTargetApp(cwd, target);
    const rules = readInputRules(target);

    let targetFiles = rules.targetFiles;
    if (only) {
        const mapped = rules.mappings[only];
        const wanted = mapped || (only.endsWith(".js") ? only : `${only}.js`);
        targetFiles = rules.targetFiles.filter((f) => f === wanted);
    }

    const projectFiles = scanProjectTree(cwd);
    const matches = compareMatches(projectFiles, targetFiles);
    const exportsReport = checkExports(cwd, matches);

    return {
        appInfo,
        targetExists: appInfo.exists,
        canHook: rules.canHook,
        mappings: rules.mappings,
        targetFiles,
        only,
        matches,
        exportsReport
    };
}
