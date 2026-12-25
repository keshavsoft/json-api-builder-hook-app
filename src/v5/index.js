import { readTargetApp } from "./readTargetApp/index.js";
import { readInputRules } from "./readInputRules/index.js";
import { scanProjectTree } from "./scanProjectTree/index.js";
import { compareMatches } from "./compareMatches/index.js";
import { checkExports } from "./checkExports/index.js";
import { buildFilteredTree } from "./buildFilteredTree/index.js";
import { injectImports } from "./injectImports/index.js";
import { injectRoutes } from "./injectRoutes/index.js";
import { writeTargetApp } from "./writeTargetApp/index.js";

/**
 * Pure step-by-step pipeline for v5.
 * Each step takes the current state and returns the updated state.
 * Only `writeTargetApp` writes to disk, once at the very end.
 */
const PIPELINE = [
    {
        name: "readTargetApp",
        run: (s) => ({ ...s, appInfo: readTargetApp(s.cwd, s.target) })
    },
    {
        name: "readInputRules",
        run: (s) => ({ ...s, rules: readInputRules(s.target) })
    },
    {
        name: "scanProjectTree",
        run: (s) => ({ ...s, projectFiles: scanProjectTree(s.cwd) })
    },
    {
        name: "compareMatches",
        run: (s) => ({ ...s, matches: compareMatches(s.projectFiles, s.rules.targetFiles) })
    },
    {
        name: "checkExports",
        run: (s) => ({ ...s, exportsReport: checkExports(s.cwd, s.matches) })
    },
    {
        name: "buildFilteredTree",
        run: (s) => ({ ...s, filteredTree: buildFilteredTree(s.matches) })
    },
    {
        name: "injectImports",
        run: (s) => {
            if (!s.appInfo.exists) {
                return {
                    ...s,
                    importResult: { ok: false, addedImports: [], skippedImports: [], updated: false, reason: "Target app file not found." }
                };
            }
            const res = injectImports(s.appInfo.content, s.exportsReport);
            return {
                ...s,
                content: res.content,
                dirty: Boolean(s.dirty || res.updated),
                importResult: {
                    ok: res.ok,
                    addedImports: res.addedImports,
                    skippedImports: res.skippedImports,
                    updated: res.updated
                }
            };
        }
    },
    {
        name: "injectRoutes",
        run: (s) => {
            if (!s.appInfo.exists) {
                return {
                    ...s,
                    routeResult: { ok: false, addedRoutes: [], skippedRoutes: [], updated: false, reason: "Target app file not found." }
                };
            }
            const baseContent = s.content ?? s.appInfo.content;
            const res = injectRoutes(baseContent, s.exportsReport);
            return {
                ...s,
                content: res.content,
                dirty: Boolean(s.dirty || res.updated),
                routeResult: {
                    ok: res.ok,
                    addedRoutes: res.addedRoutes,
                    skippedRoutes: res.skippedRoutes,
                    updated: res.updated,
                    ...(res.reason ? { reason: res.reason } : {})
                }
            };
        }
    },
    {
        name: "writeTargetApp",
        run: (s) => {
            if (!s.appInfo.exists) {
                return { ...s, writeResult: { ok: false, wrote: false } };
            }
            return { ...s, writeResult: writeTargetApp(s.appInfo.absPath, s.content, s.dirty) };
        }
    }
];

export function start({ cwd = process.cwd(), target = "app.js", onStep = null } = {}) {
    let state = { cwd, target, content: null, dirty: false };

    for (const step of PIPELINE) {
        state = step.run(state);
        if (typeof onStep === "function") {
            onStep(step.name, state);
        }
    }

    return {
        ok: Boolean(state.appInfo?.exists && state.importResult?.ok && state.routeResult?.ok),
        cwd: state.cwd,
        target: state.appInfo.target,
        targetExists: state.appInfo.exists,
        canHook: state.rules.canHook,
        mappings: state.rules.mappings,
        targetFiles: state.rules.targetFiles,
        matches: state.matches,
        exportsReport: state.exportsReport,
        filteredTree: state.filteredTree,
        importResult: state.importResult,
        routeResult: state.routeResult,
        writeResult: state.writeResult
    };
}

export { start as checkHooks, PIPELINE };
