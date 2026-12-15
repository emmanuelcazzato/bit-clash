// Construit un rig OpenBone (.obone) par personnage à partir de rig.json (positions des couches).
// node build_rig.mjs <dossier visages> <id...>
// Os : tete > oeil-g/d > pupille-g/d, sourcil-g/d, bouche. Machine à états « visage » :
//   entrées regardX, regardY (-1..1), stress (0..1), parle (oui/non), soulage (oui/non), cligne (déclencheur).
import { readFileSync, writeFileSync } from "node:fs";
import { DocumentStore, createDocument, serialize, validate, summarize } from "@openbone/core";

const DIR = process.argv[2];
const ids = process.argv.slice(3);
const r2 = (v) => Math.round(v * 100) / 100;

for (const id of ids) {
  const R = JSON.parse(readFileSync(`${DIR}/${id}/rig.json`, "utf8"));
  const D = R.density, W = R.width, H = R.height, toon = R.style !== "human", neutral = R.neutral;
  const s = new DocumentStore(createDocument(`visage-${id}`));
  const A = (op, args) => s.apply(op, args);
  A("setDocument", { name: `visage-${id}`, width: W, height: H, originX: 0, originY: 0, background: null, fps: 30, textureFilter: R.style === "pix" ? "nearest" : "linear" });
  // os, en repère squelette (y vers le haut, origine en haut à gauche du cadre)
  const at = (p) => ({ x: r2(p[0] - W / 2), y: r2(-(p[1] - H / 2)) });
  A("addBone", { name: "tete", parent: "root", x: W / 2, y: -H / 2, length: 0 });
  const img = (file, dens = D) => {
    const [name, [w, h]] = file;
    const nm = name.replace(/\.png$/, "");
    if (!s.doc.images.some((i) => i.name === nm)) A("addImage", { name: nm, src: `${id}/${name}`, width: w, height: h });
    return { image: nm, width: r2(w / dens), height: r2(h / dens) };
  };
  A("addSlot", { name: "tete", bone: "tete" });
  A("addRegion", { slot: "tete", name: "tete", ...img(["tete.png", [W, H]], 1) });
  const sides = R.eyes.map((_, k) => (k === 0 ? "g" : "d"));
  R.eyes.forEach((e, k) => {
    const sd = sides[k], f = e.files;
    A("addBone", { name: `oeil-${sd}`, parent: "tete", ...at(e.c), length: 0 });
    A("addBone", { name: `pupille-${sd}`, parent: `oeil-${sd}`, x: 0, y: 0, length: 0 });
    A("addSlot", { name: `blanc-${sd}`, bone: `oeil-${sd}` });
    A("addRegion", { slot: `blanc-${sd}`, name: "blanc", ...img(f.blanc) });
    A("addSlot", { name: `detourage-${sd}`, bone: `oeil-${sd}` });
    A("addSlot", { name: `pupille-${sd}`, bone: `pupille-${sd}` });
    A("addRegion", { slot: `pupille-${sd}`, name: "pupille", ...img(f.pupille) });
    // la pupille reste dans le blanc de l'œil
    A("addClipping", { slot: `detourage-${sd}`, name: "detourage", vertices: e.clip.flatMap(([x, y]) => [r2(x), r2(-y)]), end: `pupille-${sd}` });
    A("addSlot", { name: `contour-${sd}`, bone: `oeil-${sd}` });
    A("addRegion", { slot: `contour-${sd}`, name: "contour", ...img(f.contour) });
    A("addSlot", { name: `paupiere-${sd}`, bone: `oeil-${sd}` });
    for (const kind of ["leger", "mi", "fermee"]) if (f[kind]) A("addRegion", { slot: `paupiere-${sd}`, name: kind, activate: R.rest === kind, ...img(f[kind]) });
    if (!R.rest) A("updateSlot", { slot: `paupiere-${sd}`, attachment: null });
  });
  R.brows.forEach((b, k) => {
    const sd = k === 0 ? "g" : "d";
    A("addBone", { name: `sourcil-${sd}`, parent: "tete", ...at(b.c), length: 0 });
    A("addSlot", { name: `sourcil-${sd}`, bone: `sourcil-${sd}` });
    A("addRegion", { slot: `sourcil-${sd}`, name: "sourcil", ...img(b.file) });
  });
  if (R.glasses) {
    A("addSlot", { name: "lunettes", bone: "tete" });
    A("addRegion", { slot: "lunettes", name: "lunettes", ...img(["lunettes.png", [W, H]], 1) });
  }
  A("addBone", { name: "bouche", parent: "tete", ...at(R.mouth.c), length: 0 });
  A("addSlot", { name: "bouche", bone: "bouche" });
  for (const kind of ["fermee", "parole", "panique"]) if (R.mouth.files[kind]) A("addRegion", { slot: "bouche", name: kind, activate: kind === "fermee", ...img(R.mouth.files[kind]) });

  // ------------------------------------------------------------ animations
  const anim = (name, duration, tracks) => {
    A("createAnimation", { name, duration });
    for (const [target, objId, property, keys] of tracks) A("setKeys", { animation: name, target, id: objId, property, keys: keys.map(([time, value, curve = target === "slot" ? "stepped" : "easeInOut"]) => ({ time, value, curve })) });
  };
  const lids = (v) => sides.map((sd) => ["slot", `paupiere-${sd}`, "attachment", v]);
  const rest = R.rest ?? null;
  anim("yeux-repos", 0.5, lids([[0, rest]]));
  anim("clignement", 0.2, lids([[0, "mi"], [0.05, "fermee"], [0.12, "mi"], [0.18, rest]]));
  anim("yeux-grands", 0.5, lids([[0, null]]));
  anim("yeux-fermes", 0.5, lids([[0, "fermee"]]));
  anim("bouche-fermee", 0.5, [["slot", "bouche", "attachment", [[0, "fermee"]]]]);
  if (!neutral) {
    anim("parole", 0.34, [["slot", "bouche", "attachment", [[0, "parole"], [0.09, "fermee"], [0.15, "parole"], [0.27, "fermee"]]]]);
    // panique : bouche grande ouverte, sourcils relevés, visage qui tremble
    const amp = toon ? 1.2 : 0.35, by = toon ? 3 : 1.2;
    anim("panique", 0.24, [
      ["slot", "bouche", "attachment", [[0, "panique"]]],
      ["bone", "tete", "x", [[0, W / 2], [0.06, W / 2 + amp], [0.12, W / 2 - amp], [0.18, W / 2 + amp * 0.6], [0.24, W / 2]]],
      ...sides.map((sd) => ["bone", `sourcil-${sd}`, "y", [[0, at(R.brows[sd === "g" ? 0 : 1].c).y + by]]]),
    ]);
    // soulagement : yeux fermés (couche yeux), sourcils hauts, la tête se pose
    anim("soulagement", 1.6, [
      ["slot", "bouche", "attachment", [[0, "fermee"]]],
      ["bone", "tete", "y", [[0, -H / 2 + (toon ? 3 : 1)], [0.8, -H / 2 - (toon ? 1 : 0.3)], [1.6, -H / 2 + (toon ? 3 : 1)]]],
      ...sides.map((sd) => ["bone", `sourcil-${sd}`, "y", [[0, at(R.brows[sd === "g" ? 0 : 1].c).y + (toon ? 4 : 1.6)]]]),
    ]);
  }

  // ------------------------------------------------------------ machine à états
  const SM = "visage";
  A("createStateMachine", { name: SM, layerName: "yeux" });
  const look = R.look || [0, 0];
  A("addInput", { stateMachine: SM, name: "regardX", type: "number", default: look[0] });
  A("addInput", { stateMachine: SM, name: "regardY", type: "number", default: look[1] });
  A("addInput", { stateMachine: SM, name: "stress", type: "number", default: 0 });
  A("addInput", { stateMachine: SM, name: "parle", type: "bool", default: false });
  A("addInput", { stateMachine: SM, name: "soulage", type: "bool", default: false });
  A("addInput", { stateMachine: SM, name: "cligne", type: "trigger" });
  const st = (layer, name, animation, loop = true, onComplete) => A("addState", { stateMachine: SM, layer, name, animation, loop, ...(onComplete ? { onComplete } : {}) });
  const tr = (layer, from, to, conditions, duration = 0) => A("addTransition", { stateMachine: SM, layer, from, to, conditions, duration });
  st("yeux", "ouverts", "yeux-repos");
  st("yeux", "clignement", "clignement", false, "ouverts");
  tr("yeux", "ouverts", "clignement", [{ input: "cligne", op: "==", value: true }]);
  A("addLayer", { stateMachine: SM, name: "bouche" });
  st("bouche", "fermee", "bouche-fermee");
  if (!neutral) {
    st("yeux", "grands", "yeux-grands");
    st("yeux", "soulages", "yeux-fermes");
    tr("yeux", "ouverts", "grands", [{ input: "stress", op: ">=", value: 0.7 }]);
    tr("yeux", "grands", "ouverts", [{ input: "stress", op: "<", value: 0.7 }]);
    tr("yeux", "grands", "clignement", [{ input: "cligne", op: "==", value: true }]);
    for (const from of ["ouverts", "grands", "clignement"]) tr("yeux", from, "soulages", [{ input: "soulage", op: "==", value: true }]);
    tr("yeux", "soulages", "ouverts", [{ input: "soulage", op: "==", value: false }]);
    st("bouche", "parole", "parole");
    st("bouche", "panique", "panique");
    st("bouche", "soulagement", "soulagement");
    tr("bouche", "fermee", "parole", [{ input: "parle", op: "==", value: true }]);
    tr("bouche", "panique", "parole", [{ input: "parle", op: "==", value: true }]);
    tr("bouche", "parole", "fermee", [{ input: "parle", op: "==", value: false }]);
    tr("bouche", "fermee", "panique", [{ input: "stress", op: ">=", value: 0.75 }], 0.08);
    tr("bouche", "panique", "fermee", [{ input: "stress", op: "<", value: 0.75 }], 0.12);
    for (const from of ["fermee", "parole", "panique"]) tr("bouche", from, "soulagement", [{ input: "soulage", op: "==", value: true }], 0.2);
    tr("bouche", "soulagement", "fermee", [{ input: "soulage", op: "==", value: false }], 0.2);
  }
  // liaisons : regard (pupilles), stress (sourcils inquiets, pupilles plus petites)
  R.eyes.forEach((e, k) => {
    const sd = sides[k];
    A("addBinding", { stateMachine: SM, input: "regardX", target: "bone", object: `pupille-${sd}`, property: "x", inMin: -1, inMax: 1, outMin: -e.gx, outMax: e.gx });
    A("addBinding", { stateMachine: SM, input: "regardY", target: "bone", object: `pupille-${sd}`, property: "y", inMin: -1, inMax: 1, outMin: e.gy, outMax: -e.gy });
    if (!neutral) for (const p of ["scaleX", "scaleY"]) A("addBinding", { stateMachine: SM, input: "stress", target: "bone", object: `pupille-${sd}`, property: p, inMin: 0, inMax: 1, outMin: 1, outMax: 0.8 });
  });
  if (!neutral) R.brows.forEach((b, k) => {
    const sd = k === 0 ? "g" : "d", deg = toon ? 16 : 14;
    A("addBinding", { stateMachine: SM, input: "stress", target: "bone", object: `sourcil-${sd}`, property: "rotation", inMin: 0, inMax: 1, outMin: 0, outMax: sd === "g" ? deg : -deg });
  });
  const issues = validate(s.doc);
  if (issues.length) console.log(id, "ISSUES", JSON.stringify(issues).slice(0, 600));
  writeFileSync(`${DIR}/${id}.obone`, serialize(s.doc, true));
  console.log(id, "ok", summarize(s.doc).split("\n").slice(0, 3).join(" | "));
}
