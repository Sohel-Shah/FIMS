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
exports.deleteQualification = exports.addQualification = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// 1. Add a New Qualification
// server/src/controllers/qualificationController.ts
const addQualification = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { degree, specialization, university, yearOfPassing } = req.body;
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({
            where: { userId }
        });
        if (!profile) {
            return res.status(400).json({ message: "Please save Personal Info first" });
        }
        const newQual = yield prisma.qualification.create({
            data: {
                facultyId: profile.id, // <--- Correct Key
                degree,
                specialization, // <--- Matches schema
                university, // <--- Matches schema
                yearOfPassing: parseInt(yearOfPassing), // <--- Must be an Integer
                // proofUrl is optional, so we can skip it for now
            }
        });
        res.json(newQual);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding qualification" });
    }
});
exports.addQualification = addQualification;
// 2. Delete a Qualification
const deleteQualification = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params; // Get the ID from the URL
        yield prisma.qualification.delete({
            where: { id }
        });
        res.json({ message: "Qualification deleted" });
    }
    catch (error) {
        res.status(500).json({ message: "Error deleting qualification" });
    }
});
exports.deleteQualification = deleteQualification;
