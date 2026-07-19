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
exports.uploadFile = exports.upload = void 0;
const client_1 = require("@prisma/client");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const prisma = new client_1.PrismaClient();
// 1. Configure Storage (Save as Temporary first)
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = 'uploads/';
        // Ensure directory exists
        if (!fs_1.default.existsSync(uploadPath)) {
            fs_1.default.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        // Save with a temporary name. We will rename it in the controller.
        cb(null, `temp-${Date.now()}-${file.originalname}`);
    }
});
// 2. Filter (Allow Images & PDFs)
const fileFilter = (req, file, cb) => {
    // Allow images (jpeg, png, etc.) AND PDFs
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
        cb(null, true);
    }
    else {
        cb(new Error('Only Images and PDFs allowed!'), false);
    }
};
exports.upload = (0, multer_1.default)({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 1024 * 1024 * 5 } // 5MB limit
});
// 3. Controller Function (Rename & Save)
// This single function handles 'photo', 'aadhar', and 'pan' uploads
const uploadFile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.file)
            return res.status(400).send('No file uploaded.');
        const userId = req.user.userId;
        // 'type' will be sent from Frontend FormData (e.g., 'photo', 'aadhar', 'pan')
        const docType = req.body.type;
        const tempPath = req.file.path; // The temp file Multer just saved
        // Fetch User Details to get the Name
        const profile = yield prisma.facultyProfile.findUnique({
            where: { userId }
        });
        if (!profile) {
            // Cleanup: Delete the temp file if profile doesn't exist
            yield fs_1.default.promises.unlink(tempPath);
            return res.status(404).send("Profile not found. Please fill Personal Info first.");
        }
        // 4. Construct the New Filename
        // Logic: First Initial + Full Surname + DocType + Timestamp
        // Example: A_Pathare_PAN_17392833.pdf
        const initial = profile.firstName ? profile.firstName[0].toUpperCase() : 'U';
        const surname = profile.lastName ? profile.lastName.replace(/\s+/g, '_') : 'User'; // Replace spaces with _
        const timestamp = Date.now();
        const extension = path_1.default.extname(req.file.originalname);
        // Default to 'doc' if no type provided
        const safeDocType = docType || 'doc';
        const newFilename = `${initial}_${surname}_${safeDocType}_${timestamp}${extension}`;
        const newPath = path_1.default.join('uploads', newFilename);
        // 5. Rename the file on disk
        yield fs_1.default.promises.rename(tempPath, newPath);
        // 6. Update Database based on Document Type
        const updateData = {};
        if (safeDocType === 'photo') {
            updateData.photoUrl = newPath;
        }
        else if (safeDocType === 'aadhar') {
            updateData.aadharUrl = newPath;
        }
        else if (safeDocType === 'pan') {
            updateData.panUrl = newPath;
        }
        // Only update if we matched a valid type
        if (Object.keys(updateData).length > 0) {
            yield prisma.facultyProfile.update({
                where: { userId },
                data: updateData
            });
        }
        res.json({ message: "Upload successful", url: newPath });
    }
    catch (error) {
        console.error(error);
        // Cleanup: If anything fails, try to delete the temp file
        if (req.file) {
            try {
                yield fs_1.default.promises.unlink(req.file.path);
            }
            catch (e) { }
        }
        res.status(500).send("Server Error");
    }
});
exports.uploadFile = uploadFile;
