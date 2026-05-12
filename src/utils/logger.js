import pino from "pino";
import path from "path";
import { fileURLToPath } from "url";

// Get root directory path for absolute log file location
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_FILE = path.join(__dirname, "..", "..", "logs", "server.log");

const logger = pino({
  level: "info",
  transport: {
    targets: [
      {
        target: "pino-pretty",
        options: { 
          colorize: true,
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss.l",
        },
        level: "info",
      },
      {
        target: "pino-pretty",
        options: {
          destination: LOG_FILE,
          colorize: false,
          mkdir: true,
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss.l",
        },
        level: "info",
      },
    ],
  },
});

export default logger;
