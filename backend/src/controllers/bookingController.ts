import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { confirmBooking } from "../services/bookingService";
import Booking from "../models/Booking";
import { generateBookingTicket } from "../services/ticketService";
import { sendTicketEmail } from "../services/emailService";
import User from "../models/User";
import {
    emitSeatUpdate,
} from "../services/socketService";
// ============================================================
// CONFIRM BOOKING
// POST /api/bookings/confirm
// ============================================================

export const confirmBookingController = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        const {
            showId,
            seatIds,
            holdToken,
        } = req.body;

        if (
            !showId ||
            !Array.isArray(seatIds) ||
            !holdToken
        ) {
            res.status(400).json({
                message:
                    "showId, seatIds and holdToken are required",
            });
            return;
        }

        const booking = await confirmBooking(
            showId,
            seatIds,
            holdToken,
            req.user.userId
        );
        emitSeatUpdate(
    showId,
    seatIds,
    "BOOKED"
);

        res.status(201).json({
            message: "Booking confirmed successfully",
            booking,
        });
    } catch (error) {
        console.error(
            "Confirm booking error:",
            error
        );

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        const clientErrors = [
            "Invalid showId",
            "Invalid userId",
            "holdToken is required",
            "At least one seat is required",
            "Duplicate seats are not allowed",
        ];

        if (
            clientErrors.includes(message) ||
            message.startsWith("Invalid seatId")
        ) {
            res.status(400).json({
                message,
            });
            return;
        }

        if (
            message.includes("expired") ||
            message.includes("no longer held") ||
            message.includes("own one or more") ||
            message.includes("mismatched") ||
            message.includes("changed while")
        ) {
            res.status(409).json({
                message,
            });
            return;
        }

        res.status(500).json({
            message: "Internal server error",
        });
    }
};

// ============================================================
// GET MY BOOKINGS
// GET /api/bookings/my
// ============================================================

export const getMyBookingsController = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        const bookings = await Booking.find({
            userId: req.user.userId,
        })
            .populate({
                path: "showId",
                populate: [
                    {
                        path: "eventId",
                        select: "title type",
                    },
                    {
                        path: "venueId",
                        select: "name location",
                    },
                ],
            })
            .populate(
                "seats.categoryId",
                "name description"
            )
            .sort({
                createdAt: -1,
            })
            .lean();

        res.status(200).json({
            count: bookings.length,
            bookings,
        });
    } catch (error) {
        console.error(
            "Get my bookings error:",
            error
        );

        res.status(500).json({
            message: "Internal server error",
        });
    }
};

// ============================================================
// GET SINGLE BOOKING
// GET /api/bookings/:bookingId
// ============================================================

export const getBookingController = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        const bookingId =
            req.params.bookingId;

        if (
            typeof bookingId !== "string" ||
            bookingId.trim() === ""
        ) {
            res.status(400).json({
                message: "bookingId is required",
            });
            return;
        }

        const booking =
            await Booking.findById(bookingId)
                .populate({
                    path: "showId",
                    populate: [
                        {
                            path: "eventId",
                            select: "title type",
                        },
                        {
                            path: "venueId",
                            select: "name location",
                        },
                    ],
                })
                .populate(
                    "seats.categoryId",
                    "name description"
                )
                .lean();

        if (!booking) {
            res.status(404).json({
                message: "Booking not found",
            });
            return;
        }

        // Admin can view any booking.
        // Other users can view only their own booking.
        if (
            req.user.role !== "ADMIN" &&
            booking.userId.toString() !==
                req.user.userId
        ) {
            res.status(403).json({
                message:
                    "You can only view your own booking",
            });
            return;
        }

        res.status(200).json({
            booking,
        });
    } catch (error) {
        console.error(
            "Get booking error:",
            error
        );

        res.status(500).json({
            message: "Internal server error",
        });
    }
};
export const getBookingTicketController = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        const bookingId = req.params.bookingId;

        if (
            typeof bookingId !== "string" ||
            bookingId.trim() === ""
        ) {
            res.status(400).json({
                message: "bookingId is required",
            });
            return;
        }

        const booking =
            await Booking.findById(bookingId).lean();

        if (!booking) {
            res.status(404).json({
                message: "Booking not found",
            });
            return;
        }

        if (
            req.user.role !== "ADMIN" &&
            booking.userId.toString() !==
                req.user.userId
        ) {
            res.status(403).json({
                message:
                    "You can only access your own ticket",
            });
            return;
        }

        const ticket =
            await generateBookingTicket(
                bookingId
            );

        res.status(200).json({
            message: "Ticket generated successfully",
            ticket,
        });
    } catch (error) {
        console.error(
            "Generate ticket error:",
            error
        );

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        if (
            message === "Booking not found"
        ) {
            res.status(404).json({
                message,
            });
            return;
        }

        if (
            message ===
            "Only confirmed bookings can generate tickets"
        ) {
            res.status(409).json({
                message,
            });
            return;
        }

        res.status(500).json({
            message: "Internal server error",
        });
    }
};
// ============================================================
// SEND BOOKING TICKET EMAIL
// POST /api/bookings/:bookingId/email-ticket
// ============================================================

export const emailBookingTicketController = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        const bookingId =
            req.params.bookingId;

        if (
            typeof bookingId !== "string" ||
            bookingId.trim() === ""
        ) {
            res.status(400).json({
                message: "bookingId is required",
            });
            return;
        }

        const booking =
            await Booking.findById(
                bookingId
            ).lean();

        if (!booking) {
            res.status(404).json({
                message: "Booking not found",
            });
            return;
        }

        if (
            req.user.role !== "ADMIN" &&
            booking.userId.toString() !==
                req.user.userId
        ) {
            res.status(403).json({
                message:
                    "You can only email your own ticket",
            });
            return;
        }

        if (booking.status !== "CONFIRMED") {
            res.status(409).json({
                message:
                    "Only confirmed bookings can be emailed",
            });
            return;
        }

        const user =
            await User.findById(
                booking.userId
            )
                .select("name email")
                .lean();

        if (!user) {
            res.status(404).json({
                message: "User not found",
            });
            return;
        }

        if (!user.email) {
            res.status(400).json({
                message:
                    "User does not have an email address",
            });
            return;
        }

        const ticket =
            await generateBookingTicket(
                bookingId
            );

        const show =
            ticket.payload.show;

        const event =
            ticket.payload.event;

        const venue =
            ticket.payload.venue;

        await sendTicketEmail({
            to: user.email,
            customerName:
                user.name,
            bookingReference:
                ticket.bookingReference,
            eventTitle:
                event.title,
            venueName:
                venue.name,
            venueLocation:
                venue.location,
            startAt:
                new Date(show.startAt),
            endAt:
                new Date(show.endAt),
            seats:
                ticket.payload.seats.map(
                    (seat) => ({
                        seatNumber:
                            seat.seatNumber,
                        category:
                            seat.category,
                        price:
                            seat.price,
                    })
                ),
            totalAmount:
                ticket.payload.totalAmount,
            qrDataUrl:
                ticket.qrDataUrl,
        });

        res.status(200).json({
            message:
                "Ticket email sent successfully",
            email: user.email,
            bookingReference:
                ticket.bookingReference,
        });
    }  catch (error) {
    console.error("Email ticket error:", error);

    const message =
        error instanceof Error
            ? error.message
            : "Unknown email error";

    console.error("Email error details:", message);

    res.status(500).json({
        message: "Failed to send ticket email",
        error: message,
    });
}

};