import { Request, Response } from "express";
import Venue from "../models/Venue";

export const createVenue = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { name, location, description } = req.body;

        if (!name || !location) {
            res.status(400).json({
                message: "Venue name and location are required",
            });
            return;
        }

        const existingVenue = await Venue.findOne({
            name: name.trim(),
            location: location.trim(),
        });

        if (existingVenue) {
            res.status(409).json({
                message: "Venue already exists",
            });
            return;
        }

        const venue = await Venue.create({
            name: name.trim(),
            location: location.trim(),
            description: description?.trim(),
        });

        res.status(201).json({
            message: "Venue created successfully",
            venue,
        });
    } catch (error) {
        console.error("Create venue error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const getVenues = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const venues = await Venue.find({
            isActive: true,
        }).sort({ createdAt: -1 });

        res.status(200).json({
            venues,
        });
    } catch (error) {
        console.error("Get venues error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};