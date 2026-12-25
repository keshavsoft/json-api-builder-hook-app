import fs from "node:fs";

/**
 * Single disk-write step at the end of the v5 pipeline.
 */
export function writeTargetApp(absPath, content, dirty) {
    if (!dirty) {
        return { ok: true, wrote: false };
    }
    fs.writeFileSync(absPath, content, "utf8");
    return { ok: true, wrote: true, path: absPath };
}
