// Rend chaque visage dans plusieurs états avec le runtime OpenBone, pour la planche et les tests.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { deserialize, textureAssets } from "@openbone/core";
import { OpenBoneInstance } from "@openbone/runtime";
import { CanvasRenderer } from "@openbone/render-canvas";
const DIR = process.argv[2], OUT = process.argv[3], Z = +(process.argv[4] || 4);
mkdirSync(OUT, { recursive: true });
const STATES = [
  ["neutre", (sm) => {}],
  ["clignement", (sm, inst) => { sm.fire("cligne"); return 0.07; }],
  ["regard-gauche", (sm) => sm.setNumber("regardX", -1)],
  ["regard-droite", (sm) => sm.setNumber("regardX", 1)],
  ["regard-bas", (sm) => sm.setNumber("regardY", 1)],
  ["parole", (sm) => { sm.setBool("parle", true); return 0.17; }],
  ["stress", (sm) => sm.setNumber("stress", 0.5)],
  ["panique", (sm) => sm.setNumber("stress", 1)],
  ["soulagement", (sm) => sm.setBool("soulage", true)],
];
for (const id of process.argv.slice(5)) {
  const doc = deserialize(readFileSync(`${DIR}/${id}.obone`, "utf8"));
  const images = new Map();
  for (const t of textureAssets(doc)) images.set(t.id, await loadImage(`${DIR}/${t.src}`));
  for (const [name, fn] of STATES) {
    const inst = new OpenBoneInstance(doc, { scriptHost: null });
    const sm = inst.useStateMachine("visage");
    inst.advance(0);
    for (let i = 0; i < 10; i++) inst.advance(1 / 30);
    const extra = fn(sm, inst) ?? 0.6;
    let t = 0; while (t < extra) { inst.advance(1 / 60); t += 1 / 60; }
    const c = createCanvas(Math.round(doc.width * Z), Math.round(doc.height * Z));
    new CanvasRenderer(c.getContext("2d"), (k) => images.get(k)).render(inst.skeleton, { view: { x: 0, y: 0, zoom: Z } });
    writeFileSync(`${OUT}/${id}-${name}.png`, c.toBuffer("image/png"));
  }
  console.log(id, "rendu");
}
