// server/src/app.ts
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import fs from 'fs';

// Route Imports
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import profileRoutes from "./routes/profileRoutes";
import projectRoutes from "./routes/projectRoutes";
import patentRoutes from "./routes/patentRoutes";
import publicationRoutes from "./routes/publicationRoutes";

const app = express();

// =========================================================
// 1. GLOBAL CONFIGURATION
// =========================================================

// Enable CORS for ALL origins (Required for accessing via IP 10.1.113.48)
app.use(cors());

// Relax Security Headers (Helmet)
// We disable CSP so it doesn't block React scripts or images when served internally
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// Parse JSON bodies
app.use(express.json());

// =========================================================
// 2. SERVE UPLOADS (Images/PDFs)
// =========================================================
const uploadsPath = path.join(process.cwd(), 'uploads');

// Create folder if it doesn't exist
if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
}

console.log("📂 Serving uploads from:", uploadsPath);
app.use('/uploads', express.static(uploadsPath));

// =========================================================
// 3. API ROUTES
// =========================================================
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/patents", patentRoutes);
app.use("/api/publications", publicationRoutes);

// API Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({ message: "Backend is running!" });
});

// =========================================================
// 4. SERVE FRONTEND (PRODUCTION HOSTING)
// =========================================================

// Define path to the React Build folder
// This assumes your folder structure is:
// root/
// ├── server/
// │   └── src/app.ts
// └── client/
//     └── dist/  <-- Created by 'npm run build'
const clientBuildPath = path.join(__dirname, '../../client/dist');

// Check if the build exists before trying to serve it
if (fs.existsSync(clientBuildPath)) {
  console.log("🚀 Serving React Frontend from:", clientBuildPath);
  
  // 1. Serve Static Assets (JS, CSS, Images, Logos)
  app.use(express.static(clientBuildPath));

  // 2. Handle React Routing (SPA Support)
  // FIX: We use a generic middleware function here instead of app.get('*').
  // This bypasses the 'PathError' completely because it doesn't use the route parser.
  app.use((req, res, next) => {
    // Only intercept GET requests that are NOT API calls
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      res.sendFile(path.join(clientBuildPath, 'index.html'));
    } else {
      // If it's an API call or POST/PUT, let it fall through (likely to a 404)
      next();
    }
  });

} else {
  console.log("⚠️  React Build folder not found at:", clientBuildPath);
  console.log("👉  Run 'npm run build' in the client folder to generate the frontend.");
}

export default app;