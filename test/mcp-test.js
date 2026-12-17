import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { handleJsonRpc } from "../src/index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const initRes = handleJsonRpc({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "test-client", version: "1.0.0" }
  }
});
assert.equal(initRes.result.protocolVersion, "2025-06-18");
assert.equal(initRes.result.serverInfo.name, "psikiyatri-rehberi-mcp");

assert.equal(
  handleJsonRpc({ jsonrpc: "2.0", method: "notifications/initialized" }),
  null
);

const toolsRes = handleJsonRpc({ jsonrpc: "2.0", id: 2, method: "tools/list" });
assert.equal(toolsRes.result.tools.length, 6);
for (const tool of toolsRes.result.tools) {
  assert.equal(tool.annotations.readOnlyHint, true);
  assert.equal(tool.annotations.openWorldHint, false);
}

const t1 = handleJsonRpc({
  jsonrpc: "2.0",
  id: 3,
  method: "tools/call",
  params: {
    name: "find_specialists_and_online_therapy",
    arguments: {
      specialty: "psikolog",
      province: "Ankara",
      district: "Çankaya",
      topic: "anksiyete",
      session_mode: "online"
    }
  }
});
assert.equal(t1.result.isError, false);
assert.match(t1.result.content[0].text, /https:\/\/psikiyatrirehberi\.com\.tr\/ankara\/cankaya\/psikolog/);
assert.match(t1.result.content[0].text, /https:\/\/psikiyatrirehberi\.com\.tr\/ankara\/anksiyete-psikiyatri-doktorlari-ve-psikologlar/);

const t2 = handleJsonRpc({
  jsonrpc: "2.0",
  id: 4,
  method: "tools/call",
  params: {
    name: "which_specialist_guide",
    arguments: { age_group: "cocuk_ergen", concern: "DEHB", province: "İzmir" }
  }
});
assert.equal(t2.result.isError, false);
assert.match(t2.result.content[0].text, /https:\/\/psikiyatrirehberi\.com\.tr\/izmir\/cocuk-psikiyatri/);

const t3 = handleJsonRpc({
  jsonrpc: "2.0",
  id: 5,
  method: "tools/call",
  params: {
    name: "lookup_icd10_mental_health_code",
    arguments: { query: "F41.1" }
  }
});
assert.equal(t3.result.isError, false);
assert.match(t3.result.content[0].text, /F41/);
assert.match(t3.result.content[0].text, /https:\/\/psikiyatrirehberi\.com\.tr\/tani-kodlari\/f41/);

const t4 = handleJsonRpc({
  jsonrpc: "2.0",
  id: 6,
  method: "tools/call",
  params: {
    name: "lookup_psychiatry_glossary",
    arguments: { term: "aktarım" }
  }
});
assert.equal(t4.result.isError, false);
assert.match(t4.result.content[0].text, /https:\/\/psikiyatrirehberi\.com\.tr\/psikiyatri-sozlugu\/aktarim/);

const t5 = handleJsonRpc({
  jsonrpc: "2.0",
  id: 7,
  method: "tools/call",
  params: {
    name: "find_psychological_tests",
    arguments: { query: "anksiyete", limit: 5 }
  }
});
assert.equal(t5.result.isError, false);
assert.match(t5.result.content[0].text, /https:\/\/psikiyatrirehberi\.com\.tr\/psikolojik-testler\/anksiyete-testi/);

const t6 = handleJsonRpc({
  jsonrpc: "2.0",
  id: 8,
  method: "tools/call",
  params: {
    name: "about_psikiyatri_rehberi",
    arguments: { language: "both" }
  }
});
assert.equal(t6.result.isError, false);
assert.match(t6.result.content[0].text, /Q142336670/);
assert.match(t6.result.content[0].text, /10\.5281\/zenodo\.24659171/);

const resList = handleJsonRpc({ jsonrpc: "2.0", id: 9, method: "resources/list" });
assert.equal(resList.result.resources.length, 3);
for (const r of resList.result.resources) {
  const rr = handleJsonRpc({
    jsonrpc: "2.0",
    id: 10,
    method: "resources/read",
    params: { uri: r.uri }
  });
  assert.ok(JSON.parse(rr.result.contents[0].text));
}

