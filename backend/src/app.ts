import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import apiV1Routes from "./routes";
import { notFoundHandler } from "./middleware/notFound.middleware";
import { errorHandler } from "./middleware/error.middleware";

const app: Application = express();

// 1. Security & Core Middlewares
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// 2. Root Welcome Route
app.get("/", (_req, res) => {
  res.json({
    name: "Mini ERP + CRM API Service",
    version: "1.0.0",
    status: "Active",
    documentation: "/api/v1/health",
  });
});

// 3. API Version 1 Routes Aggregator
app.use("/api/v1", apiV1Routes);

// 4. 404 Not Found Middleware
app.use(notFoundHandler);

// 5. Global Error Handling Middleware
app.use(errorHandler);

export default app;