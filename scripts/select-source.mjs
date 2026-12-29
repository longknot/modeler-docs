import { appendFile } from "node:fs/promises";
import { selectSource } from "./engines.mjs";

const { ref, version } = selectSource(process.env.MODELER_REF);
console.log(`Modeler source: ${ref}, examples: ${version}`);
await appendFile(process.env.GITHUB_OUTPUT, `ref=${ref}\nversion=${version}\n`);
