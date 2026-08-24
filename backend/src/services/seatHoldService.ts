import mongoose from "mongoose";
import { randomUUID } from "crypto";

import ShowSeat from "../models/ShowSeat";

const HOLD_DURATION_MS =
    Number(process.env.SEAT_HOLD_MINUTES || 10) * 60 * 1000;

export interface SeatHoldResult {
    showSeatId: string;
    seatId: string;
    holdToken: string;
    holdExpiresAt: Date;
}

export const holdSeat = async (
    showId: string,
    seatId: string,
    userId: string
): Promise<SeatHoldResult> => {
    if (!mongoose.Types.ObjectId.isValid(showId)) {
        throw new Error("Invalid showId");
    }

    if (!mongoose.Types.ObjectId.isValid(seatId)) {
        throw new Error("Invalid seatId");
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid userId");
    }

    const now = new Date();

    const holdExpiresAt = new Date(
        now.getTime() + HOLD_DURATION_MS
    );

    const holdToken = randomUUID();

    /*
     * IMPORTANT:
     *
     * This is an atomic operation.
     *
     * MongoDB only changes the document if:
     *
     * status = AVAILABLE
     *
     * OR
     *
     * status = HELD AND the previous hold has expired.
     *
     * Two simultaneous requests cannot both successfully
     * update the same AVAILABLE seat.
     */
    const updatedSeat = await ShowSeat.findOneAndUpdate(
        {
            showId: new mongoose.Types.ObjectId(showId),
            seatId: new mongoose.Types.ObjectId(seatId),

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
            new: true,
        }
    ).lean();

    if (!updatedSeat) {
        throw new Error("Seat is unavailable");
    }

    return {
        showSeatId: updatedSeat._id.toString(),
        seatId: updatedSeat.seatId.toString(),
        holdToken,
        holdExpiresAt,
    };
};