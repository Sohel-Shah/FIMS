"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/src/app.ts
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
// Route Imports
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const profileRoutes_1 = __importDefault(require("./routes/profileRoutes"));
const projectRoutes_1 = __importDefault(require("./routes/projectRoutes"));
const patentRoutes_1 = __importDefault(require("./routes/patentRoutes"));
const publicationRoutes_1 = __importDefault(require("./routes/publicationRoutes"));
const app = (0, express_1.default)();
// =========================================================
// 1. GLOBAL CONFIGURATION
// =========================================================
// Enable CORS for ALL origins (Required for accessing via IP 10.1.113.48)
app.use((0, cors_1.default)());
// Relax Security Headers (Helmet)
// We disable CSP so it doesn't block React scripts or images when served internally
app.use((0, helmet_1.default)({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
}));
// Parse JSON bodies
app.use(express_1.default.json());
// =========================================================
// 2. SERVE UPLOADS (Images/PDFs)
// =========================================================
const uploadsPath = path_1.default.join(process.cwd(), 'uploads');
// Create folder if it doesn't exist
if (!fs_1.default.existsSync(uploadsPath)) {
    fs_1.default.mkdirSync(uploadsPath, { recursive: true });
}
console.log("📂 Serving uploads from:", uploadsPath);
app.use('/uploads', express_1.default.static(uploadsPath));
// =========================================================
// 3. API ROUTES
// =========================================================
app.use("/api/auth", authRoutes_1.default);
app.use("/api/user", userRoutes_1.default);
app.use("/api/profile", profileRoutes_1.default);
app.use("/api/projects", projectRoutes_1.default);
app.use("/api/patents", patentRoutes_1.default);
app.use("/api/publications", publicationRoutes_1.default);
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
const clientBuildPath = path_1.default.join(__dirname, '../../client/dist');
// Check if the build exists before trying to serve it
if (fs_1.default.existsSync(clientBuildPath)) {
    console.log("🚀 Serving React Frontend from:", clientBuildPath);
    // 1. Serve Static Assets (JS, CSS, Images, Logos)
    app.use(express_1.default.static(clientBuildPath));
    // 2. Handle React Routing (SPA Support)
    // FIX: We use a generic middleware function here instead of app.get('*').
    // This bypasses the 'PathError' completely because it doesn't use the route parser.
    app.use((req, res, next) => {
        // Only intercept GET requests that are NOT API calls
        if (req.method === 'GET' && !req.path.startsWith('/api')) {
            res.sendFile(path_1.default.join(clientBuildPath, 'index.html'));
        }
        else {
            // If it's an API call or POST/PUT, let it fall through (likely to a 404)
            next();
        }
    });
}
else {
    console.log("⚠️  React Build folder not found at:", clientBuildPath);
    console.log("👉  Run 'npm run build' in the client folder to generate the frontend.");
}
exports.default = app;
