// // import { Response } from "express";

// // import { AuthenticatedRequest } from "../middleware/authMiddleware";
// // import { initializeShowSeats } from "../services/showSeatService";

// // export const initializeSeatsForShow = async (
// //     req: AuthenticatedRequest,
// //     res: Response
// // ): Promise<void> => {
// //     try {
// //         if (!req.user) {
// //             res.status(401).json({
// //                 message: "Authentication required",
// //             });
// //             return;
// //         }

// //         const { showId } = req.params;

// //         const result = await initializeShowSeats(showId);

// //         res.status(201).json({
// //             message: "Show seats initialized successfully",
// //             result,
// //         });
// //     } catch (error) {
// //         console.error("Initialize show seats error:", error);

// //         const message =
// //             error instanceof Error
// //                 ? error.message
// //                 : "Internal server error";

// //         if (message === "Show seats are already initialized for this show") {
// //             res.status(409).json({
// //                 message,
// //             });
// //             return;
// //         }

// //         if (
// //             message === "Show not found" ||
// //             message === "No active seats found for this venue"
// //         ) {
// //             res.status(404).json({
// //                 message,
// //             });
// //             return;
// //         }

// //         res.status(500).json({
// //             message,
// //         });
// //     }
// // };
// import { Response } from "express";

// import { AuthenticatedRequest } from "../middleware/authMiddleware";
// import { initializeShowSeats } from "../services/showSeatService";
// import ShowSeat from "../models/ShowSeat";
// export const initializeSeatsForShow = async (
//     req: AuthenticatedRequest,
//     res: Response
// ): Promise<void> => {
//     try {
//         // Check authentication
//         if (!req.user) {
//             res.status(401).json({
//                 message: "Authentication required",
//             });
//             return;
//         }

//         // Get showId from URL
//         const showId = req.params.showId;

//         // Validate showId
//         if (!showId) {
//             res.status(400).json({
//                 message: "showId is required",
//             });
//             return;
//         }

//         // Initialize seats
//         const result = await initializeShowSeats(showId);

//         res.status(201).json({
//             message: "Show seats initialized successfully",
//             result,
//         });
//     } catch (error) {
//         console.error("Initialize show seats error:", error);

//         const message =
//             error instanceof Error
//                 ? error.message
//                 : "Internal server error";

//         if (message === "Invalid showId") {
//             res.status(400).json({
//                 message,
//             });
//             return;
//         }

//         if (message === "Show not found") {
//             res.status(404).json({
//                 message,
//             });
//             return;
//         }

//         if (message === "No active seats found for this venue") {
//             res.status(404).json({
//                 message,
//             });
//             return;
//         }

//         if (message === "Show seats are already initialized for this show") {
//             res.status(409).json({
//                 message,
//             });
//             return;
//         }

//         res.status(500).json({
//             message,
//         });
//     }
// };
// export const getShowSeats = async (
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

//         const showId = req.params.showId;

//         if (!showId) {
//             res.status(400).json({
//                 message: "showId is required",
//             });
//             return;
//         }

//         const showSeats = await ShowSeat.find({
//             showId,
//         })
//             .populate("seatId", "seatNumber row column")
//             .populate("categoryId", "name")
//             .lean();

//         if (showSeats.length === 0) {
//             res.status(404).json({
//                 message: "No seats found for this show",
//             });
//             return;
//         }

//         const summary = {
//             total: showSeats.length,
//             available: showSeats.filter(
//                 (seat) => seat.status === "AVAILABLE"
//             ).length,
//             held: showSeats.filter(
//                 (seat) => seat.status === "HELD"
//             ).length,
//             booked: showSeats.filter(
//                 (seat) => seat.status === "BOOKED"
//             ).length,
//         };

//         res.status(200).json({
//             showId,
//             summary,
//             seats: showSeats,
//         });
//     } catch (error) {
//         console.error("Get show seats error:", error);

//         res.status(500).json({
//             message: "Internal server error",
//         });
//     }
// };
import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { initializeShowSeats } from "../services/showSeatService";
import ShowSeat from "../models/ShowSeat";

const getShowIdFromParams = (
    req: AuthenticatedRequest
): string | null => {
    const value = req.params.showId;

    if (Array.isArray(value)) {
        return value[0] ?? null;
    }

    return value ?? null;
};

export const initializeSeatsForShow = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        // 1. Authentication
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        // 2. Get and validate showId
        const showId = getShowIdFromParams(req);

        if (!showId) {
            res.status(400).json({
                message: "showId is required",
            });
            return;
        }

        // 3. Initialize seats for this show
        const result = await initializeShowSeats(showId);

        res.status(201).json({
            message: "Show seats initialized successfully",
            result,
        });
    } catch (error) {
        console.error("Initialize show seats error:", error);

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        switch (message) {
            case "Invalid showId":
                res.status(400).json({
                    message,
                });
                return;

            case "Show not found":
                res.status(404).json({
                    message,
                });
                return;

            case "No active seats found for this venue":
                res.status(404).json({
                    message,
                });
                return;

            case "Show seats are already initialized for this show":
                res.status(409).json({
                    message,
                });
                return;

            default:
                res.status(500).json({
                    message: "Internal server error",
                });
                return;
        }
    }
};

export const getShowSeats = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        // 1. Authentication
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        // 2. Get and validate showId
        const showId = getShowIdFromParams(req);

        if (!showId) {
            res.status(400).json({
                message: "showId is required",
            });
            return;
        }

        // 3. Get show seats
        const showSeats = await ShowSeat.find({
            showId,
        })
            .populate("seatId", "seatNumber row column")
            .populate("categoryId", "name")
            .lean();

        // 4. No inventory
        if (showSeats.length === 0) {
            res.status(404).json({
                message: "No seats found for this show",
            });
            return;
        }

        // 5. Summary
        const summary = {
            total: showSeats.length,
            available: showSeats.filter(
                (seat) => seat.status === "AVAILABLE"
            ).length,
            held: showSeats.filter(
                (seat) => seat.status === "HELD"
            ).length,
            booked: showSeats.filter(
                (seat) => seat.status === "BOOKED"
            ).length,
        };

        // 6. Return seat map data
        res.status(200).json({
            showId,
            summary,
            seats: showSeats,
        });
    } catch (error) {
        console.error("Get show seats error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};
