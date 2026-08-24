// import { Response } from "express";

// import { AuthenticatedRequest } from "../middleware/authMiddleware";
// import { holdMultipleSeats } from "../services/multiSeatHoldService";
// import {
//     emitSeatUpdate,
// } from "../services/socketService";
// export const holdMultipleSeatsController = async (
//     req: AuthenticatedRequest,
//     res: Response
// ): Promise<void> => {
//     try {
//         if (!req.user) {
//             res.status(401).json({
//                 message: "Authentication required",
//             });
//             return;
//         }

//         const { showId, seatIds } = req.body;

//         if (!showId || !Array.isArray(seatIds)) {
//             res.status(400).json({
//                 message: "showId and seatIds are required",
//             });
//             return;
//         }

//         const result = await multiSeathHold(
//             showId,
//             seatIds,
//             req.user.userId
//         );

//         res.status(201).json({
//             message: "Seats held successfully",
//             hold: result,
//         });
//     } catch (error) {
//     console.error("MULTI-SEAT HOLD ERROR:", error);

//     const message =
//         error instanceof Error
//             ? error.message
//             : String(error);

//     res.status(500).json({
//         message,
//     });
//     }
// };
import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { holdMultipleSeats } from "../services/multiSeatHoldService";
import { emitSeatUpdate } from "../services/socketService";

export const holdMultipleSeatsController = async (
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

        const { showId, seatIds } = req.body;

        // Validate request
        if (
            typeof showId !== "string" ||
            !Array.isArray(seatIds) ||
            seatIds.length === 0
        ) {
            res.status(400).json({
                message:
                    "showId and seatIds are required",
            });
            return;
        }

        // Hold the seats
        const result = await holdMultipleSeats(
            showId,
            seatIds,
            req.user.userId
        );

        // Notify all clients watching this show
        emitSeatUpdate(
            showId,
            seatIds,
            "HELD"
        );

        // Send response
        res.status(201).json({
            message: "Seats held successfully",
            hold: result,
        });
    } catch (error) {
        console.error(
            "MULTI-SEAT HOLD ERROR:",
            error
        );

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        // Client validation errors
        if (
            message === "Invalid showId" ||
            message === "Invalid userId" ||
            message === "At least one seat is required" ||
            message ===
                "Duplicate seats are not allowed" ||
            message.startsWith("Invalid seatId")
        ) {
            res.status(400).json({
                message,
            });
            return;
        }

        // Conflict / unavailable seats
        if (
            message.includes("unavailable") ||
            message.includes("already held") ||
            message.includes("changed while")
        ) {
            res.status(409).json({
                message,
            });
            return;
        }

        // Generic server error
        res.status(500).json({
            message: "Internal server error",
        });
    }
};
