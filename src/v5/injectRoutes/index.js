const ROUTE_MAP = {
    "routes.js": (name) => `app.route("/", ${name});`,
    "create.js": (name) => `app.post("/customers", ${name});`,
    "read.js": (name) => `app.get("/customers", ${name});`,
    "update.js": (name) => `app.put("/customers/:id", ${name});`,
    "delete.js": (name) => `app.delete("/customers/:id", ${name});`
};

/**
 * Pure step: Register matched Hono routes/sub-routers right after
 * `const app = new Hono();` in `content`.
 * Does NOT touch disk.
 */
export function injectRoutes(content, exportsReport = []) {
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
        return { ok: true, content, addedRoutes, skippedRoutes, updated: false };
    }

    const lines = content.replace(/\r\n/g, "\n").split("\n");
    const insertAt = lines.findIndex((l) => /new\s+Hono\s*\(/.test(l));
    if (insertAt === -1) {
        return {
            ok: false,
            content,
            addedRoutes: [],
            skippedRoutes,
            updated: false,
            reason: "Could not find `new Hono()` in target app file."
        };
    }

    lines.splice(insertAt + 1, 0, "", ...addedRoutes);
    return {
        ok: true,
        content: lines.join("\n"),
        addedRoutes,
        skippedRoutes,
        updated: true
    };
}
