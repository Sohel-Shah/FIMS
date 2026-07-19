"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProject = exports.createProject = exports.getMyProjects = exports.uploadProjectFiles = void 0;
const client_1 = require("@prisma/client");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const prisma = new client_1.PrismaClient();
// ==========================================
// 1. CONFIGURE FILE STORAGE (Multer)
// ==========================================
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        // Create specific folder for projects to keep things organized
        const uploadPath = 'uploads/projects/';
        if (!fs_1.default.existsSync(uploadPath)) {
            fs_1.default.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Generate unique filename: Proj_fieldname_timestamp.ext
        // e.g. Proj_hyperlinkDoc_1712345678.pdf
        cb(null, `Proj_${file.fieldname}_${Date.now()}${path_1.default.extname(file.originalname)}`);
    }
});
// Define the Upload Middleware
// Accepts 1 Document ('hyperlinkDoc') and up to 2 Photos ('photos')
exports.uploadProjectFiles = (0, multer_1.default)({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit per file
}).fields([
    { name: 'hyperlinkDoc', maxCount: 1 },
    { name: 'photos', maxCount: 2 }
]);
// ==========================================
// 2. CONTROLLER FUNCTIONS
// ==========================================
// --- Get All Projects for Logged-in User ---
const getMyProjects = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile)
            return res.status(404).send("Profile not found");
        const projects = yield prisma.project.findMany({
            where: { facultyId: profile.id },
            orderBy: { createdAt: 'desc' }
        });
        res.json(projects);
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Error fetching projects");
    }
});
exports.getMyProjects = getMyProjects;
// --- Add New Project (With Files & Full Data) ---
const createProject = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile) {
            return res.status(400).json({ message: "Profile not found. Please fill Personal Info first." });
        }
        // 1. Handle Files
        // Multer attaches files to req.files (dictionary of arrays)
        const files = req.files;
        const docPath = files['hyperlinkDoc'] ? files['hyperlinkDoc'][0].path : null;
        // Map array of photos to array of path strings
        const photoPaths = files['photos'] ? files['photos'].map(f => f.path) : [];
        // 2. Helper to safely parse dates (handle empty strings)
        const parseDate = (d) => (d && d !== 'null' && d !== '') ? new Date(d) : null;
        // 3. Create Project in DB
        const project = yield prisma.project.create({
            data: {
                facultyId: profile.id,
                // Basic Info
                academicYear: req.body.academicYear,
                projectTitle: req.body.projectTitle, // Note: Schema uses projectTitle
                role: req.body.role,
                status: req.body.status,
                // Faculty Details
                facultyIncharge: req.body.facultyIncharge,
                coPiFaculty: req.body.coPiFaculty,
                otherFaculty: req.body.otherFaculty,
                // Funding & Duration
                fundingAgency: req.body.fundingAgency,
                amount: parseFloat(req.body.amount || '0'), // Convert string to Float
                durationFrom: new Date(req.body.durationFrom), // Required
                durationTo: new Date(req.body.durationTo), // Required
                // Donor Info
                donorContactName: req.body.donorContactName,
                donorEmail: req.body.donorEmail,
                donorMobile: req.body.donorMobile,
                donorDesignation: req.body.donorDesignation,
                // Admin Details
                letterNo: req.body.letterNo,
                sanctionDate: parseDate(req.body.sanctionDate),
                riilNo: req.body.riilNo,
                // Installments
                firstInstallment: req.body.firstInstallment,
                secondInstallment: req.body.secondInstallment,
                thirdInstallment: req.body.thirdInstallment,
                // Files
                hyperlinkDoc: docPath,
                photos: photoPaths // Stored as String[]
            }
        });
        res.status(201).json(project);
    }
    catch (error) {
        console.error("Create Project Error:", error);
        // Optional: Cleanup uploaded files if DB insert fails
        res.status(500).json({ message: "Error creating project" });
    }
});
exports.createProject = createProject;
// --- Delete Project ---
const deleteProject = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        // Optional: Fetch project first to delete associated files from disk
        const project = yield prisma.project.findUnique({ where: { id } });
        if (project) {
            // Delete Doc
            if (project.hyperlinkDoc && fs_1.default.existsSync(project.hyperlinkDoc)) {
                fs_1.default.unlinkSync(project.hyperlinkDoc);
            }
            // Delete Photos
            if (project.photos && project.photos.length > 0) {
                project.photos.forEach(photo => {
                    if (fs_1.default.existsSync(photo))
                        fs_1.default.unlinkSync(photo);
                });
            }
        }
        yield prisma.project.delete({ where: { id } });
        res.json({ message: "Project deleted" });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error deleting project" });
    }
});
exports.deleteProject = deleteProject;
