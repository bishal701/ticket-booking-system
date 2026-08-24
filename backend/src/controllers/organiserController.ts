import { Response } from "express";
import mongoose from "mongoose";

import Booking from "../models/Booking";
import Event from "../models/Event";
import Show from "../models/Show";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

export const getEventSummary = async (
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

        const eventId =
    req.params.eventId as string;

if (
    !eventId ||
    !mongoose.isValidObjectId(eventId)
) {
    res.status(400).json({
        message: "Invalid eventId",
    });
    return;
}

        const event = await Event.findById(eventId);

        if (!event || !event.isActive) {
            res.status(404).json({
                message: "Event not found",
            });
            return;
        }

        if (
            req.user.role === "ORGANISER" &&
            event.organiserId.toString() !== req.user.userId
        ) {
            res.status(403).json({
                message:
                    "You can only view your own event analytics",
            });
            return;
        }

        const shows = await Show.find({
            eventId,
            isActive: true,
        })
            .populate("venueId", "name location")
            .sort({ startAt: 1 });

        const showIds = shows.map(
            (show) => show._id
        );

        const bookings = await Booking.find({
            showId: {
                $in: showIds,
            },
            status: "CONFIRMED",
        });

        const totalBookings =
            bookings.length;

        const totalRevenue =
            bookings.reduce(
                (sum, booking) =>
                    sum +
                    Number(
                        booking.totalAmount || 0
                    ),
                0
            );

        const totalTicketsSold =
            bookings.reduce(
                (sum, booking) =>
                    sum +
                    (Array.isArray(
                        booking.seats
                    )
                        ? booking.seats.length
                        : 0),
                0
            );

        const showSummary =
            shows.map((show) => {
                const showBookings =
                    bookings.filter(
                        (booking) =>
                            booking.showId.toString() ===
                            show._id.toString()
                    );

                const revenue =
                    showBookings.reduce(
                        (sum, booking) =>
                            sum +
                            Number(
                                booking.totalAmount ||
                                    0
                            ),
                        0
                    );

                const tickets =
                    showBookings.reduce(
                        (sum, booking) =>
                            sum +
                            (Array.isArray(
                                booking.seats
                            )
                                ? booking.seats.length
                                : 0),
                        0
                    );

                return {
                    showId: show._id,
                    venue: show.venueId,
                    startAt: show.startAt,
                    endAt: show.endAt,
                    bookingCount:
                        showBookings.length,
                    ticketsSold: tickets,
                    revenue,
                };
            });

        res.status(200).json({
            event: {
                id: event._id,
                title: event.title,
                type: event.type,
            },
            summary: {
                totalShows: shows.length,
                totalBookings,
                totalTicketsSold,
                totalRevenue,
            },
            shows: showSummary,
        });
    } catch (error) {
        console.error(
            "Get event summary error:",
            error
        );

        res.status(500).json({
            message: "Internal server error",
        });
    }
};