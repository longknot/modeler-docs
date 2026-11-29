import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, relative, resolve } from "node:path";

const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".mdg": "text/plain; charset=utf-8",
  ".otf": "font/otf",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".ico": "image/x-icon",
};
export async function staticServer({ root = "out", port = 0 } = {}) {
  const directory = resolve(root);
  await stat(join(directory, "index.html"));
  const server = createServer(async (req, res) => {
    try {
      if (!["GET", "HEAD"].includes(req.method)) {
        res.writeHead(405);
        res.end();
        return;
      }
      const path = decodeURIComponent(
        new URL(req.url ?? "/", "http://localhost").pathname,
      );
      let file = resolve(directory, `.${path}`);
      if (relative(directory, file).startsWith("..")) {
        res.writeHead(403);
        res.end();
        return;
      }
      let info;
      try {
        info = await stat(file);
      } catch {
        info = null;
      }
      if (info?.isDirectory()) file = join(file, "index.html");
      let data;
      try {
        data = await readFile(file);
      } catch {
        res.statusCode = 404;
        data = await readFile(join(directory, "404.html"));
        file = "404.html";
      }
      res.setHeader(
        "Content-Type",
        mime[extname(file)] ??
          (path.startsWith("/api/search")
            ? "application/json"
            : "application/octet-stream"),
      );
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.end(req.method === "HEAD" ? undefined : data);
    } catch {
      res.writeHead(400);
      res.end("Bad request");
    }
  });
  await new Promise((yes, no) => {
    server.once("error", no);
    server.listen(port, "127.0.0.1", yes);
  });
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () =>
      new Promise((yes, no) =>
        server.close((error) => (error ? no(error) : yes())),
      ),
  };
}
