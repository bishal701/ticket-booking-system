import { Request, Response } from "express";
import mongoose from "mongoose";
import Seat from "../models/Seat";
import SeatCategory from "../models/SeatCategory";
import Venue from "../models/Venue";

interface CategoryLayout {
    name: string;
    description?: string;
    rows: string[];
    seatsPerRow: number;
    defaultPrice?: number;
}

export const generateSeatLayout = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { venueId, categories } = req.body as {
            venueId: string;
            categories: CategoryLayout[];
        };

        if (!venueId || !mongoose.Types.ObjectId.isValid(venueId)) {
            res.status(400).json({
                message: "A valid venueId is required",
            });
            return;
        }

        if (!Array.isArray(categories) || categories.length === 0) {
            res.status(400).json({
                message: "At least one seat category is required",
            });
            return;
        }

        const venue = await Venue.findById(venueId);

        if (!venue) {
            res.status(404).json({
                message: "Venue not found",
            });
            return;
        }

        const existingSeatCount = await Seat.countDocuments({
            venueId,
        });

        if (existingSeatCount > 0) {
            res.status(409).json({
                message:
                    "Seat layout already exists for this venue. Delete or redesign the layout first.",
            });
            return;
        }

        const createdCategories = [];
        const seatsToCreate = [];

        for (const category of categories) {
            if (
                !category.name ||
                !Array.isArray(category.rows) ||
                category.rows.length === 0 ||
                !category.seatsPerRow ||
                category.seatsPerRow < 1
            ) {
                res.status(400).json({
                    message: `Invalid configuration for category: ${category.name}`,
                });
                return;
            }

            const seatCategory = await SeatCategory.create({
                venueId,
                name: category.name.trim(),
                description: category.description?.trim(),
                defaultPrice: category.defaultPrice,
            });

            createdCategories.push(seatCategory);

            for (const row of category.rows) {
                for (let column = 1; column <= category.seatsPerRow; column++) {
                    seatsToCreate.push({
                        venueId,
                        categoryId: seatCategory._id,
                        seatNumber: `${row}${column}`,
                        row,
                        column,
                        isActive: true,
                    });
                }
            }
        }

        const createdSeats = await Seat.insertMany(seatsToCreate);

        res.status(201).json({
            message: "Seat layout generated successfully",
            summary: {
                categoriesCreated: createdCategories.length,
                seatsCreated: createdSeats.length,
            },
            categories: createdCategories,
            seats: createdSeats,
        });
    } catch (error) {
        console.error("Generate seat layout error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};
export const getSeatCategories = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { venueId } = req.params as {
            venueId?: string;
        };

        if (
            !venueId ||
            !mongoose.Types.ObjectId.isValid(venueId)
        ) {
            res.status(400).json({
                message:
                    "A valid venueId is required",
            });
            return;
        }

        const venue =
            await Venue.findById(venueId);

        if (!venue || !venue.isActive) {
            res.status(404).json({
                message:
                    "Venue not found or inactive",
            });
            return;
        }

        const categories =
            await SeatCategory.find({
                venueId,
            }).sort({
                name: 1,
            });

        res.status(200).json({
            count: categories.length,
            categories,
        });
    } catch (error) {
        console.error(
            "Get seat categories error:",
            error
        );

        res.status(500).json({
            message:
                "Internal server error",
        });
    }
};