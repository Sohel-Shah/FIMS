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
exports.deleteThesis = exports.addThesis = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// 1. Add Thesis Supervision
const addThesis = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { studentName, program, status, year } = req.body;
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile)
            return res.status(400).json({ message: "Profile not found" });
        const newThesis = yield prisma.thesisSupervision.create({
            data: {
                facultyId: profile.id,
                studentName,
                program,
                status,
                year: parseInt(year)
            }
        });
        res.json(newThesis);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding thesis record" });
    }
});
exports.addThesis = addThesis;
// 2. Delete Thesis Record
const deleteThesis = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.thesisSupervision.delete({ where: { id } });
        res.json({ message: "Record deleted" });
    }
    catch (error) {
        res.status(500).json({ message: "Error deleting record" });
    }
});
exports.deleteThesis = deleteThesis;
