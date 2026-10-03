// server/src/controllers/eventController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import prisma from "../lib/prisma";

// 1. Add Event
export const addEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { name, type, role, location, organizer, startDate, endDate, durationDays } = req.body;
    const profile = await resolveFacultyProfile(req);

    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const start = new Date(startDate);
    const end = new Date(endDate);

    const newEvent = await prisma.event.create({
      data: {
        facultyId: profile.id,
        name,
        type,
        role: role || "Organizer",
        location,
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

    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (!isAuthorizedForFaculty(req, event.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || event.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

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
    const { name, type, role, location, organizer, startDate, endDate, durationDays } = req.body;

    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (!isAuthorizedForFaculty(req, event.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || event.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        name,
        type,
        role: role || "Organizer",
        location,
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
