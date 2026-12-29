import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One SVG: an innocent cat, and a cushion that tells on it.
const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inDir).find((entry) => entry.endsWith(".in")) || "entry.in";
const wall = '<rect width="1024" height="768" fill="#f6ecd8"/>';
const floor = '<rect y="600" width="1024" height="168" fill="#c9a876"/>';
const sofaBack = '<rect x="170" y="290" width="570" height="270" rx="42" fill="#7a9e7e"/>';
const sofaArms =
  '<rect x="140" y="375" width="92" height="225" rx="36" fill="#688a6c"/>' +
  '<rect x="678" y="375" width="92" height="225" rx="36" fill="#688a6c"/>';
const cushion =
  '<rect x="255" y="325" width="185" height="155" rx="26" fill="#8fb596" transform="rotate(-9 348 402)"/>' +
  '<ellipse cx="348" cy="418" rx="72" ry="39" fill="#6d8f72"/>';
const clawMarks =
  '<path d="M298 378 l62 72 M328 368 l62 72 M358 363 l57 67" stroke="#eef4ee" stroke-width="7" stroke-linecap="round"/>';
const looseFur =
  '<circle cx="522" cy="398" r="12" fill="#ffffff"/><circle cx="562" cy="442" r="9" fill="#ffffff"/>' +
  '<circle cx="482" cy="452" r="8" fill="#ffffff"/>';
const catBody =
  '<ellipse cx="862" cy="562" rx="86" ry="96" fill="#fbfbfb"/><circle cx="862" cy="430" r="69" fill="#fbfbfb"/>';
const catEars = '<path d="M811 384 l-19-56 49 31zM913 384 l19-56-49 31z" fill="#fbfbfb"/>';
const catFace =
  '<circle cx="836" cy="424" r="10" fill="#222222"/><circle cx="888" cy="424" r="10" fill="#222222"/>' +
  '<path d="M852 450 q10 8 20 0" stroke="#222222" fill="none" stroke-width="4"/>';
const whiskers =
  '<path d="M792 444 h-46 M797 464 l-43 12 M932 444 h46 M927 464 l43 12" stroke="#999999" stroke-width="3"/>';
const tail =
  '<path d="M938 602 q92-21 71-112" stroke="#fbfbfb" stroke-width="26" fill="none" stroke-linecap="round"/>';
const svg =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="768" viewBox="0 0 1024 768">' +
  wall + floor + sofaBack + sofaArms + cushion + clawMarks + looseFur +
  catBody + catEars + catFace + whiskers + tail + "</svg>";
const outputName = inputName.replace(/\.in$/, ".out");
writeFileSync(join(outDir, outputName), svg);
// Innocent face, guilty cushion: that contrast is the joke.
