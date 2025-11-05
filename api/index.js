// Vercel Serverless Function Entry Point
import { createApp } from "../dist/app.js";

// Create and export the Express app for Vercel
let app;

export default async function handler(req, res) {
  // Initialize app on first request (lazy loading)
  if (!app) {
    app = await createApp();
  }
  
  // Pass request to Express app
  return app(req, res);
}
