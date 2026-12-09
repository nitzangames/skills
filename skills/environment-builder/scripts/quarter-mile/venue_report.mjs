// Run from the Quarter Mile root. Measurements use the game's own mesh decoders.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { gunzipSync } from "node:zlib";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { models: { type: "string", default: "web/public/models" } },
});
const fromRepo = (path) => import(pathToFileURL(resolve(path)).href);
const [{ ENV_IDS }, { decodeGeometry }, { isSpectator, figureShape, spectatorGeometry }] =
  await Promise.all(["web/data/rules.js", "web/src/car-model.js", "web/src/spectators.js"].map(fromRepo));
const read = (name) => gunzipSync(readFileSync(join(values.models, name + ".gz")));
const mesh = read("scenery.mesh");
const library = decodeGeometry(mesh.buffer.slice(mesh.byteOffset, mesh.byteOffset + mesh.byteLength));
const triangles = (geo) => (geo.index?.count ?? geo.getAttribute("position").count) / 3;
const costs = library.map((geo, group) => isSpectator(group)
  ? [0, 1, 2].map((shape) => triangles(spectatorGeometry(group, shape)))
  : [triangles(geo)]);

for (const slug of positionals.length ? positionals : ENV_IDS) {
  const index = ENV_IDS.indexOf(slug);
  if (index < 0) throw Error("Unknown venue " + slug + ". Available: " + ENV_IDS.join(", "));
  const scene = read("venue-" + index + ".scene");
  const groups = scene.readUInt32LE(0);
  if (!groups || groups > costs.length) throw Error("Incompatible scenery library for " + slug);
  let offset = 4, instances = 0, total = 0;
  const contributors = [];
  for (let group = 0; group < groups; group++) {
    const count = scene.readUInt32LE(offset);
    offset += 4;
    let subtotal = costs[group][0] * count;
    if (isSpectator(group)) {
      subtotal = 0;
      for (let i = 0; i < count; i++) {
        const seed = scene.readUInt8(offset + i * 112 + 111);
        subtotal += costs[group][figureShape(group, seed)];
      }
    }
    offset += count * 112;
    instances += count;
    total += subtotal;
    contributors.push({ group, subtotal, count });
  }
  if (offset !== scene.length) throw Error("Unexpected instance data length for " + slug);
  contributors.sort((a, b) => b.subtotal - a.subtotal);
  console.log(slug + "  " + total + " static triangles, " + instances + " instances");
  for (const { group, subtotal, count } of contributors.slice(0, 3))
    console.log("  group " + group + "  " + subtotal + " triangles across " + count + " instances");
}
