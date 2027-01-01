import { createServer as createHttpServer } from "node:http";
import type { IncomingMessage, ServerResponse, Server } from "node:http";
import { config } from "./config.js";
import { logger } from "./lib/logger.js";

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

function handleRequest(req: IncomingMessage, res: ServerResponse): void {
  const url = new URL(req.url ?? "/", "http://localhost");
  const method = req.method ?? "GET";

  if (url.pathname === "/health") {
    if (method !== "GET") {
      res.setHeader("Allow", "GET");
      return sendJson(res, 405, { error: "Method not allowed" });
    }
    return sendJson(res, 200, {
      status: "ok",
      app: config.appName,
      env: config.env,
      uptime: Number(process.uptime().toFixed(1)),
    });
  }

  return sendJson(res, 404, { error: "Not found" });
}

export function createServer(): Server {
  return createHttpServer((req, res) => {
    const start = performance.now();

    res.on("finish", () => {
      const ms = (performance.now() - start).toFixed(1);
      logger.info(`${req.method} ${req.url} ${res.statusCode} ${ms}ms`);
    });

    try {
      handleRequest(req, res);
    } catch (err) {
      logger.error("Unhandled error in request handler", err);
      if (!res.headersSent)
        sendJson(res, 500, { error: "Internal server error" });
      else res.destroy();
    }
  });
}
