import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Booking from "../models/Booking";
import ShowSeat from "../models/ShowSeat";

interface ConfirmBookingResult {
    bookingId: string;
    bookingReference: string;
    totalAmount: number;
    status: string;
    seats: {
        seatId: string;
        showSeatId: string;
        seatNumber: string;
        price: number;
    }[];
}

const generateBookingReference = (): string => {
    const randomPart = randomBytes(4)
        .toString("hex")
        .toUpperCase();

    return `TB-${Date.now()}-${randomPart}`;
};

export const confirmBooking = async (
    showId: string,
    seatIds: string[],
    holdToken: string,
    userId: string
): Promise<ConfirmBookingResult> => {
    if (!mongoose.Types.ObjectId.isValid(showId)) {
        throw new Error("Invalid showId");
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid userId");
    }

    if (!holdToken) {
        throw new Error("holdToken is required");
    }

    if (!Array.isArray(seatIds) || seatIds.length === 0) {
        throw new Error("At least one seat is required");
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

    try {
        let bookingResult: ConfirmBookingResult | null = null;

        await session.withTransaction(async () => {
            const showObjectId = new mongoose.Types.ObjectId(showId);
            const userObjectId = new mongoose.Types.ObjectId(userId);

            const physicalSeatObjectIds = uniqueSeatIds.map(
                (seatId) => new mongoose.Types.ObjectId(seatId)
            );

            const now = new Date();

            const showSeats = await ShowSeat.find({
                showId: showObjectId,
                seatId: { $in: physicalSeatObjectIds },
            })
                .session(session)
                .populate("seatId", "seatNumber row column")
                .lean();

            if (showSeats.length !== uniqueSeatIds.length) {
                throw new Error(
                    "One or more seats do not belong to this show"
                );
            }

            for (const showSeat of showSeats) {
                if (showSeat.status !== "HELD") {
                    throw new Error(
                        "One or more seats are no longer held"
                    );
                }

                if (!showSeat.heldBy) {
                    throw new Error(
                        "Seat hold owner is missing"
                    );
                }

                if (showSeat.heldBy.toString() !== userId) {
                    throw new Error(
                        "You do not own one or more seat holds"
                    );
                }

                if (
                    !showSeat.holdToken ||
                    showSeat.holdToken !== holdToken
                ) {
                    throw new Error(
                        "Invalid or mismatched hold token"
                    );
                }

                if (
                    !showSeat.holdExpiresAt ||
                    showSeat.holdExpiresAt <= now
                ) {
                    throw new Error(
                        "One or more seat holds have expired"
                    );
                }
            }

            const bookingReference = generateBookingReference();

            const bookingSeats = showSeats.map((showSeat) => {
                const populatedSeat = showSeat.seatId as unknown as {
                    _id: mongoose.Types.ObjectId;
                    seatNumber: string;
                };

                return {
                    seatId: populatedSeat._id,
                    showSeatId: showSeat._id,
                    seatNumber: populatedSeat.seatNumber,
                    categoryId: showSeat.categoryId,
                    price: showSeat.price,
                };
            });

            const totalAmount = bookingSeats.reduce(
                (sum, seat) => sum + seat.price,
                0
            );

            const [booking] = await Booking.create(
                [
                    {
                        bookingReference,
                        userId: userObjectId,
                        showId: showObjectId,
                        seats: bookingSeats,
                        totalAmount,
                        status: "CONFIRMED",
                        bookedAt: now,
                    },
                ],
                { session }
            );

            const updateResult = await ShowSeat.updateMany(
                {
                    showId: showObjectId,
                    seatId: { $in: physicalSeatObjectIds },
                    status: "HELD",
                    heldBy: userObjectId,
                    holdToken,
                    holdExpiresAt: { $gt: now },
                },
                {
                    $set: {
                        status: "BOOKED",
                        bookingId: booking._id,
                    },
                    $unset: {
                        heldBy: "",
                        holdToken: "",
                        holdExpiresAt: "",
                    },
                },
                {
                    session,
                }
            );

            if (updateResult.modifiedCount !== uniqueSeatIds.length) {
                throw new Error(
                    "Seats changed while confirming booking"
                );
            }

            bookingResult = {
                bookingId: booking._id.toString(),
                bookingReference,
                totalAmount,
                status: booking.status,
                seats: bookingSeats.map((seat) => ({
                    seatId: seat.seatId.toString(),
                    showSeatId: seat.showSeatId.toString(),
                    seatNumber: seat.seatNumber,
                    price: seat.price,
                })),
            };
        });

        if (!bookingResult) {
            throw new Error("Booking could not be confirmed");
        }

        return bookingResult;
    } finally {
        await session.endSession();
    }
};