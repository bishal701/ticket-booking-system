import mongoose from "mongoose";

import Show from "../models/Show";
import Seat from "../models/Seat";
import ShowSeat from "../models/ShowSeat";

export const initializeShowSeats = async (
    showId: string
): Promise<{
    created: number;
    skipped: number;
}> => {
    if (!mongoose.Types.ObjectId.isValid(showId)) {
        throw new Error("Invalid showId");
    }

    const show = await Show.findById(showId);

    if (!show) {
        throw new Error("Show not found");
    }

    const venueSeats = await Seat.find({
        venueId: show.venueId,
        isActive: true,
    }).lean();

    if (venueSeats.length === 0) {
        throw new Error("No active seats found for this venue");
    }

    const existingCount = await ShowSeat.countDocuments({
        showId: show._id,
    });

    if (existingCount > 0) {
        throw new Error(
            "Show seats are already initialized for this show"
        );
    }

    const priceMap = new Map<string, number>();

    for (const categoryPrice of show.categoryPrices) {
        priceMap.set(
            categoryPrice.categoryId.toString(),
            categoryPrice.price
        );
    }

    const showSeats = [];

    for (const seat of venueSeats) {
        const categoryId = seat.categoryId.toString();
        const price = priceMap.get(categoryId);

        if (price === undefined) {
            throw new Error(
                `No price configured for seat category ${categoryId}`
            );
        }

        showSeats.push({
            showId: show._id,
            seatId: seat._id,
            categoryId: seat.categoryId,
            price,
            status: "AVAILABLE",
        });
    }

    try {
        const result = await ShowSeat.insertMany(showSeats, {
            ordered: true,
        });

        return {
            created: result.length,
            skipped: 0,
        };
    } catch (error) {
        console.error("Show seat initialization error:", error);
        throw new Error("Failed to initialize show seats");
    }
};