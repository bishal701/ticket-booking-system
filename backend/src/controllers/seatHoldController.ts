import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { holdSeat } from "../services/seatHoldService";

export const holdSeatController = async (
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

        const { showId, seatId } = req.body;

        if (!showId || !seatId) {
            res.status(400).json({
                message: "showId and seatId are required",
            });
            return;
        }

        const result = await holdSeat(
            showId,
            seatId,
            req.user.userId
        );

        res.status(200).json({
            message: "Seat held successfully",
            hold: result,
        });
    } catch (error) {
        console.error("Hold seat error:", error);

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        if (
            message === "Invalid showId" ||
            message === "Invalid seatId" ||
            message === "Invalid userId"
        ) {
            res.status(400).json({
                message,
            });
            return;
        }

        if (message === "Seat is unavailable") {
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
