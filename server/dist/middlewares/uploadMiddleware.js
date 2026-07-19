"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
// server/src/middlewares/uploadMiddleware.ts
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
// Ensure upload directory exists
const uploadDir = "uploads/";
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir);
}
// Configure Storage
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Temporary name; we rename it in the controller using fileHelper
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path_1.default.extname(file.originalname));
    }
});
// File Filter (Optional: restrict to images/PDFs)
// File Filter (Optional: restrict to images/PDFs)
const fileFilter = (req, file, cb) => {
    const allowedFileTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];
    const extname = allowedFileTypes.test(path_1.default.extname(file.originalname).toLowerCase());
    const mimetype = allowedMimeTypes.includes(file.mimetype);

    console.log(`[Upload Debug] Processing file: ${file.originalname}`);
    console.log(`[Upload Debug] Extname valid: ${extname} (${path_1.default.extname(file.originalname).toLowerCase()})`);
    console.log(`[Upload Debug] Mimetype valid: ${mimetype} (${file.mimetype})`);

    if (extname && mimetype) {
        return cb(null, true);
    }
    else {
        console.warn(`[Upload Warning] File type mismatch but ALLOWING upload for debugging.`);
        console.warn(`[Upload Warning] File: ${file.originalname}, Mime: ${file.mimetype}`);
        // Allow it anyway!
        return cb(null, true);
    }
};
// Initialize Multer
exports.upload = (0, multer_1.default)({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // Limit to 10MB
    fileFilter: fileFilter
});
