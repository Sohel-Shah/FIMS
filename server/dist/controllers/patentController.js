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
exports.deletePatent = exports.createPatent = exports.getMyPatents = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// 1. Get My Patents
const getMyPatents = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile)
            return res.status(404).send("Profile not found");
        const patents = yield prisma.patent.findMany({
            where: { facultyId: profile.id },
            //orderBy: { createdAt: 'desc' }
        });
        res.json(patents);
    }
    catch (error) {
        res.status(500).send("Error fetching patents");
    }
});
exports.getMyPatents = getMyPatents;
// 2. Add Patent
const createPatent = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile)
            return res.status(404).send("Profile not found");
        // Helper to parse dates safely
        const parseDate = (d) => (d && d !== '') ? new Date(d) : null;
        const patent = yield prisma.patent.create({
            data: {
                facultyId: profile.id,
                academicYear: req.body.academicYear,
                patentType: req.body.patentType,
                patentTitle: req.body.patentTitle,
                department: req.body.department,
                facultyPI: req.body.facultyPI,
                details: req.body.details,
                patentAgency: req.body.patentAgency,
                registrationType: req.body.registrationType,
                applicationNo: req.body.applicationNo,
                // Required Date
                fileDate: new Date(req.body.fileDate),
                // Optional Dates & Fields
                publishedDate: parseDate(req.body.publishedDate),
                publishedReference: req.body.publishedReference,
                patentNo: req.body.patentNo,
                grantedDate: parseDate(req.body.grantedDate),
                grantedReference: req.body.grantedReference,
                currentStatus: req.body.currentStatus,
                refLink: req.body.refLink
            }
        });
        res.status(201).json(patent);
    }
    catch (error) {
        console.error(error);
        res.status(500).send("Error creating patent");
    }
});
exports.createPatent = createPatent;
// 3. Delete Patent
const deletePatent = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.patent.delete({ where: { id } });
        res.json({ message: "Patent deleted" });
    }
    catch (error) {
        res.status(500).send("Error deleting patent");
    }
});
exports.deletePatent = deletePatent;
