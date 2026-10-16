// server/src/controllers/eventController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import { renameFileWithInitials } from "../utils/fileHelper";
import prisma from "../lib/prisma";

// 1. Add Event
export const addEvent = async (req: AuthRequest, res: Response) => {
  try {
    const {
      name, type, otherType, role, location, organizer,
      startDate, endDate, durationDays,
      noOfParticipants, sponsoredBy, expertName, expertDesignation, beneficiaries
    } = req.body;

    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const start = new Date(startDate);
    const end = (endDate && endDate !== '' && endDate !== 'null') ? new Date(endDate) : start;

    let proofUrl = null;
    if (req.file) {
      proofUrl = renameFileWithInitials(req.file, profile, "Event_Proof");
    } else if (req.body.proofUrl) {
      proofUrl = req.body.proofUrl;
    }

    const calculatedDays = durationDays ? parseInt(durationDays) : 1;

    const newEvent = await prisma.event.create({
      data: {
        facultyId: profile.id,
        name,
        type,
        otherType: otherType || null,
        role: role || "Organizer",
        location: location || null,
        organizer: organizer || null,
        startDate: start,
        endDate: end,
        durationDays: isNaN(calculatedDays) ? 1 : calculatedDays,
        noOfParticipants: noOfParticipants ? parseInt(noOfParticipants) : null,
        sponsoredBy: sponsoredBy || null,
        expertName: expertName || null,
        expertDesignation: expertDesignation || null,
        beneficiaries: beneficiaries || null,
        proofUrl
      }
    });

    res.json(newEvent);
  } catch (error) {
    console.error("Error adding event:", error);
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
    const {
      name, type, otherType, role, location, organizer,
      startDate, endDate, durationDays,
      noOfParticipants, sponsoredBy, expertName, expertDesignation, beneficiaries
    } = req.body;

    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (!isAuthorizedForFaculty(req, event.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || event.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    const targetProfile = await prisma.facultyProfile.findUnique({ where: { id: event.facultyId } });

    const start = startDate ? new Date(startDate) : event.startDate;
    const end = (endDate && endDate !== '' && endDate !== 'null') ? new Date(endDate) : start;

    let proofUrl = event.proofUrl;
    if (req.file && targetProfile) {
      proofUrl = renameFileWithInitials(req.file, targetProfile, "Event_Proof");
    } else if (req.body.proofUrl !== undefined) {
      proofUrl = req.body.proofUrl;
    }

    const calculatedDays = durationDays ? parseInt(durationDays) : event.durationDays;

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: {
        name,
        type,
        otherType: otherType !== undefined ? otherType : event.otherType,
        role: role || event.role,
        location: location !== undefined ? location : event.location,
        organizer: organizer !== undefined ? organizer : event.organizer,
        startDate: start,
        endDate: end,
        durationDays: isNaN(calculatedDays) ? event.durationDays : calculatedDays,
        noOfParticipants: noOfParticipants ? parseInt(noOfParticipants) : null,
        sponsoredBy: sponsoredBy !== undefined ? sponsoredBy : event.sponsoredBy,
        expertName: expertName !== undefined ? expertName : event.expertName,
        expertDesignation: expertDesignation !== undefined ? expertDesignation : event.expertDesignation,
        beneficiaries: beneficiaries !== undefined ? beneficiaries : event.beneficiaries,
        proofUrl
      }
    });

    res.json(updatedEvent);
  } catch (error) {
    console.error("Error updating event:", error);
    res.status(500).json({ message: "Error updating event" });
  }
};
