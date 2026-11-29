import { test } from "node:test";

test("[DOC-R001] [DOC-R003] [DOC-R007] static output is complete and local links resolve", async () => {
  await import("../scripts/check-output.mjs");
});
