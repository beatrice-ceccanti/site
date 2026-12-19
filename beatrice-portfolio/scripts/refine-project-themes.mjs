import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const homePath = path.join(projectRoot, "app", "home.ts");
let source = fs.readFileSync(homePath, "utf8");

const replacements = [
  [
    ".project-themes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.project-theme{border:1px solid #667394;padding:14px;min-height:92px;display:flex;flex-direction:column;justify-content:space-between;gap:12px}.project-theme span{font-size:10px;letter-spacing:1px;opacity:.72}.project-theme strong{font-size:13px;line-height:1.3;font-weight:500}.project-theme:last-child{background:var(--green);color:var(--ink);border-color:var(--green)}",
    ".project-themes{border-top:1px solid #ffffff55}.project-theme{display:grid;grid-template-columns:38px minmax(0,1fr);align-items:center;gap:12px;padding:13px 0;border-bottom:1px solid #ffffff55}.project-theme span{font-size:10px;letter-spacing:1px;opacity:.72}.project-theme strong{min-width:0;font-size:14px;line-height:1.35;font-weight:500;overflow-wrap:anywhere}",
    1,
  ],
  [
    ".project-theme{border-color:#ffffff70}.project-theme:last-child{background:white;color:var(--cobalt);border-color:white}",
    "",
    1,
  ],
  [
    ".project-themes{grid-template-columns:1fr}.project-theme{min-height:76px}.project-name{font-size:46px}",
    ".project-theme{grid-template-columns:34px minmax(0,1fr)}.project-name{font-size:46px}",
    1,
  ],
  ["Captured<br>CO₂", "Captured CO₂", 2],
  ["Green<br>hydrogen", "Green hydrogen", 2],
  ["Novel<br>electrification", "Novel electrification", 2],
  ["CO₂<br>catturata", "CO₂ catturata", 1],
  ["Idrogeno<br>verde", "Idrogeno verde", 1],
  ["Nuovi sistemi di<br>elettrificazione", "Nuovi sistemi di elettrificazione", 1],
  ["Abgeschiedenes<br>CO₂", "Abgeschiedenes CO₂", 1],
  ["Grüner<br>Wasserstoff", "Grüner Wasserstoff", 1],
  ["Neuartige<br>Elektrifizierung", "Neuartige Elektrifizierung", 1],
];

for (const [before, after, expectedMatches] of replacements) {
  const matches = source.split(before).length - 1;
  if (matches !== expectedMatches) {
    throw new Error(`Expected ${expectedMatches} matches, found ${matches}: ${before}`);
  }
  source = source.replaceAll(before, after);
}

fs.writeFileSync(homePath, source, "utf8");
