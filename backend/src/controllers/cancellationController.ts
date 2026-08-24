import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { cancelBooking } from "../services/cancellationService";
import {
    emitSeatUpdate,
} from "../services/socketService";

export const cancelBookingController = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        // Authentication
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        // Get bookingId safely from URL
        const bookingIdParam = req.params.bookingId;

        // Validate bookingId
        if (
            typeof bookingIdParam !== "string" ||
            bookingIdParam.trim() === ""
        ) {
            res.status(400).json({
                message: "bookingId is required",
            });
            return;
        }

        const bookingId: string = bookingIdParam;

        // Admin can cancel any booking.
        // Customer can cancel only their own booking.
        const isAdmin = req.user.role === "ADMIN";

        const result = await cancelBooking(
            bookingId,
            req.user.userId,
            isAdmin
        );
        if (result.waitlistOffers.length > 0) {
    emitSeatUpdate(
        result.showId,
        result.waitlistOffers.map(
            (offer) => offer.showSeatId
        ),
        "HELD"
    );
} else if (result.releasedSeats.length > 0) {
    emitSeatUpdate(
        result.showId,
        result.releasedSeats,
        "AVAILABLE"
    );
}
//         if (result.releasedSeats.length > 0) {
//             emitSeatUpdate(
//         // We need the show ID here
//         // We'll fix this in the service result.
//     );
// }

        res.status(200).json({
            message: "Booking cancelled successfully",
            cancellation: result,
        });
    } catch (error) {
        console.error(
            "Cancel booking error:",
            error
        );

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        if (message === "Invalid bookingId") {
            res.status(400).json({
                message,
            });
            return;
        }

        if (message === "Booking not found") {
            res.status(404).json({
                message,
            });
            return;
        }

        if (
            message ===
            "You can only cancel your own booking"
        ) {
            res.status(403).json({
                message,
            });
            return;
        }

        if (
            message ===
                "Only confirmed bookings can be cancelled" ||
            message ===
                "Booking was already cancelled"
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