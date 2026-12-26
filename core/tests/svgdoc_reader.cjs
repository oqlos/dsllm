/* Open SVGDoc documents with the reader of SVGDoc Studio: `node svgdoc_reader.cjs CORE_JS FILE...`. Prints JSON lines. */
"use strict";
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
require(resolve(process.argv[2]));

(async () => {
  for (const file of process.argv.slice(3)) {
    let answer;
    try {
      const { p, state, files } = await SVGDoc.open(SVGDoc.token(readFileSync(file, "utf8")));
      const hashes = {};
      for (const { name, data } of files) hashes[name] = await SVGDoc.sha(data);
      answer = { ok: true, document: { policy: p, state, files: hashes } };
    } catch (error) {
      answer = { ok: false, error: String(error.message) };
    }
    console.log(JSON.stringify(answer));
  }
})();
