#!/usr/bin/env node
import { checkHooks } from "../src/index.js";

const rawArgs = process.argv.slice(2);
const asJson = rawArgs.includes("--json");
const args = rawArgs.filter((arg) => arg !== "--json");

if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage:");
    console.log("  json-api-builder-hook-app           # hook all matching files present in cwd");
    console.log("  json-api-builder-hook-app <name>    # hook only one: create | read | update | delete | routes");
    console.log("  Flags: --json");
    console.log("  Next: npm install && npm start");
    process.exit(0);
}

const only = args[0] || null;
const result = checkHooks({ cwd: process.cwd(), target: "app.js", only });

if (asJson) {
    console.log(JSON.stringify(result, null, 2));
} else if (!result.targetExists) {
    console.error(`Target not found: ${result.target}`);
    process.exit(1);
} else {
    const imports = result.importResult?.addedImports || [];
    const routes = result.routeResult?.addedRoutes || [];
    const skipped = [
        ...(result.importResult?.skippedImports || []),
        ...(result.routeResult?.skippedRoutes || [])
    ];

    for (const line of imports) console.log(`hooked import  ${line}`);
    for (const line of routes) console.log(`hooked route   ${line}`);
    for (const s of skipped) console.log(`skipped        ${s.file} (${s.reason})`);

    if (result.written) {
        console.log(`Done! ${imports.length} import(s), ${routes.length} route(s) written to ${result.target}.`);
    } else if (result.matches.length === 0) {
        console.log(`No matching hookable files found${only ? ` for "${only}"` : ""}.`);
    } else {
        console.log(`Nothing to update — ${result.target} is already hooked.`);
    }
    console.log("Next: npm install && npm start");
}
