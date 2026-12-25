#!/usr/bin/env node
import { checkHooks } from "../src/index.js";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage:");
    console.log("  json-api-builder-hook-app           # hook all matching files present in cwd");
    console.log("  json-api-builder-hook-app <name>    # hook only one: create | read | update | delete | routes");
    console.log("  Next: npm install && npm start");
    process.exit(0);
}

const only = args[0] || null;
const result = checkHooks({ cwd: process.cwd(), target: "app.js", only });

console.log(JSON.stringify(result, null, 2));
if (result.ok) {
    console.error("Next: npm install && npm start");
}
