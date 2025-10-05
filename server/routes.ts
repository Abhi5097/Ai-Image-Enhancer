import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { enhanceImageRoute, apiStatusRoute } from "./deepseek-api";

export async function registerRoutes(app: Express): Promise<Server> {
  // DeepSeek AI Image Enhancement API routes
  app.post('/api/enhance-image', enhanceImageRoute);
  app.get('/api/status', apiStatusRoute);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);

  return httpServer;
}
