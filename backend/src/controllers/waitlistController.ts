// import { Response } from "express";

// import { AuthenticatedRequest } from "../middleware/authMiddleware";
// import Waitlist from "../models/Waitlist";
// import Show from "../models/Show";
// import SeatCategory from "../models/SeatCategory";
// import {
//     acceptWaitlistOffer,
//     getWaitlistForCategory,
// } from "../services/waitlistService";

// // ============================================================
// // JOIN WAITLIST
// // ============================================================

// export const joinWaitlistController = async (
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

//         const { showId, categoryId } = req.body;

//         if (!showId || !categoryId) {
//             res.status(400).json({
//                 message:
//                     "showId and categoryId are required",
//             });
//             return;
//         }

//         const show = await Show.findById(showId);

//         if (!show) {
//             res.status(404).json({
//                 message: "Show not found",
//             });
//             return;
//         }

//         if (!show.isActive) {
//             res.status(400).json({
//                 message: "Show is inactive",
//             });
//             return;
//         }

//         const category =
//             await SeatCategory.findById(categoryId);

//         if (!category) {
//             res.status(404).json({
//                 message: "Seat category not found",
//             });
//             return;
//         }

//         if (
//             category.venueId.toString() !==
//             show.venueId.toString()
//         ) {
//             res.status(400).json({
//                 message:
//                     "Seat category does not belong to this show's venue",
//             });
//             return;
//         }

//         const existingEntry =
//             await Waitlist.findOne({
//                 userId: req.user.userId,
//                 showId,
//                 categoryId,
//             });

//         if (existingEntry) {
//             if (
//                 existingEntry.status === "WAITING" ||
//                 existingEntry.status === "OFFERED"
//             ) {
//                 res.status(409).json({
//                     message:
//                         "You are already on this waitlist",
//                 });
//                 return;
//             }

//             await Waitlist.deleteOne({
//                 _id: existingEntry._id,
//             });
//         }

//         const entry = await Waitlist.create({
//             userId: req.user.userId,
//             showId,
//             categoryId,
//             status: "WAITING",
//         });

//         res.status(201).json({
//             message:
//                 "Joined waitlist successfully",
//             waitlist: {
//                 waitlistId:
//                     entry._id.toString(),
//                 userId:
//                     entry.userId.toString(),
//                 showId:
//                     entry.showId.toString(),
//                 categoryId:
//                     entry.categoryId.toString(),
//                 status: entry.status,
//                 joinedAt: entry.createdAt,
//             },
//         });
//     } catch (error) {
//         console.error(
//             "Join waitlist error:",
//             error
//         );

//         res.status(500).json({
//             message: "Internal server error",
//         });
//     }
// };

// // ============================================================
// // GET WAITLIST
// // ============================================================

// export const getWaitlistController = async (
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

//         const { showId, categoryId } = req.params;

//         if (!showId || !categoryId) {
//             res.status(400).json({
//                 message:
//                     "showId and categoryId are required",
//             });
//             return;
//         }

//         const entries = await getWaitlistForCategory(
//             showId,
//             categoryId
//         );

//         res.status(200).json({
//             showId,
//             categoryId,
//             count: entries.length,
//             waitlist: entries,
//         });
//     } catch (error) {
//         console.error(
//             "Get waitlist error:",
//             error
//         );

//         res.status(500).json({
//             message: "Internal server error",
//         });
//     }
// };

// // ============================================================
// // ACCEPT WAITLIST OFFER
// // ============================================================

// export const acceptWaitlistOfferController = async (
//     req: AuthenticatedRequest,
//     res: Response
// ): Promise<void> => {
//     try {
//         // Authentication
//         if (!req.user) {
//             res.status(401).json({
//                 message: "Authentication required",
//             });
//             return;
//         }

//         // Get waitlistId from URL
//         const waitlistIdParam = req.params.waitlistId;

//         // Validate waitlistId
//         if (
//             typeof waitlistIdParam !== "string" ||
//             waitlistIdParam.trim() === ""
//         ) {
//             res.status(400).json({
//                 message: "waitlistId is required",
//             });
//             return;
//         }

//         const waitlistId: string = waitlistIdParam;

//         // Get offer token from request body
//         const { offerToken } = req.body;

//         if (
//             typeof offerToken !== "string" ||
//             offerToken.trim() === ""
//         ) {
//             res.status(400).json({
//                 message: "offerToken is required",
//             });
//             return;
//         }

//         // Accept the offer
//         const result = await acceptWaitlistOffer(
//             waitlistId,
//             offerToken,
//             req.user.userId
//         );

//         res.status(200).json({
//             message:
//                 "Waitlist offer accepted successfully",
//             booking: result,
//         });
//     } catch (error) {
//         console.error(
//             "Accept waitlist offer error:",
//             error
//         );

//         const message =
//             error instanceof Error
//                 ? error.message
//                 : "Internal server error";

//         if (
//             message === "Invalid waitlistId" ||
//             message === "waitlistId is required" ||
//             message === "offerToken is required"
//         ) {
//             res.status(400).json({
//                 message,
//             });
//             return;
//         }

