import mongoose from "mongoose";
import { randomUUID } from "crypto";

import Booking from "../models/Booking";
import ShowSeat from "../models/ShowSeat";
import Waitlist from "../models/Waitlist";

const OFFER_DURATION_MS =
    Number(process.env.WAITLIST_OFFER_MINUTES || 5) * 60 * 1000;

export interface CancellationResult {
    bookingId: string;
    bookingReference: string;
    status: string;
    showId: string;

    releasedSeats: string[];

    waitlistOffers: {
        waitlistId: string;
        userId: string;
        showSeatId: string;
        seatNumber: string;
        offerToken: string;
        offerExpiresAt: Date;
    }[];
}

export const cancelBooking = async (
    bookingId: string,
    userId: string,
    isAdmin: boolean
): Promise<CancellationResult> => {
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
        throw new Error("Invalid bookingId");
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid userId");
    }

    const session = await mongoose.startSession();

    try {
        let resultData: CancellationResult | null = null;

        await session.withTransaction(async () => {
            const bookingObjectId =
                new mongoose.Types.ObjectId(bookingId);

            const bookingUserObjectId =
                new mongoose.Types.ObjectId(userId);

            // Find booking
            const booking = await Booking.findById(
                bookingObjectId
            ).session(session);

            if (!booking) {
                throw new Error("Booking not found");
            }

            // Booking must be confirmed
            if (booking.status !== "CONFIRMED") {
                throw new Error(
                    "Only confirmed bookings can be cancelled"
                );
            }

            // Customer can cancel only their own booking.
            // Admin can cancel any booking.
            if (
                !isAdmin &&
                booking.userId.toString() !== userId
            ) {
                throw new Error(
                    "You can only cancel your own booking"
                );
            }

            const now = new Date();

            // Atomically change booking to CANCELLED
            const updatedBooking =
                await Booking.findOneAndUpdate(
                    {
                        _id: bookingObjectId,
                        status: "CONFIRMED",
                    },
                    {
                        $set: {
                            status: "CANCELLED",
                            cancelledAt: now,
                        },
                    },
                    {
                        new: true,
                        session,
                    }
                );

            if (!updatedBooking) {
                throw new Error(
                    "Booking was already cancelled"
                );
            }

            const releasedSeats: string[] = [];

            const waitlistOffers: CancellationResult["waitlistOffers"] =
                [];

            // Process every seat from the booking
            for (const bookingSeat of booking.seats) {
                const showSeat = await ShowSeat.findOne({
                    _id: bookingSeat.showSeatId,
                    bookingId: bookingObjectId,
                    status: "BOOKED",
                })
                    .session(session)
                    .populate(
                        "seatId",
                        "seatNumber row column"
                    );

                if (!showSeat) {
                    continue;
                }

                /*
                 * Find the oldest customer waiting
                 * for this exact seat category.
                 */
                const waitlistEntry =
                    await Waitlist.findOne({
                        showId: booking.showId,
                        categoryId: bookingSeat.categoryId,
                        status: "WAITING",
                    })
                        .sort({ createdAt: 1 })
                        .session(session);

                if (waitlistEntry) {
                    const offerToken = randomUUID();

                    const offerExpiresAt = new Date(
                        now.getTime() +
                            OFFER_DURATION_MS
                    );

                    // Move waitlist customer to OFFERED
                    waitlistEntry.status = "OFFERED";
                    waitlistEntry.offeredSeatId =
                        showSeat._id;
                    waitlistEntry.offerToken =
                        offerToken;
                    waitlistEntry.offerExpiresAt =
                        offerExpiresAt;

                    await waitlistEntry.save({
                        session,
                    });

                    // Temporarily reserve this seat
                    // for the waitlisted customer.
                    showSeat.status = "HELD";
                    showSeat.heldBy =
                        waitlistEntry.userId;
                    showSeat.holdToken =
                        offerToken;
                    showSeat.holdExpiresAt =
                        offerExpiresAt;

                    showSeat.bookingId = undefined;

                    await showSeat.save({
                        session,
                    });

                    const populatedSeat =
                        showSeat.seatId as unknown as {
                            _id: mongoose.Types.ObjectId;
                            seatNumber: string;
                        };

                    waitlistOffers.push({
                        waitlistId:
                            waitlistEntry._id.toString(),

                        userId:
                            waitlistEntry.userId.toString(),

                        showSeatId:
                            showSeat._id.toString(),

                        seatNumber:
                            populatedSeat.seatNumber,

                        offerToken,

                        offerExpiresAt,
                    });
                } else {
                    // Nobody waiting → seat becomes available.
                    showSeat.status = "AVAILABLE";
                    showSeat.heldBy = undefined;
                    showSeat.holdToken = undefined;
                    showSeat.holdExpiresAt = undefined;
                    showSeat.bookingId = undefined;

                    await showSeat.save({
                        session,
                    });
                }

                releasedSeats.push(
                    showSeat._id.toString()
                );
            }

            resultData = {
                bookingId:
                    updatedBooking._id.toString(),
                showId:
                    updatedBooking.showId.toString(),

                bookingReference:
                    updatedBooking.bookingReference,

                status: updatedBooking.status,

                releasedSeats,

                waitlistOffers,
            };
        });

        if (!resultData) {
            throw new Error(
                "Cancellation could not be completed"
            );
        }

        return resultData;
    } finally {
        await session.endSession();
    }
};