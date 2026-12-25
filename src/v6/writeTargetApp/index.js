import fs from "node:fs";

/**
 * Stage 3: Write updated app.js once to disk if anything changed.
 */
export function writeTargetApp(appInfo, updated) {
    const changed = Boolean(appInfo.exists && (updated.importResult.updated || updated.routeResult.updated));
    if (changed) {
        fs.writeFileSync(appInfo.absPath, updated.content, "utf8");
    }

    return {
        written: changed,
        importResult: updated.importResult,
        routeResult: updated.routeResult
    };
}
