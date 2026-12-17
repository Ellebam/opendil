import { format } from "prettier";
// Run from the repository root. The spec tests compare these contracts with
// every component and property consumed by the renderer.
import { readFileSync, writeFileSync } from "node:fs";
import { componentContracts, extractApi } from "../scripts/agent-spec-api.mjs";

const source = readFileSync("spec/genui.agent.md", "utf8");
const { layout, svgProps } = extractApi();
const schema = {};
const shared = [
  ...source
    .split("Shared layout props")[1]
    .split(":\n")[1]
    .split("\n\n")[0]
    .matchAll(/\x60([^\x60]+)\x60/g),
].map((m) => m[1]);
for (const [name, { children, fields }] of componentContracts(
  source,
  layout,
  svgProps,
)) {
  const props = {};
  for (const field of fields.flatMap((f) => (f === "layout" ? shared : [f]))) {
    if (field === "no props" || field === "svg props") continue;
    const match = /^([\w-]+)(\??):([^=]+)/.exec(field);
    if (!match) throw Error(field);
    props[match[1]] = match[2] + match[3];
  }
  schema[name] = { children, props };
}
const vocabulary = readFileSync(
  "packages/opendil/src/dil/widgets/primitives/vocabulary.ts",
  "utf8",
);
const svg = vocabulary
  .split("const SVG_ELEMENTS = new Set([")[1]
  .split("]);")[0];
const contracts = {
  schema,
  svg: [...svg.matchAll(/"([\w-]+)"/g)].map((m) => m[1]),
  svgProps: [...svgProps],
};
const output = "rust/src/contracts.json";
const json = await format(JSON.stringify(contracts), { parser: "json" });
if (process.argv.includes("--check")) {
  if (readFileSync(output, "utf8") !== json)
    throw Error("Run node rust/generate.mjs");
} else writeFileSync(output, json);
