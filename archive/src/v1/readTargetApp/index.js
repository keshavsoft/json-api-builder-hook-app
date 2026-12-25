import fs from "node:fs";
import path from "node:path";

/**
 * Step 1: Confirm the target file (e.g. app.js) exists inside cwd and read its contents.
 */
export function readTargetApp(cwd, target = "app.js") {
    const absPath = path.join(cwd, target);
    const exists = fs.existsSync(absPath);

    return {
        target,
        absPath,
        exists,
        content: exists ? fs.readFileSync(absPath, "utf8") : ""
    };
}
