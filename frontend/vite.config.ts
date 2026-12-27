import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    server: {
      allowedHosts: true,
    },
    plugins: [
      {
        name: "api-proxy-override",
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (!req.url?.startsWith("/api") && !req.url?.startsWith("/uploads")) return next();
            try {
              const chunks: Buffer[] = [];
              for await (const chunk of req) chunks.push(chunk as Buffer);
              const body = chunks.length > 0 ? Buffer.concat(chunks) : undefined;

              const targetRes = await fetch(`https://leyar-market-api.onrender.com${req.url}`, {
                method: req.method || "GET",
                headers: {
                  ...(req.headers["content-type"]
                    ? { "content-type": req.headers["content-type"] }
                    : {}),
                },
                ...(body && req.method !== "GET" && req.method !== "HEAD" ? { body } : {}),
              });

              res.statusCode = targetRes.status;
              targetRes.headers.forEach((value, key) => {
                if (key.toLowerCase() !== "content-encoding") {
                  res.setHeader(key, value);
                }
              });
              const buf = Buffer.from(await targetRes.arrayBuffer());
              res.end(buf);
            } catch {
              res.statusCode = 502;
              res.setHeader("content-type", "application/json");
              res.end(JSON.stringify({ success: false, message: "Backend Server ပိတ်နေပါသည်" }));
            }
          });
        },
      },
    ],
  },
  tanstackStart: {
    server: { entry: "server" },
  },
});
