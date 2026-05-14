// Environment Configuration
import dotenv from "dotenv";

dotenv.config({ override: true });

export const config = {
  vtiger: {
    url: process.env.VTIGER_URL,
    username: process.env.VTIGER_USERNAME,
    accessKey: process.env.VTIGER_ACCESS_KEY,
  },
  server: {
    port: process.env.PORT || 5010,
  },
  cors: {
    origin: process.env.CORS_ORIGINS
      ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim())
      : [],
  },
};