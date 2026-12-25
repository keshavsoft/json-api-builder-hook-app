import fs from "node:fs";
import path from "node:path";

const DEFAULT_EXPORT_RE = /export\s+default\s+(?:async\s+)?(?:function\s+([A-Za-z_$][\w$]*)|class\s+([A-Za-z_$][\w$]*)|([A-Za-z_$][\w$]*))?/;
const NAMED_EXPORT_RE = /export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/;

/**
 * Step 5: Inspect each matched file on disk to confirm it exposes an export.
 */
export function checkExports(cwd, matches) {
    return matches.map((item) => {
        const absPath = path.join(cwd, item.relPath);
        const content = fs.existsSync(absPath) ? fs.readFileSync(absPath, "utf8") : "";

        const defaultMatch = content.match(DEFAULT_EXPORT_RE);
        if (defaultMatch) {
            return {
                ...item,
                hasExport: true,
                exportType: "default",
                exportName: defaultMatch[1] || defaultMatch[2] || defaultMatch[3] || path.basename(item.file, ".js")
            };
        }

        const namedMatch = content.match(NAMED_EXPORT_RE);
        if (namedMatch) {
            return {
                ...item,
                hasExport: true,
                exportType: "named",
                exportName: namedMatch[1]
            };
        }

        return {
            ...item,
            hasExport: false,
            exportType: null,
            exportName: null
        };
    });
}
