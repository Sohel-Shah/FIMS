// server/src/controllers/eventController.ts
import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/authMiddleware";

const prisma = new PrismaClient();

// 1. Add Event (FDP/Workshop)
export const addEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { name, type, organizer, startDate, endDate, durationDays } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    // Convert string dates to Date objects
    const start = new Date(startDate);
    const end = new Date(endDate);

    const newEvent = await prisma.event.create({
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
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding event" });
  }
};

// 2. Delete Event
export const deleteEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.event.delete({ where: { id } });
    res.json({ message: "Event deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting event" });
  }
};

// 3. Update Event
export const updateEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, type, organizer, startDate, endDate, durationDays } = req.body;
    const userId = req.user!.userId;

    const profile = await prisma.facultyProfile.findUnique({ where: { userId } });
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    // Verify ownership
    const event = await prisma.event.findUnique({ where: { id } });
    if (!event || event.facultyId !== profile.id) {
      return res.status(404).json({ message: "Event not found or unauthorized" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        name,
        type,
        organizer,
        startDate: start,
        endDate: end,
        durationDays: parseInt(durationDays)
      }
    });

    res.json(updatedEvent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating event" });
  }
};