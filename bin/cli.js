#!/usr/bin/env node
import { checkHooks } from "../src/index.js";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage:");
    console.log("  json-api-builder-hook-app           # hook matching files into app.js");
    console.log("  json-api-builder-hook-app <target>  # e.g. app.js");
    console.log("  Next: npm install && npm start");
    process.exit(0);
}

const target = args[0] || "app.js";
const result = checkHooks({ cwd: process.cwd(), target });

console.log(JSON.stringify(result, null, 2));
if (result.ok) {
    console.error("Next: npm install && npm start");
}
