import { test } from "node:test";
import assert from "node:assert";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const dir = new URL("../.github/workflows/", import.meta.url);
const all = readdirSync(dir).map((f) => [f, readFileSync(new URL(f, dir), "utf8")]);

test("las acciones de terceros van fijadas a su commit: el nombre de una versión se puede cambiar por detrás", () => {
  let n = 0;
  for (const [f, s] of all) for (const [, name, ref] of s.matchAll(/uses:\s*([\w./-]+)@(\S+)/g)) if (!name.startsWith("DavidVerduin/")) { n++; assert.match(ref, /^[0-9a-f]{40}$/, `${f}: ${name}@${ref}`); }
  assert.ok(n > 5);
});
test("cada flujo declara sus permisos", () => { for (const [f, s] of all) assert.match(s, /^permissions: /m, f); });

/** Ejecuta la salvaguarda de verdad, con un `gh` de mentira. */
function guard(author, body) {
  const s = all.find(([f]) => f === "issue-guard.yml")[1], script = s.split("        run: |\n")[1].replace(/^ {10}/gm, "");
  const tmp = mkdtempSync(join(tmpdir(), "guard-")), out = join(tmp, "out");
  writeFileSync(join(tmp, "gh"), `#!/bin/sh\ncase "$*" in *author*) echo "$AUTHOR";; *"issue view"*) printf '%s' "$BODY";; *) echo comentario >> "${tmp}/comentarios";; esac\n`); chmodSync(join(tmp, "gh"), 0o755);
  writeFileSync(out, "");
  const r = spawnSync("bash", ["-e", "-c", script], { encoding: "utf8", env: { PATH: `${tmp}:${process.env.PATH}`, AUTHOR: author, BODY: body, NUM: "1", GITHUB_REPOSITORY: "yo/repo", GITHUB_REPOSITORY_OWNER: "yo", GITHUB_OUTPUT: out } });
  assert.equal(r.status, 0, r.stderr); return readFileSync(out, "utf8").trim();
}
const good = "## Alcance\nx\n## Fuera de alcance\ny\n- [ ] algo\n";
test("la tarea automática solo atiende issues del propietario", () => {
  assert.equal(guard("yo", good), "ok=true"); assert.equal(guard("otra-persona", good), "ok=false"); assert.equal(guard("yo", "hola"), "ok=false");
});
