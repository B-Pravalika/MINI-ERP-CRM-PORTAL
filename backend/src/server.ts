import app from "./app";
import { env } from "./config/env";
import pool from "./config/db";

const server = app.listen(env.PORT, () => {
  console.log(`==================================================`);
  console.log(` Mini ERP + CRM Backend API Running `);
  console.log(` Environment : ${env.NODE_ENV}`);
  console.log(` Server URL  : http://localhost:${env.PORT}`);
  console.log(` Health Check: http://localhost:${env.PORT}/api/v1/health`);
  console.log(`==================================================`);
});

// Graceful Shutdown Logic
const shutdown = async (signal: string) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  
  server.close(async () => {
    console.log("HTTP server closed.");
    try {
      await pool.end();
      console.log("PostgreSQL pool disconnected cleanly.");
      process.exit(0);
    } catch (err) {
      console.error("Error closing PostgreSQL pool", err);
      process.exit(1);
    }
  });

  // Force close after 10s if connections linger
  setTimeout(() => {
    console.error("Forcing server shutdown after timeout.");
    process.exit(1);
  }, 10000);
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception thrown:", error);
  process.exit(1);
});