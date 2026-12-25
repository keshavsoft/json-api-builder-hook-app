import { readTargetApp } from "./readTargetApp.js";
import { readInputRules } from "./readInputRules.js";
import { scanProjectTree } from "./scanProjectTree.js";
import { compareMatches } from "./compareMatches.js";
import { checkExports } from "./checkExports.js";

/**
 * Stage 1: Discover everything that can be hooked into app.js.
 */
export function discoverHooks(cwd, target = "app.js") {
    const appInfo = readTargetApp(cwd, target);
    const rules = readInputRules(target);
    const projectFiles = scanProjectTree(cwd);
    const matches = compareMatches(projectFiles, rules.targetFiles);
    const exportsReport = checkExports(cwd, matches);

    return {
        appInfo,
        targetExists: appInfo.exists,
        canHook: rules.canHook,
        mappings: rules.mappings,
        targetFiles: rules.targetFiles,
        matches,
        exportsReport
    };
}
