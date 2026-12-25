import fs from "node:fs";
import path from "node:path";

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
