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
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePublication = exports.addPublication = exports.getPublications = void 0;
const client_1 = require("@prisma/client");
const fileHelper_1 = require("../utils/fileHelper"); // Import the helper
const prisma = new client_1.PrismaClient();
// ==========================================
// 1. GET ALL PUBLICATIONS
// ==========================================
const getPublications = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        // Find the profile linked to the user
        const profile = yield prisma.facultyProfile.findUnique({
            where: { userId }
        });
        if (!profile) {
            return res.status(404).json({ message: "Profile not found" });
        }
        // Fetch publications sorted by newest created
        const publications = yield prisma.publication.findMany({
            where: { facultyId: profile.id },
            orderBy: { createdAt: 'desc' }
        });
        res.json(publications);
    }
    catch (error) {
        console.error("Error fetching publications:", error);
        res.status(500).json({ message: "Error fetching publications" });
    }
});
exports.getPublications = getPublications;
// ==========================================
// 2. ADD PUBLICATION (With File Renaming)
// ==========================================
const addPublication = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile) {
            return res.status(400).json({ message: "Profile not found" });
        }
        // Destructure all incoming fields from the frontend form
        const { academicYear, facultyName, title, publicationName, publicationType, indexing, quartile, impactFactor, hIndex, i10Index, issn, volume, issue, year, pages, doi, link, apaCitation, mlaCitation, dateOfPublication, coAuthors, sponsoredBy } = req.body;
        // ------------------------------------------
        // FILE RENAMING LOGIC (For Paper Proofs)
        // ------------------------------------------
        let proofUrl = null;
        if (req.file) {
            // "Paper" is the docType here. It will generate files like: A_K_S_Paper_893211.pdf
            proofUrl = (0, fileHelper_1.renameFileWithInitials)(req.file, profile, "Paper");
        }
        // Helper: Safely parse numbers (handle empty strings coming from form)
        const parseNum = (val) => (val && !isNaN(val)) ? parseFloat(val) : 0.0;
        const parseIntNum = (val) => (val && !isNaN(val)) ? parseInt(val) : new Date().getFullYear();
        const newPub = yield prisma.publication.create({
            data: {
                facultyId: profile.id,
                // Basic Info
                academicYear,
                facultyName,
                title,
                // Publication Details
                publicationName,
                publicationType: publicationType || 'Journal',
                indexing,
                // Metrics (Stored as Floats)
                quartile: quartile || 'NA',
                impactFactor: parseNum(impactFactor),
                hIndex: parseNum(hIndex),
                i10Index: parseNum(i10Index),
                issn,
                // Volume Info
                volume,
                issue,
                year: parseIntNum(year),
                pages,
                doi,
                // Links & Citations
                link,
                apaCitation,
                mlaCitation,
                // Dates & Others
                dateOfPublication: new Date(dateOfPublication),
                coAuthors,
                sponsoredBy,
                // File Proof
                proofUrl: proofUrl // Save the renamed path to DB
            }
        });
        res.status(201).json(newPub);
    }
    catch (error) {
        console.error("Error adding publication:", error);
        res.status(500).json({ message: "Error adding publication" });
    }
});
exports.addPublication = addPublication;
// ==========================================
// 3. DELETE PUBLICATION
// ==========================================
const deletePublication = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.publication.delete({ where: { id } });
        res.json({ message: "Publication deleted" });
    }
    catch (error) {
        console.error("Error deleting publication:", error);
        res.status(500).json({ message: "Error deleting publication" });
    }
});
exports.deletePublication = deletePublication;
