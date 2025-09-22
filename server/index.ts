import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleContact } from "./routes/contact";
import { getUploadUrl, deleteImage, listImages, healthCheck } from "./routes/backblaze";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.post("/api/contact", handleContact);

  // Backblaze B2 routes
  app.get("/api/b2/upload-url", getUploadUrl);
  app.delete("/api/b2/delete", deleteImage);
  app.get("/api/b2/images", listImages);
  app.get("/api/b2/health", healthCheck);

  return app;
}
