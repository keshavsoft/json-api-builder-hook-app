import { injectImports } from "./injectImports.js";
import { injectRoutes } from "./injectRoutes.js";

/**
 * Stage 2: Hook discovered files into app.js content (in memory only).
 */
export function applyHooks(plan) {
    if (!plan.appInfo.exists) {
        return {
            content: "",
            importResult: { ok: false, addedImports: [], skippedImports: [], updated: false },
            routeResult: { ok: false, addedRoutes: [], skippedRoutes: [], updated: false }
        };
    }

    const importStep = injectImports(plan.appInfo.content, plan.exportsReport);
    const routeStep = injectRoutes(importStep.content, plan.exportsReport);

    return {
        content: routeStep.content,
        importResult: {
            ok: true,
            addedImports: importStep.addedImports,
            skippedImports: importStep.skippedImports,
            updated: importStep.updated
        },
        routeResult: {
            ok: true,
            addedRoutes: routeStep.addedRoutes,
            skippedRoutes: routeStep.skippedRoutes,
            updated: routeStep.updated
        }
    };
}
