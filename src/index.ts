import { config } from "./config.js";
import { logger } from "./lib/logger.js";
import { createServer } from "./server.js";

const server = createServer();

server.on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    logger.error(`Port ${config.port} is already in use`);
  } else {
    logger.error("Server failed to start", err);
  }
  process.exit(1);
});

server.listen(config.port, () => {
  logger.info(`${config.appName} listening on :${config.port} (${config.env})`);
});

// Day 2: graceful shutdown on SIGTERM/SIGINT goes here
