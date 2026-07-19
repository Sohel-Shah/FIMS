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
exports.getDashboardStats = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
const getDashboardStats = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        // Get the profile ID first
        const profile = yield prisma.facultyProfile.findUnique({
            where: { userId },
            select: { id: true, firstName: true }
        });
        if (!profile) {
            return res.status(404).json({ message: "Profile not found" });
        }
        const facultyId = profile.id;
        // 1. Calculate Research Funding (Sum of all project amounts)
        const funding = yield prisma.project.aggregate({
            where: { facultyId },
            _sum: { amount: true }
        });
        // 2. Calculate Total Impact Factor (Replacing removed 'citationCount')
        // We use Impact Factor now as per your new schema
        const impactStats = yield prisma.publication.aggregate({
            where: { facultyId },
            _sum: { impactFactor: true }
        });
        // 3. Get Counts for all modules
        const pubCount = yield prisma.publication.count({ where: { facultyId } });
        const projectCount = yield prisma.project.count({ where: { facultyId } });
        const studentCount = yield prisma.thesisSupervision.count({ where: { facultyId } });
        const trainingCount = yield prisma.event.count({ where: { facultyId } });
        const patentCount = yield prisma.patent.count({ where: { facultyId } }); // <--- Added Patent Count
        res.json({
            userName: profile.firstName,
            totalGrant: funding._sum.amount || 0,
            totalImpactFactor: impactStats._sum.impactFactor || 0, // <--- Updated metric
            counts: {
                publications: pubCount,
                projects: projectCount,
                students: studentCount,
                trainings: trainingCount,
                patents: patentCount // <--- Added to response
            }
        });
    }
    catch (error) {
        console.error("Dashboard Error:", error);
        res.status(500).json({ message: "Error fetching dashboard stats" });
    }
});
exports.getDashboardStats = getDashboardStats;