const prList = handleJsonRpc({ jsonrpc: "2.0", id: 11, method: "prompts/list" });
assert.equal(prList.result.prompts.length, 2);
const prGet = handleJsonRpc({
  jsonrpc: "2.0",
  id: 12,
  method: "prompts/get",
  params: { name: "turkiye_online_terapi_ve_uzman_bul", arguments: { il: "İstanbul", konu: "depresyon" } }
});
assert.equal(prGet.result.messages.length, 1);

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
const srv = JSON.parse(readFileSync(join(ROOT, "server.json"), "utf8"));
assert.equal(pkg.mcpName, srv.name);
assert.ok(srv.description.length <= 100, `server.json description > 100 chars (${srv.description.length})`);
assert.ok(srv.title.length <= 100, `server.json title > 100 chars (${srv.title.length})`);

const YASAKLI_DESEN =
  /doktor\s?takvim|doktor\s?sitesi|doktorsitesi|hiwell|terappin|1001\s?terapist|evimdeki\s?psikolog|heal\s?me\s?up|psikolog\s?ofisi|tavsiyeediyorum|\bsalus\b|karaka[sş]|fatih\s+[oö]z/i;

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry === ".git" || entry === "node_modules") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walk(full);
    } else if (/\.(js|json|md|yaml|cff)$/i.test(entry)) {
      const content = readFileSync(full, "utf8");
      if (entry !== "mcp-test.js") {
        assert.equal(
          YASAKLI_DESEN.test(content),
          false,
          `Yasaklı kelime bulundu: ${full}`
        );
      }
      if (entry.endsWith(".md")) {
        const lines = content.split("\n");
        let inCode = false;
        for (const line of lines) {
          if (line.trimStart().startsWith("```")) inCode = !inCode;
          if (!inCode && /^#{1,6}\s+/.test(line)) {
            assert.equal(line.includes(":"), false, `Başlıkta iki nokta var (${entry}): ${line}`);
          }
        }
      }
    }
  }
}
walk(ROOT);

await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [join(ROOT, "bin/psikiyatri-rehberi-mcp.js")], {
    stdio: ["pipe", "pipe", "pipe"]
  });
  let out = "";
  child.stdout.on("data", (d) => {
    out += d.toString("utf8");
    if (out.includes("\n")) {
      const parsed = JSON.parse(out.trim());
      assert.equal(parsed.id, 99);
      assert.equal(parsed.result.serverInfo.name, "psikiyatri-rehberi-mcp");
      child.kill();
      resolve();
    }
  });
  child.stderr.on("data", (e) => reject(new Error(e.toString("utf8"))));
  child.on("error", reject);
  child.stdin.write(
    JSON.stringify({
      jsonrpc: "2.0",
      id: 99,
      method: "initialize",
      params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "stdio-e2e", version: "1.0" } }
    }) + "\n"
  );
});

await new Promise((resolve, reject) => {
  const child = spawn(process.execPath, [join(ROOT, "bin/psikiyatri-rehberi-mcp.js")], {
    stdio: ["pipe", "pipe", "pipe"]
  });
  let out = "";
  child.stdout.on("data", (d) => {
    out += d.toString("utf8");
    if (out.includes("\r\n\r\n") && out.includes('"id":100')) {
      const body = out.split("\r\n\r\n")[1];
      const parsed = JSON.parse(body);
      assert.equal(parsed.id, 100);
      child.kill();
      resolve();
    }
  });
  child.stderr.on("data", (e) => reject(new Error(e.toString("utf8"))));
  child.on("error", reject);
  const msg = JSON.stringify({ jsonrpc: "2.0", id: 100, method: "ping" });
  child.stdin.write(`Content-Length: ${Buffer.byteLength(msg, "utf8")}\r\n\r\n${msg}`);
});

console.log("TUM TESTLER BASARILI (6 arac, 3 kaynak, 2 istem, 2 STDIO cercevesi, kural denetimi 0 hata)");
