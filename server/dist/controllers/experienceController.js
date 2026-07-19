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
exports.deleteExperience = exports.addExperience = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// 1. Add Experience
const addExperience = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { organization, designation, startDate, endDate, type } = req.body;
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile)
            return res.status(400).json({ message: "Profile not found" });
        // Handle "Currently Working" (endDate might be null or empty)
        const end = endDate ? new Date(endDate) : null;
        const newExp = yield prisma.experience.create({
            data: {
                facultyId: profile.id,
                organization,
                designation,
                type, // Industry or Academic
                startDate: new Date(startDate),
                endDate: end
            }
        });
        res.json(newExp);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding experience" });
    }
});
exports.addExperience = addExperience;
// 2. Delete Experience
const deleteExperience = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.experience.delete({ where: { id } });
        res.json({ message: "Experience deleted" });
    }
    catch (error) {
        res.status(500).json({ message: "Error deleting experience" });
    }
});
exports.deleteExperience = deleteExperience;
