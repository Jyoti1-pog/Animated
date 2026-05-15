/* Tiny zero-dependency static server — for local preview & device QA.
   Run:  node serve.js     then open the printed URL (also works on your phone
   if it's on the same Wi-Fi — use http://<your-computer-ip>:5173).          */
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = __dirname, PORT = 5173;
const TYPES = { ".html":"text/html", ".css":"text/css", ".js":"text/javascript",
  ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png",
  ".jpg":"image/jpeg", ".jpeg":"image/jpeg", ".webp":"image/webp",
  ".mp3":"audio/mpeg", ".woff2":"font/woff2" };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p === "/") p = "/index.html";
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (e, data) => {
    if (e) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
}).listen(PORT, () => {
  console.log("\n  🌅  Project Sunshine running:");
  console.log("      http://localhost:" + PORT + "\n");
  console.log("  Phone QA: open http://<this-computer's-LAN-IP>:" + PORT + " on her phone model.\n");
});
