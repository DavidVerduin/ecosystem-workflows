import { test } from "node:test";
import assert from "node:assert";
import { check } from "../scripts/scope-check.mjs";
const body = "Closes #1\n\n## Ficheros tocados\n- `src/a.js`\n- `docs/*.md`\n- test/ (nuevo test)\n- `package.json`: añade script\n\n## Capturas\n";
test("dentro del alcance", () => assert.deepEqual(check(body, ["src/a.js", "docs/x.md", "test/t.js", "package.json"]), []));
test("fuera del alcance", () => assert.deepEqual(check(body, ["src/b.js", "src/a.js"]), ["src/b.js"]));
test("sin sección: todo es extra", () => assert.deepEqual(check("hola", ["a.js"]), ["a.js"]));
test("sección al final del cuerpo", () => assert.deepEqual(check("## Ficheros tocados\n- `a.js`", ["a.js"]), []));
