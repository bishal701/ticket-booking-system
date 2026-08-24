import mongoose from "mongoose";
import { randomUUID } from "crypto";

import Waitlist from "../models/Waitlist";
import Show from "../models/Show";
import SeatCategory from "../models/SeatCategory";
import ShowSeat from "../models/ShowSeat";
import Booking from "../models/Booking";

const OFFER_DURATION_MS =
    Number(process.env.WAITLIST_OFFER_MINUTES || 5) * 60 * 1000;

// ============================================================
// JOIN WAITLIST
// ============================================================

export const joinWaitlist = async (
    showId: string,
    categoryId: string,
    userId: string
) => {
    if (!mongoose.Types.ObjectId.isValid(showId)) {
        throw new Error("Invalid showId");
    }

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        throw new Error("Invalid categoryId");
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid userId");
    }

    const show = await Show.findById(showId);

    if (!show) {
        throw new Error("Show not found");
    }

    if (!show.isActive) {
        throw new Error("Show is inactive");
    }

    const category = await SeatCategory.findById(categoryId);

    if (!category) {
        throw new Error("Seat category not found");
    }

    if (
        category.venueId.toString() !==
        show.venueId.toString()
    ) {
        throw new Error(
            "Seat category does not belong to this show's venue"
        );
    }

    const existingEntry = await Waitlist.findOne({
        userId,
        showId,
        categoryId,
    });

    if (existingEntry) {
        if (
            existingEntry.status === "WAITING" ||
            existingEntry.status === "OFFERED"
        ) {
            throw new Error(
                "You are already on this waitlist"
            );
        }

        await Waitlist.deleteOne({
            _id: existingEntry._id,
        });
    }

    const entry = await Waitlist.create({
        userId,
        showId,
        categoryId,
        status: "WAITING",
    });

    return {
        waitlistId: entry._id.toString(),
        showId: entry.showId.toString(),
        categoryId: entry.categoryId.toString(),
        status: entry.status,
        joinedAt: entry.createdAt,
    };
};

// ============================================================
// GET WAITLIST
// ============================================================

export const getWaitlistForCategory = async (
    showId: string,
    categoryId: string
) => {
    const entries = await Waitlist.find({
        showId,
        categoryId,
        status: {
            $in: ["WAITING", "OFFERED"],
        },
    })
        .populate("userId", "name email")
        .sort({ createdAt: 1 })
        .lean();

    return entries;
};

export const acceptWaitlistOffer = async (
    waitlistId: string,
    offerToken: string,
    userId: string
) => {
    if (!mongoose.Types.ObjectId.isValid(waitlistId)) {
        throw new Error("Invalid waitlistId");
    }

    if (!mongoose.Types.ObjectId.isValid(userId)) {
        throw new Error("Invalid userId");
    }

    if (!offerToken) {
        throw new Error("offerToken is required");
    }

    const session = await mongoose.startSession();

    try {
        let result: {
            bookingId: string;
            bookingReference: string;
            totalAmount: number;
            status: string;
            seatNumber: string;
        } | null = null;

        await session.withTransaction(async () => {
            const now = new Date();

            const userObjectId =
                new mongoose.Types.ObjectId(userId);

            const waitlistObjectId =
                new mongoose.Types.ObjectId(waitlistId);

            // Find the user's active offer.
            const waitlistEntry =
                await Waitlist.findOne({
                    _id: waitlistObjectId,
                    userId: userObjectId,
                    status: "OFFERED",
                    offerToken,
                }).session(session);

            if (!waitlistEntry) {
                throw new Error(
                    "Invalid or unavailable waitlist offer"
                );
            }

            // Check offer expiry.
            if (
                !waitlistEntry.offerExpiresAt ||
                waitlistEntry.offerExpiresAt <= now
            ) {
                waitlistEntry.status = "EXPIRED";
                waitlistEntry.expiredAt = now;

                await waitlistEntry.save({
                    session,
                });

                throw new Error(
                    "Waitlist offer has expired"
                );
            }

            // The offer must point to a seat.
            if (!waitlistEntry.offeredSeatId) {
                throw new Error(
                    "Waitlist offer does not have a seat"
                );
            }

            // Find the seat currently held for this customer.
            const showSeat = await ShowSeat.findOne({
                _id: waitlistEntry.offeredSeatId,
                status: "HELD",
                heldBy: userObjectId,
                holdToken: offerToken,
                holdExpiresAt: {
                    $gt: now,
                },
            })
                .session(session)
                .populate(
                    "seatId",
                    "seatNumber row column"
                );

            if (!showSeat) {
                throw new Error(
                    "Offered seat is no longer available"
                );
            }

            const populatedSeat =
                showSeat.seatId as unknown as {
                    _id: mongoose.Types.ObjectId;
                    seatNumber: string;
                    row: string;
                    column: number;
                };

            // Generate booking reference.
            const bookingReference =
                `TB-${Date.now()}-${randomUUID()
                    .replace(/-/g, "")
                    .slice(0, 8)
                    .toUpperCase()}`;

            // Snapshot the seat information.
            const bookingSeat = {
                seatId: populatedSeat._id,
                showSeatId: showSeat._id,
                seatNumber:
                    populatedSeat.seatNumber,
                categoryId: showSeat.categoryId,
                price: showSeat.price,
            };

            // Create confirmed booking.
            const [booking] =
                await Booking.create(
                    [
                        {
                            bookingReference,
                            userId: userObjectId,
                            showId:
                                waitlistEntry.showId,
                            seats: [bookingSeat],
                            totalAmount:
                                showSeat.price,
                            status: "CONFIRMED",
                            bookedAt: now,
                        },
                    ],
                    {
                        session,
                    }
                );

            // HELD → BOOKED
            showSeat.status = "BOOKED";
            showSeat.bookingId = booking._id;

            showSeat.heldBy = undefined;
            showSeat.holdToken = undefined;
            showSeat.holdExpiresAt = undefined;

            await showSeat.save({
                session,
            });

            // OFFERED → ACCEPTED
            waitlistEntry.status = "ACCEPTED";
            waitlistEntry.acceptedAt = now;

            waitlistEntry.offerToken = undefined;
            waitlistEntry.offerExpiresAt = undefined;
            waitlistEntry.offeredSeatId = undefined;

            await waitlistEntry.save({
                session,
            });

            result = {
                bookingId:
                    booking._id.toString(),
                bookingReference,
                totalAmount:
                    showSeat.price,
                status:
                    booking.status,
                seatNumber:
                    populatedSeat.seatNumber,
            };
        });

        if (!result) {
            throw new Error(
                "Waitlist offer could not be accepted"
            );
        }

        return result;
    } finally {
        await session.endSession();
    }
};
// ============================================================
// RELEASE EXPIRED WAITLIST OFFERS
// ============================================================

