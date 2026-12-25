import fs from "node:fs";
import path from "node:path";

const IGNORE_DIRS = new Set(["node_modules", ".git"]);

export function scanProjectTree(cwd) {
    const files = [];
    if (!fs.existsSync(cwd)) return files;

    const entries = fs.readdirSync(cwd, { withFileTypes: true });
    for (const entry of entries) {
        if (entry.isFile()) {
            files.push({ dir: "", file: entry.name, relPath: entry.name });
        } else if (entry.isDirectory() && !IGNORE_DIRS.has(entry.name)) {
            const subDir = path.join(cwd, entry.name);
            for (const sub of fs.readdirSync(subDir, { withFileTypes: true })) {
                if (sub.isFile()) {
                    files.push({
                        dir: entry.name,
                        file: sub.name,
                        relPath: `${entry.name}/${sub.name}`
                    });
                }
            }
        }
    }

    return files;
}
