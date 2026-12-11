// The reporter's repro.mjs (DanielMiddleton/rolldown-bun-windows-repro@96641a3), with the loop
// moved into a worker_threads Worker. Prints the same lines, so the same parser reads both.
import { createRequire } from "node:module";
import { Worker, isMainThread, parentPort } from "node:worker_threads";

if (isMainThread) {
  const rolldownVersion = createRequire(import.meta.url)("rolldown/package.json").version;
  const runtime = typeof Bun === "undefined" ? `node ${process.version}` : `bun ${Bun.version}`;
  console.log(`${runtime}, rolldown ${rolldownVersion}, ${process.platform}-${process.arch}, worker`);
  const worker = new Worker(new URL(import.meta.url));
  worker.on("message", (line) => {
    console.log(line);
    process.exit(line === "5000 calls ok" ? 0 : 1);
  });
  worker.on("error", (error) => {
    console.log(`worker error: ${error?.stack ?? error}`);
    process.exit(1);
  });
} else {
  const { parse } = await import("rolldown/utils");
  let line = "5000 calls ok";
  for (let call = 1; call <= 5000; call++) {
    const result = await parse("a.js", "export const x = 1;");
    if (!Array.isArray(result.errors)) {
      line = `BROKEN at call ${call}: errors=${result.errors} module=${result.module} comments=${result.comments}`;
      break;
    }
  }
  parentPort.postMessage(line);
}
