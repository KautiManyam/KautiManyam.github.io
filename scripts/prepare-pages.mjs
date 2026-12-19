import { cp, rm, writeFile } from "node:fs/promises";

const docs = new URL("../docs/", import.meta.url);
await rm(docs, { recursive: true, force: true });
await cp(new URL("../out/", import.meta.url), docs, { recursive: true });
await writeFile(new URL(".nojekyll", docs), "");
