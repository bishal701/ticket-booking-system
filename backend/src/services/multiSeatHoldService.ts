import mongoose from "mongoose";
import { randomUUID } from "crypto";

import ShowSeat from "../models/ShowSeat";

const HOLD_DURATION_MS =
    Number(process.env.SEAT_HOLD_MINUTES || 10) * 60 * 1000;

export interface MultiSeatHoldResult {
    holdToken: string;
    holdExpiresAt: Date;
    seats: {
        showSeatId: string;
        seatId: string;
    }[];
}

export const holdMultipleSeats = async (
    showId: string,
    seatIds: string[],
    userId: string
): Promise<MultiSeatHoldResult> => {
    if (!mongoose.Types.ObjectId.isValid(showId)) {
        throw new Error("Invalid showId");
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid userId");
    }

    if (!Array.isArray(seatIds) || seatIds.length === 0) {
        throw new Error("At least one seat is required");
    }

    if (seatIds.length > 10) {
        throw new Error("You can hold a maximum of 10 seats at once");
    }

    const uniqueSeatIds = [...new Set(seatIds)];

    if (uniqueSeatIds.length !== seatIds.length) {
        throw new Error("Duplicate seats are not allowed");
    }

    for (const seatId of uniqueSeatIds) {
        if (!mongoose.Types.ObjectId.isValid(seatId)) {
            throw new Error(`Invalid seatId: ${seatId}`);
        }
    }

    const session = await mongoose.startSession();

    const holdToken = randomUUID();
    const now = new Date();

    const holdExpiresAt = new Date(
        now.getTime() + HOLD_DURATION_MS
    );

    try {
        await session.withTransaction(async () => {
            const showObjectId = new mongoose.Types.ObjectId(showId);

            const seatObjectIds = uniqueSeatIds.map(
                (seatId) => new mongoose.Types.ObjectId(seatId)
            );

            /*
             * IMPORTANT:
             * We read all requested seats inside the transaction.
             */
            const showSeats = await ShowSeat.find({
                showId: showObjectId,
                seatId: { $in: seatObjectIds },
            }).session(session);

            if (showSeats.length !== uniqueSeatIds.length) {
                throw new Error(
                    "One or more seats do not belong to this show"
                );
            }

            /*
             * Check every seat before changing anything.
             */
            for (const showSeat of showSeats) {
                const isAvailable =
                    showSeat.status === "AVAILABLE";

                const isExpiredHold =
                    showSeat.status === "HELD" &&
                    !!showSeat.holdExpiresAt &&
                    showSeat.holdExpiresAt <= now;

                if (!isAvailable && !isExpiredHold) {
                    throw new Error(
                        `Seat ${showSeat.seatId.toString()} is unavailable`
                    );
                }
            }

            /*
             * Update all seats in the same transaction.
             */
            const result = await ShowSeat.updateMany(
                {
                    showId: showObjectId,
                    seatId: { $in: seatObjectIds },
                    $or: [
                        {
                            status: "AVAILABLE",
                        },
                        {
                            status: "HELD",
                            holdExpiresAt: { $lte: now },
                        },
                    ],
                },
                {
                    $set: {
                        status: "HELD",
                        heldBy: new mongoose.Types.ObjectId(userId),
                        holdToken,
                        holdExpiresAt,
                    },
                },
                {
                    session,
                }
            );

            if (result.modifiedCount !== uniqueSeatIds.length) {
                throw new Error(
                    "Seats changed while processing your request. Please try again."
                );
            }
        });

        return {
            holdToken,
            holdExpiresAt,
            seats: uniqueSeatIds.map((seatId) => ({
                showSeatId: "",
                seatId,
            })),
        };
    } finally {
        await session.endSession();
    }
};
