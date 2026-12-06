// Try-On Commerce prototype — minimal Node server (no extra deps).
// Serves the product page and proxies try-on requests to Clothsy.
// API key comes from CLOTHSY_API_KEY env only; never in code or repo.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { Clothsy } from "clothsy-ai";

const dir = dirname(fileURLToPath(import.meta.url));
const clothsy = new Clothsy();
const PORT = Number(process.env.PORT || 18731);

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (req.method === "GET" && url.pathname === "/") {
      const html = await readFile(join(dir, "index.html"), "utf8");
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/credits") {
      const credits = await clothsy.account.credits();
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ credits }));
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/tryon") {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
      const personUrl = String(body.personUrl || "").trim();
      const garmentUrl = String(body.garmentUrl || "").trim();
      if (!personUrl || !garmentUrl) {
        res.writeHead(400, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "personUrl and garmentUrl required" }));
        return;
      }
      const t0 = Date.now();
      const started = await clothsy.tryons.create({
        person: { url: personUrl },
        garment: { url: garmentUrl },
        title: body.title || "Try-On Commerce",
        consent: true,
      });
      let cur = started;
      const deadline = Date.now() + 180000;
      while (cur.status === "pending" && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 5000));
        cur = await clothsy.tryons.retrieve(started.id);
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({
        id: started.id,
        status: cur.status,
        resultUrl: cur.resultUrl ?? null,
        ms: Date.now() - t0,
      }));
      return;
    }
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "not found" }));
  } catch (e) {
    res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: String(e?.message || e) }));
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Try-On Commerce prototype on http://127.0.0.1:${PORT}/`);
});
