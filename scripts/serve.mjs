import { staticServer } from "./static-server.mjs";

const server = await staticServer({ port: Number(process.env.PORT ?? 4173) });
console.log(`Modeler documentation: ${server.url}/`);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => void server.close());
