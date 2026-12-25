import { discoverHooks } from "./discoverHooks/index.js";
import { applyHooks } from "./applyHooks/index.js";
import { writeTargetApp } from "./writeTargetApp/index.js";

/**
 * Clean 3-stage orchestrator (v8):
 * 1. discoverHooks  → what can be hooked (all present, or single `only` item)
 * 2. applyHooks     → inject imports & routes in memory via input AST snippets
 * 3. writeTargetApp → write app.js once if changed
 */
export function checkHooks({ cwd = process.cwd(), target = "app.js", only = null } = {}) {
    const plan = discoverHooks(cwd, target, only);
    const updated = applyHooks(plan);
    const saved = writeTargetApp(plan.appInfo, updated);

    return {
        ok: true,
        cwd,
        target: plan.appInfo.target,
        targetExists: plan.targetExists,
        only: plan.only,
        canHook: plan.canHook,
        mappings: plan.mappings,
        targetFiles: plan.targetFiles,
        matches: plan.matches,
        exportsReport: plan.exportsReport,
        written: saved.written,
        importResult: saved.importResult,
        routeResult: saved.routeResult
    };
}
