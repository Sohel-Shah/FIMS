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
exports.deleteEvent = exports.addEvent = void 0;
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
// 1. Add Event (FDP/Workshop)
const addEvent = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, type, organizer, startDate, endDate, durationDays } = req.body;
        const userId = req.user.userId;
        const profile = yield prisma.facultyProfile.findUnique({ where: { userId } });
        if (!profile)
            return res.status(400).json({ message: "Profile not found" });
        // Convert string dates to Date objects
        const start = new Date(startDate);
        const end = new Date(endDate);
        const newEvent = yield prisma.event.create({
            data: {
                facultyId: profile.id,
                name,
                type,
                organizer,
                startDate: start,
                endDate: end,
                durationDays: parseInt(durationDays)
            }
        });
        res.json(newEvent);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error adding event" });
    }
});
exports.addEvent = addEvent;
// 2. Delete Event
const deleteEvent = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        yield prisma.event.delete({ where: { id } });
        res.json({ message: "Event deleted" });
    }
    catch (error) {
        res.status(500).json({ message: "Error deleting event" });
    }
});
exports.deleteEvent = deleteEvent;