export const releaseExpiredWaitlistOffers =
    async (): Promise<number> => {
        const now = new Date();

        const expiredOffers = await Waitlist.find({
            status: "OFFERED",
            offerExpiresAt: {
                $lte: now,
            },
        });

        let processedCount = 0;

        for (const offer of expiredOffers) {
            const session =
                await mongoose.startSession();

            try {
                await session.withTransaction(
                    async () => {
                        // Re-read inside the transaction.
                        const currentOffer =
                            await Waitlist.findOne({
                                _id: offer._id,
                                status: "OFFERED",
                                offerExpiresAt: {
                                    $lte: now,
                                },
                            }).session(session);

                        if (!currentOffer) {
                            return;
                        }

                        if (
                            !currentOffer.offeredSeatId
                        ) {
                            currentOffer.status =
                                "EXPIRED";
                            currentOffer.expiredAt =
                                now;

                            currentOffer.offerToken =
                                undefined;

                            currentOffer.offerExpiresAt =
                                undefined;

                            await currentOffer.save({
                                session,
                            });

                            processedCount++;
                            return;
                        }

                        // Find the offered seat.
                        const showSeat =
                            await ShowSeat.findOne({
                                _id:
                                    currentOffer.offeredSeatId,
                                status: "HELD",
                                holdToken:
                                    currentOffer.offerToken,
                                holdExpiresAt: {
                                    $lte: now,
                                },
                            })
                                .session(session)
                                .populate(
                                    "seatId",
                                    "seatNumber row column"
                                );

                        if (!showSeat) {
                            currentOffer.status =
                                "EXPIRED";

                            currentOffer.expiredAt =
                                now;

                            currentOffer.offerToken =
                                undefined;

                            currentOffer.offerExpiresAt =
                                undefined;

                            currentOffer.offeredSeatId =
                                undefined;

                            await currentOffer.save({
                                session,
                            });

                            processedCount++;
                            return;
                        }

                        /*
                         * ------------------------------------------------
                         * Step 1: release the expired customer's offer
                         * ------------------------------------------------
                         */

                        showSeat.status = "AVAILABLE";
                        showSeat.heldBy = undefined;
                        showSeat.holdToken = undefined;
                        showSeat.holdExpiresAt = undefined;
                        showSeat.bookingId = undefined;

                        await showSeat.save({
                            session,
                        });

                        currentOffer.status =
                            "EXPIRED";

                        currentOffer.expiredAt =
                            now;

                        currentOffer.offerToken =
                            undefined;

                        currentOffer.offerExpiresAt =
                            undefined;

                        currentOffer.offeredSeatId =
                            undefined;

                        await currentOffer.save({
                            session,
                        });

                        /*
                         * ------------------------------------------------
                         * Step 2: find the oldest waiting customer
                         * ------------------------------------------------
                         */

                        const nextEntry =
                            await Waitlist.findOne({
                                showId:
                                    currentOffer.showId,
                                categoryId:
                                    currentOffer.categoryId,
                                status: "WAITING",
                            })
                                .sort({
                                    createdAt: 1,
                                })
                                .session(session);

                        if (!nextEntry) {
                            /*
                             * Nobody waiting.
                             * The seat stays AVAILABLE.
                             */
                            processedCount++;
                            return;
                        }

                        /*
                         * ------------------------------------------------
                         * Step 3: create a fresh offer
                         * ------------------------------------------------
                         */

                        const newOfferToken =
                            randomUUID();

                        const newOfferExpiresAt =
                            new Date(
                                now.getTime() +
                                    OFFER_DURATION_MS
                            );

                        nextEntry.status =
                            "OFFERED";

                        nextEntry.offeredSeatId =
                            showSeat._id;

                        nextEntry.offerToken =
                            newOfferToken;

                        nextEntry.offerExpiresAt =
                            newOfferExpiresAt;

                        await nextEntry.save({
                            session,
                        });

                        /*
                         * ------------------------------------------------
                         * Step 4: hold the seat for the next customer
                         * ------------------------------------------------
                         */

                        showSeat.status = "HELD";

                        showSeat.heldBy =
                            nextEntry.userId;

                        showSeat.holdToken =
                            newOfferToken;

                        showSeat.holdExpiresAt =
                            newOfferExpiresAt;

                        showSeat.bookingId =
                            undefined;

                        await showSeat.save({
                            session,
                        });

                        processedCount++;

                        console.log(
                            `Waitlist offer expired. Seat ${showSeat._id.toString()} offered to next customer ${nextEntry.userId.toString()}`
                        );
                    }
                );
            } catch (error) {
                console.error(
                    "Expired waitlist offer processing error:",
                    error
                );
            } finally {
                await session.endSession();
            }
        }

        return processedCount;
    };