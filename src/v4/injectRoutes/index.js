import fs from "node:fs";

const ROUTE_MAP = {
    "create.js": (name) => `app.post("/customers", ${name});`,
    "read.js": (name) => `app.get("/customers", ${name});`,
    "update.js": (name) => `app.put("/customers/:id", ${name});`,
    "delete.js": (name) => `app.delete("/customers/:id", ${name});`
};

/**
 * Step 8: Register Hono CRUD routes right after `const app = new Hono();` in app.js.
 * Reads the latest app.js from disk so it preserves imports added by Step 7.
 */
export function injectRoutes(appInfo, exportsReport) {
    if (!appInfo.exists) {
        return { ok: false, addedRoutes: [], skippedRoutes: [], reason: "Target app file not found." };
    }

    const content = fs.readFileSync(appInfo.absPath, "utf8");
    const addedRoutes = [];
    const skippedRoutes = [];

    for (const item of exportsReport) {
        const builder = ROUTE_MAP[item.file];
        if (!builder || !item.hasExport || !item.exportName) {
            continue;
        }

        const line = builder(item.exportName);
        if (content.includes(line)) {
            skippedRoutes.push({ file: item.relPath, reason: "already registered" });
            continue;
        }

        addedRoutes.push(line);
    }

    if (addedRoutes.length === 0) {
        return { ok: true, addedRoutes, skippedRoutes, updated: false };
    }

    const lines = content.replace(/\r\n/g, "\n").split("\n");
    let insertAt = lines.findIndex((l) => /new\s+Hono\s*\(/.test(l));
    if (insertAt === -1) {
        return { ok: false, addedRoutes: [], skippedRoutes, reason: "Could not find `new Hono()` in app.js." };
    }

    lines.splice(insertAt + 1, 0, "", ...addedRoutes);
    fs.writeFileSync(appInfo.absPath, lines.join("\n"), "utf8");

    return { ok: true, addedRoutes, skippedRoutes, updated: true };
}
