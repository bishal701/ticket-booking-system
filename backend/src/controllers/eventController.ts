import { Response } from "express";
import Event from "../models/Event";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export const createEvent = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const { title, description, type } = req.body;

        if (!title || !type) {
            res.status(400).json({
                message: "Title and event type are required",
            });
            return;
        }

        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        const event = await Event.create({
            title: title.trim(),
            description: description?.trim(),
            type,
            organiserId: req.user.userId,
        });

        res.status(201).json({
            message: "Event created successfully",
            event,
        });
    } catch (error) {
        console.error("Create event error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const getEvents = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const events = await Event.find({
            isActive: true,
        })
            .populate("organiserId", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            events,
        });
    } catch (error) {
        console.error("Get events error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};