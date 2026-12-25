#!/usr/bin/env node
import { checkHooks } from "../src/index.js";

const target = process.argv[2] || "app.js";
const result = checkHooks({ cwd: process.cwd(), target });

console.log(JSON.stringify(result, null, 2));
