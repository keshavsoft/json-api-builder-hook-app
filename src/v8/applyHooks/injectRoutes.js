import path from "node:path";
import input from "json-api-builder-input";
import printEstree from "estree-printer";

function findConsumeNode(fileName) {
    const key = path.basename(fileName, ".js");
    const crudEntry = input?.snippets?.crud?.[key];
    if (crudEntry?.consume) return crudEntry.consume;

    const topEntry = input?.snippets?.[key];
    if (topEntry?.consume) return topEntry.consume;
    return null;
}

function renderConsumeLine(fileName, exportName) {
    const template = findConsumeNode(fileName);
    if (!template) return null;

    const node = structuredClone(template);
    const args = node?.expression?.arguments;
    if (Array.isArray(args) && args.length >= 2 && args[1]?.type === "Identifier") {
        args[1].name = exportName;
    }

    return printEstree({ type: "Program", sourceType: "module", body: [node] }).trim();
}

/**
 * Zero hardcoded ROUTE_MAP:
 * Reads each consume.json AST directly from json-api-builder-input and prints via estree-printer.
 */
export function injectRoutes(content, exportsReport) {
    const addedRoutes = [];
    const skippedRoutes = [];

    for (const item of exportsReport) {
        if (!item.hasExport || !item.exportName) continue;

        const line = renderConsumeLine(item.file, item.exportName);
        if (!line) {
            skippedRoutes.push({ file: item.relPath, reason: "no consume snippet in input" });
            continue;
        }

        if (content.includes(line)) {
            skippedRoutes.push({ file: item.relPath, reason: "already registered" });
            continue;
        }

        addedRoutes.push(line);
    }

    if (addedRoutes.length === 0) {
        return { content, addedRoutes, skippedRoutes, updated: false };
    }

    const lines = content.replace(/\r\n/g, "\n").split("\n");
    const insertAt = lines.findIndex((l) => /new\s+Hono\s*\(/.test(l));
    if (insertAt === -1) {
        return { content, addedRoutes: [], skippedRoutes, updated: false, reason: "Could not find `new Hono()` in app.js." };
    }

    lines.splice(insertAt + 1, 0, "", ...addedRoutes);
    return { content: lines.join("\n"), addedRoutes, skippedRoutes, updated: true };
}