//         if (
//             message.includes("expired") ||
//             message.includes("unavailable") ||
//             message.includes("Invalid or unavailable")
//         ) {
//             res.status(409).json({
//                 message,
//             });
//             return;
//         }

//         if (
//             message.includes(
//                 "does not have a seat"
//             )
//         ) {
//             res.status(409).json({
//                 message,
//             });
//             return;
//         }

//         res.status(500).json({
//             message: "Internal server error",
//         });
//     }
// };
import { Response } from "express";

import { AuthenticatedRequest } from "../middleware/authMiddleware";

import {
    joinWaitlist,
    getWaitlistForCategory,
    acceptWaitlistOffer,
} from "../services/waitlistService";


// ============================================================
// JOIN WAITLIST
// POST /api/waitlist/join
// ============================================================

export const joinWaitlistController = async (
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

        const { showId, categoryId } = req.body;

        // Validate request
        if (
            typeof showId !== "string" ||
            typeof categoryId !== "string" ||
            showId.trim() === "" ||
            categoryId.trim() === ""
        ) {
            res.status(400).json({
                message:
                    "showId and categoryId are required",
            });
            return;
        }

        const result = await joinWaitlist(
            showId,
            categoryId,
            req.user.userId
        );

        res.status(201).json({
            message: "Joined waitlist successfully",
            waitlist: result,
        });
    } catch (error) {
        console.error(
            "Join waitlist error:",
            error
        );

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        if (
            message === "Invalid showId" ||
            message === "Invalid categoryId" ||
            message === "Invalid userId"
        ) {
            res.status(400).json({
                message,
            });
            return;
        }

        if (
            message === "Show not found" ||
            message === "Seat category not found"
        ) {
            res.status(404).json({
                message,
            });
            return;
        }

        if (
            message === "Show is inactive" ||
            message.includes(
                "does not belong to this show's venue"
            )
        ) {
            res.status(400).json({
                message,
            });
            return;
        }

        if (
            message ===
            "You are already on this waitlist"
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
// GET WAITLIST
// GET /api/waitlist/:showId/:categoryId
// ============================================================

export const getWaitlistController = async (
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

        const showIdParam = req.params.showId;
        const categoryIdParam = req.params.categoryId;

        // Validate route params
        if (
            typeof showIdParam !== "string" ||
            showIdParam.trim() === ""
        ) {
            res.status(400).json({
                message: "showId is required",
            });
            return;
        }

        if (
            typeof categoryIdParam !== "string" ||
            categoryIdParam.trim() === ""
        ) {
            res.status(400).json({
                message: "categoryId is required",
            });
            return;
        }

        const entries =
            await getWaitlistForCategory(
                showIdParam,
                categoryIdParam
            );

        res.status(200).json({
            showId: showIdParam,
            categoryId: categoryIdParam,
            count: entries.length,
            waitlist: entries,
        });
    } catch (error) {
        console.error(
            "Get waitlist error:",
            error
        );

        const message =
            error instanceof Error
                ? error.message
                : "Internal server error";

        if (
            message === "Invalid showId" ||
            message === "Invalid categoryId"
        ) {
            res.status(400).json({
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
// ACCEPT WAITLIST OFFER
// POST /api/waitlist/:waitlistId/accept
// ============================================================

export const acceptWaitlistOfferController =
    async (
        req: AuthenticatedRequest,
        res: Response
    ): Promise<void> => {
        try {
            // Authentication
            if (!req.user) {
                res.status(401).json({
                    message:
                        "Authentication required",
                });
                return;
            }

            // Get waitlistId from URL
            const waitlistIdParam =
                req.params.waitlistId;

            if (
                typeof waitlistIdParam !== "string" ||
                waitlistIdParam.trim() === ""
            ) {
                res.status(400).json({
                    message:
                        "waitlistId is required",
                });
                return;
            }

            const waitlistId =
                waitlistIdParam;

            // Get offerToken from body
            const offerToken =
                req.body?.offerToken;

            if (
                typeof offerToken !== "string" ||
                offerToken.trim() === ""
            ) {
                res.status(400).json({
                    message:
                        "offerToken is required",
                });
                return;
            }

            // Accept offer
            const result =
                await acceptWaitlistOffer(
                    waitlistId,
                    offerToken,
                    req.user.userId
                );

            res.status(200).json({
                message:
                    "Waitlist offer accepted successfully",
                booking: result,
            });
        } catch (error) {
            console.error(
                "Accept waitlist offer error:",
                error
            );

            const message =
                error instanceof Error
                    ? error.message
                    : "Internal server error";

            if (
                message ===
                    "Invalid waitlistId" ||
                message ===
                    "waitlistId is required" ||
                message ===
                    "offerToken is required"
            ) {
                res.status(400).json({
                    message,
                });
                return;
            }

            if (
                message ===
                    "Invalid or unavailable waitlist offer" ||
                message ===
                    "Waitlist offer has expired" ||
                message ===
                    "Waitlist offer does not have a seat" ||
                message ===
                    "Offered seat is no longer available"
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
