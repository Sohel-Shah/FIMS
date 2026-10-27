// server/src/app.ts
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import fs from 'fs';

// Route Imports
import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import profileRoutes from "./routes/profileRoutes";
import projectRoutes from "./routes/projectRoutes";
import patentRoutes from "./routes/patentRoutes";
import publicationRoutes from "./routes/publicationRoutes";
import studentRoutes from "./routes/studentRoutes";
import academicRoutes from "./routes/academicRoutes";
import extracurricularRoutes from "./routes/extracurricularRoutes";
import facultyRolesRoutes from "./routes/facultyRolesRoutes";
import copoRoutes from "./routes/copoRoutes";
import teachingRoutes from "./routes/teachingRoutes";
import examRoutes from "./routes/examRoutes";
import admissionRoutes from "./routes/admissionRoutes";
import feeRoutes from "./routes/feeRoutes";
import libraryRoutes from "./routes/libraryRoutes";
import researchRoutes from "./routes/researchRoutes";
import accreditationRoutes from "./routes/accreditationRoutes";
import fpmsRoutes from "./routes/fpmsRoutes";
import infrastructureRoutes from "./routes/infrastructureRoutes";
import instituteRoutes from "./routes/instituteRoutes";
import curriculumRoutes from "./routes/curriculumRoutes";
import grievanceRoutes from "./routes/grievanceRoutes";
import academicPlannerRoutes from "./routes/academicPlannerRoutes";
import studioApiRoutes from "./routes/studioApiRoutes";
import authorityRoutes from "./routes/authorityRoutes";
import programRoutes from "./routes/programRoutes";
import academicYearRoutes from "./routes/academicYearRoutes";
import laboratoryRoutes from "./routes/laboratoryRoutes";

const app = express();

// =========================================================
// 1. GLOBAL CONFIGURATION
// =========================================================

// Enable CORS for all origins (Required for accessing via LAN / local IP)
app.use(cors());

// Relax Security Headers (Helmet)
// We disable CSP so it doesn't block React scripts or images when served internally
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// Parse JSON bodies
app.use(express.json());

// General request throttle across the whole API - generous enough for
// normal interactive use, but caps automated/scripted abuse. Login/register
// have their own tighter limiter (see authRoutes.ts).
app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
}));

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
app.use("/api/students", studentRoutes);
app.use("/api/academics", academicRoutes);
app.use("/api/extracurricular", extracurricularRoutes);
app.use("/api/faculty-roles", facultyRolesRoutes);
app.use("/api/copo", copoRoutes);
app.use("/api/teaching", teachingRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/admissions", admissionRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/library", libraryRoutes);
app.use("/api/research", researchRoutes);
app.use("/api/accreditation", accreditationRoutes);
app.use("/api/fpms", fpmsRoutes);
app.use("/api/infrastructure", infrastructureRoutes);
app.use("/api/institute", instituteRoutes);
app.use("/api/curriculum", curriculumRoutes);
app.use("/api/grievances", grievanceRoutes);
app.use("/api/v2/academic-planner", academicPlannerRoutes);
app.use("/api/academic-planner", academicPlannerRoutes);
app.use("/api/authorities", authorityRoutes);
app.use("/api/academic-years", academicYearRoutes);
app.use("/api/authorities/academic-years", academicYearRoutes);
app.use("/api/programs", programRoutes);
app.use("/api/laboratories", laboratoryRoutes);
app.use("/api", studioApiRoutes);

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

// =========================================================
// 5. GLOBAL ERROR HANDLER
// =========================================================
// Catches errors passed via next(err) (e.g. multer's fileFilter rejections)
// that would otherwise fall through to Express's default HTML/stack-trace
// error page. Logs the real error server-side, returns a clean JSON message
// to the client - never the raw error object or stack trace.
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Unhandled error:", err);
  if (err?.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "File is too large (max 10MB)." });
  }
  res.status(err?.status || 400).json({ message: err?.message || "An unexpected error occurred." });
});

export default app;