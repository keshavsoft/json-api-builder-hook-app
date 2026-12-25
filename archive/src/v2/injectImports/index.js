import fs from "node:fs";

/**
 * Step 7: Build ES import lines from exportsReport and insert missing ones
 * right after the last existing import line in target app.js.
 */
export function injectImports(appInfo, exportsReport) {
    if (!appInfo.exists) {
        return { ok: false, addedImports: [], skippedImports: [], reason: "Target app file not found." };
    }

    const addedImports = [];
    const skippedImports = [];
    let content = appInfo.content;

    for (const item of exportsReport) {
        if (!item.hasExport || !item.exportName) {
            skippedImports.push({ file: item.relPath, reason: "no export" });
            continue;
        }

        const spec = `./${item.relPath.replace(/\\/g, "/")}`;
        if (content.includes(`"${spec}"`) || content.includes(`'${spec}'`)) {
            skippedImports.push({ file: item.relPath, reason: "already imported" });
            continue;
        }

        const line = item.exportType === "named"
            ? `import { ${item.exportName} } from "${spec}";`
            : `import ${item.exportName} from "${spec}";`;

        addedImports.push(line);
    }

    if (addedImports.length === 0) {
        return { ok: true, addedImports, skippedImports, updated: false };
    }

    const lines = content.replace(/\r\n/g, "\n").split("\n");
    let insertAt = 0;
    for (let i = 0; i < lines.length; i++) {
        if (/^\s*import\s+/.test(lines[i])) {
            insertAt = i + 1;
        }
    }

    lines.splice(insertAt, 0, ...addedImports);
    const updatedContent = lines.join("\n");
    fs.writeFileSync(appInfo.absPath, updatedContent, "utf8");

    return { ok: true, addedImports, skippedImports, updated: true };
}
