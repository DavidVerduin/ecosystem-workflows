#!/usr/bin/env node
// Cambios mínimos (3.5): cada fichero del diff debe aparecer en la sección "## Ficheros tocados" del cuerpo del PR
// (plan + justificación de los no previstos). Admite rutas exactas, prefijos de carpeta ("src/") y globs simples ("docs/*.md").
// Uso: node scope-check.mjs <fichero-cuerpo-PR> <fichero-con-lista-de-cambiados>
import { readFileSync } from "node:fs";

export function parseSection(body) {
  const m = body.match(/^##\s+Ficheros tocados[^\n]*\n([\s\S]*?)(?=^##\s|\s*$(?![\s\S]))/m);
  return m ? m[1] : "";
}
export function listed(section) {
  const out = new Set();
  for (const line of section.split("\n")) {
    for (const m of line.matchAll(/`([^`]+)`/g)) out.add(m[1].trim());
    const b = line.match(/^\s*[-*]\s+([^\s`]+)/);
    if (b) out.add(b[1].replace(/[:,]$/, ""));
  }
  return [...out].filter((p) => /[\/.*]/.test(p));
}
function matches(file, pattern) {
  if (pattern === file) return true;
  if (pattern.endsWith("/")) return file.startsWith(pattern);
  if (pattern.includes("*")) {
    const re = new RegExp("^" + pattern.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*\*/g, "§").replace(/\*/g, "[^/]*").replace(/§/g, ".*") + "$");
    return re.test(file);
  }
  return false;
}
export function check(body, files) {
  const patterns = listed(parseSection(body));
  return files.filter((f) => !patterns.some((p) => matches(f, p)));
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const body = readFileSync(process.argv[2], "utf8");
  const files = readFileSync(process.argv[3], "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
  const extra = check(body, files);
  if (extra.length) {
    console.error("Ficheros del diff que no aparecen en '## Ficheros tocados' del PR (añádelos con su justificación):\n" + extra.map((f) => "  - " + f).join("\n"));
    process.exit(1);
  }
  console.log(`OK: ${files.length} ficheros dentro del alcance declarado.`);
}
