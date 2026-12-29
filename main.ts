import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inputDir).find((e) => e.endsWith(".in")) || "entry.in";
// One SVG image: innocent cat beside a sofa whose cushion tells the truth.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="768" viewBox="0 0 1024 768">
<rect width="1024" height="768" fill="#f3e9d2"/><rect y="600" width="1024" height="168" fill="#c9a876"/>
<rect x="180" y="300" width="560" height="260" rx="40" fill="#7a9e7e"/>
<rect x="150" y="380" width="90" height="220" rx="35" fill="#688a6c"/><rect x="680" y="380" width="90" height="220" rx="35" fill="#688a6c"/>
<rect x="260" y="330" width="180" height="150" rx="25" fill="#8fb596" transform="rotate(-8 350 405)"/>
<ellipse cx="350" cy="420" rx="70" ry="38" fill="#6d8f72"/>
<path d="M300 380 l60 70 M330 370 l60 70 M360 365 l55 65" stroke="#e8f0e8" stroke-width="7" stroke-linecap="round"/>
<circle cx="520" cy="400" r="12" fill="#f5f5f5"/><circle cx="560" cy="440" r="9" fill="#f5f5f5"/><circle cx="480" cy="450" r="8" fill="#f5f5f5"/>
<g><ellipse cx="860" cy="560" rx="85" ry="95" fill="#f7f7f7"/><circle cx="860" cy="430" r="68" fill="#f7f7f7"/>
<path d="M810 385 l-18-55 48 30zM910 385 l18-55-48 30z" fill="#f7f7f7"/>
<circle cx="835" cy="425" r="10" fill="#222"/><circle cx="885" cy="425" r="10" fill="#222"/>
<path d="M850 450 q10 8 20 0" stroke="#222" fill="none" stroke-width="4"/>
<path d="M790 445 h-45 M795 465 l-42 12 M930 445 h45 M925 465 l42 12" stroke="#999" stroke-width="3"/>
<path d="M935 600 q90-20 70-110" stroke="#f7f7f7" stroke-width="26" fill="none" stroke-linecap="round"/></g>
</svg>`;
writeFileSync(join(outputDir, name.replace(/\.in$/, ".out")), svg);

// Revised: verified locally against a sample input.
