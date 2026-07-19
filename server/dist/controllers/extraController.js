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
exports.deleteAward = exports.addAward = exports.deleteMembership = exports.addMembership = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// MEMBERSHIPS
const addMembership = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { societyName, membershipId, type, grade } = req.body;
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile)
            return res.status(400).json({ message: "Profile not found" });
        // Ensure the model name in schema.prisma is 'Membership' (capital M), 
        // so prisma.membership (lowercase) is generated.
        const newItem = yield prisma.membership.create({
            data: {
                facultyId: profile.id,
                societyName,
                membershipId,
                type,
                grade
            }
        });
        res.json(newItem);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding membership" });
    }
});
exports.addMembership = addMembership;
const deleteMembership = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield prisma.membership.delete({ where: { id: req.params.id } });
        res.json({ message: "Deleted" });
    }
    catch (error) {
        res.status(500).json({ message: "Error deleting membership" });
    }
});
exports.deleteMembership = deleteMembership;
// AWARDS
const addAward = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, agency, year, description } = req.body;
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile)
            return res.status(400).json({ message: "Profile not found" });
        const newItem = yield prisma.award.create({
            data: {
                facultyId: profile.id,
                title,
                agency,
                year: parseInt(year),
                description
            }
        });
        res.json(newItem);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding award" });
    }
});
exports.addAward = addAward;
const deleteAward = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield prisma.award.delete({ where: { id: req.params.id } });
        res.json({ message: "Deleted" });
    }
    catch (error) {
        res.status(500).json({ message: "Error deleting award" });
    }
});
exports.deleteAward = deleteAward;
