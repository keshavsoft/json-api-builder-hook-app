export function injectImports(content, exportsReport) {
    const addedImports = [];
    const skippedImports = [];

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
        return { content, addedImports, skippedImports, updated: false };
    }

    const lines = content.replace(/\r\n/g, "\n").split("\n");
    let insertAt = 0;
    for (let i = 0; i < lines.length; i++) {
        if (/^\s*import\s+/.test(lines[i])) {
            insertAt = i + 1;
        }
    }

    lines.splice(insertAt, 0, ...addedImports);
    return { content: lines.join("\n"), addedImports, skippedImports, updated: true };
}
