// import mongoose from "mongoose";
// import { Response } from "express";

// import Show from "../models/Show";
// import Event from "../models/Event";
// import Venue from "../models/Venue";
// import SeatCategory from "../models/SeatCategory";
// import { AuthenticatedRequest } from "../middleware/authMiddleware";

// export const createShow = async (
//     req: AuthenticatedRequest,
//     res: Response
// ): Promise<void> => {
//     try {
//         const {
//             eventId,
//             venueId,
//             startAt,
//             endAt,
//             categoryPrices,
//         } = req.body;

//         // Authentication check
//         if (!req.user) {
//             res.status(401).json({
//                 message: "Authentication required",
//             });
//             return;
//         }

//         // Required fields
//         if (
//             !eventId ||
//             !venueId ||
//             !startAt ||
//             !endAt ||
//             !Array.isArray(categoryPrices)
//         ) {
//             res.status(400).json({
//                 message:
//                     "eventId, venueId, startAt, endAt and categoryPrices are required",
//             });
//             return;
//         }

//         // Validate ObjectIds
//         if (
//             !mongoose.Types.ObjectId.isValid(eventId) ||
//             !mongoose.Types.ObjectId.isValid(venueId)
//         ) {
//             res.status(400).json({
//                 message: "Invalid eventId or venueId",
//             });
//             return;
//         }

//         // Validate dates
//         const startDate = new Date(startAt);
//         const endDate = new Date(endAt);

//         if (
//             Number.isNaN(startDate.getTime()) ||
//             Number.isNaN(endDate.getTime())
//         ) {
//             res.status(400).json({
//                 message: "Invalid startAt or endAt",
//             });
//             return;
//         }

//         if (startDate >= endDate) {
//             res.status(400).json({
//                 message: "endAt must be later than startAt",
//             });
//             return;
//         }

//         // Event must exist
//         const event = await Event.findById(eventId);

//         if (!event || !event.isActive) {
//             res.status(404).json({
//                 message: "Event not found or inactive",
//             });
//             return;
//         }

//         // Organiser can only manage their own event.
//         // Admin can manage any event.
//         if (
//             req.user.role === "ORGANISER" &&
//             event.organiserId.toString() !== req.user.userId
//         ) {
//             res.status(403).json({
//                 message: "You can only create shows for your own events",
//             });
//             return;
//         }

//         // Venue must exist
//         const venue = await Venue.findById(venueId);

//         if (!venue || !venue.isActive) {
//             res.status(404).json({
//                 message: "Venue not found or inactive",
//             });
//             return;
//         }

//         // Validate category prices
//         if (categoryPrices.length === 0) {
//             res.status(400).json({
//                 message: "At least one category price is required",
//             });
//             return;
//         }

//         const categoryIds = categoryPrices.map(
//             (item: { categoryId: string }) => item.categoryId
//         );
//         console.log("SHOW REQUEST venueId:", venueId);
//         console.log("SHOW REQUEST categoryIds:", categoryIds);
//         console.log(
//             "SHOW REQUEST categoryIds types:",
//             categoryIds.map((id: unknown) => typeof id)
//         );

//         const uniqueCategoryIds = new Set(categoryIds);

//         if (uniqueCategoryIds.size !== categoryIds.length) {
//             res.status(400).json({
//                 message: "Duplicate seat categories are not allowed",
//             });
//             return;
//         }

//         for (const item of categoryPrices) {
//             if (
//                 !mongoose.Types.ObjectId.isValid(item.categoryId) ||
//                 typeof item.price !== "number" ||
//                 item.price < 0
//             ) {
//                 res.status(400).json({
//                     message: "Invalid categoryId or price",
//                 });
//                 return;
//             }
//         }

//         // Make sure all categories belong to this venue
//         // const categories = await SeatCategory.find({
//         //     _id: { $in: categoryIds },
//         //     venueId,
//         // });

//         // if (categories.length !== categoryIds.length) {
//         //     res.status(400).json({
//         //         message:
//         //             "One or more seat categories do not belong to this venue",
//         //     });
//         //     return;
//         // }
//         // Find the requested seat categories.
// // Mongoose will cast the string IDs to ObjectId automatically.
// const categories = await SeatCategory.find({
//     _id: { $in: categoryIds },
// }).select("_id venueId name");

// console.log("Requested category IDs:", categoryIds);

// console.log(
//     "Categories found:",
//     categories.map((category) => ({
//         id: category._id.toString(),
//         name: category.name,
//         venueId: category.venueId.toString(),
//     }))
// );

// if (categories.length !== categoryIds.length) {
//     const foundCategoryIds = new Set(
//         categories.map((category) => category._id.toString())
//     );

//     const missingCategoryIds = categoryIds.filter(
//         (id: string) => !foundCategoryIds.has(id)
//     );

//     res.status(400).json({
//         message: "One or more seat categories were not found",
//         missingCategoryIds,
//     });

//     return;
// }

// // Make sure every category belongs to the selected venue.
// const invalidCategories = categories.filter(
//     (category) => category.venueId.toString() !== venueId
// );

// if (invalidCategories.length > 0) {
//     res.status(400).json({
//         message: "One or more seat categories do not belong to this venue",
//         invalidCategories: invalidCategories.map((category) => ({
//             id: category._id.toString(),
//             name: category.name,
//             actualVenueId: category.venueId.toString(),
//             requestedVenueId: venueId,
//         })),
//     });

//     return;
// }
        

//         // Prevent overlapping shows in the same venue.
//         const overlappingShow = await Show.findOne({
//             venueId,
//             isActive: true,
//             startAt: { $lt: endDate },
//             endAt: { $gt: startDate },
//         });

//         if (overlappingShow) {
//             res.status(409).json({
//                 message:
//                     "This venue already has a show scheduled during that time",
//             });
//             return;
//         }

//         const show = await Show.create({
//             eventId,
//             venueId,
//             startAt: startDate,
//             endAt: endDate,
//             categoryPrices,
//             isActive: true,
//         });

//         res.status(201).json({
//             message: "Show created successfully",
//             show,
//         });
//     } catch (error) {
//         console.error("Create show error:", error);

//         res.status(500).json({
//             message: "Internal server error",
//         });
//     }
// };

// export const getShows = async (
//     req: AuthenticatedRequest,
//     res: Response
// ): Promise<void> => {
//     try {
//         const shows = await Show.find({
//             isActive: true,
//         })
//             .populate("eventId", "title type")
//             .populate("venueId", "name location")
//             .sort({ startAt: 1 });

//         res.status(200).json({
//             shows,
//         });
//     } catch (error) {
//         console.error("Get shows error:", error);

//         res.status(500).json({
//             message: "Internal server error",
//         });
//     }
// };
import mongoose from "mongoose";
import { Response } from "express";

import Show from "../models/Show";
import Event from "../models/Event";
import Venue from "../models/Venue";
import SeatCategory from "../models/SeatCategory";
import { AuthenticatedRequest } from "../middleware/authMiddleware";

interface CategoryPriceInput {
    categoryId: string;
    price: number;
}

export const createShow = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const {
            eventId,
            venueId,
            startAt,
            endAt,
            categoryPrices,
        }: {
            eventId?: string;
            venueId?: string;
            startAt?: string;
            endAt?: string;
            categoryPrices?: CategoryPriceInput[];
        } = req.body;

        // ---------------------------------------------------------
        // 1. Authentication
        // ---------------------------------------------------------
        if (!req.user) {
            res.status(401).json({
                message: "Authentication required",
            });
            return;
        }

        // ---------------------------------------------------------
        // 2. Required fields
        // ---------------------------------------------------------
        if (
            !eventId ||
            !venueId ||
            !startAt ||
            !endAt ||
            !Array.isArray(categoryPrices)
        ) {
            res.status(400).json({
                message:
                    "eventId, venueId, startAt, endAt and categoryPrices are required",
            });
            return;
        }

        if (categoryPrices.length === 0) {
            res.status(400).json({
                message: "At least one category price is required",
            });
            return;
        }

        // ---------------------------------------------------------
        // 3. Validate ObjectIds
        // ---------------------------------------------------------
        if (!mongoose.Types.ObjectId.isValid(eventId)) {
            res.status(400).json({
                message: "Invalid eventId",
            });
            return;
        }

        if (!mongoose.Types.ObjectId.isValid(venueId)) {
            res.status(400).json({
                message: "Invalid venueId",
            });
            return;
        }

        // ---------------------------------------------------------
        // 4. Validate dates
        // ---------------------------------------------------------
        const startDate = new Date(startAt);
        const endDate = new Date(endAt);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime())
        ) {
            res.status(400).json({
                message: "Invalid startAt or endAt",
            });
            return;
        }

        if (startDate >= endDate) {
            res.status(400).json({
                message: "endAt must be later than startAt",
            });
            return;
        }

        // ---------------------------------------------------------
        // 5. Find event
        // ---------------------------------------------------------
        const event = await Event.findById(eventId);

        if (!event) {
            res.status(404).json({
                message: "Event not found",
            });
            return;
        }

        if (!event.isActive) {
            res.status(400).json({
                message: "Event is inactive",
            });
            return;
        }

        // ---------------------------------------------------------
        // 6. Check event ownership
        // ADMIN can manage any event.
        // ORGANISER can manage only their own event.
        // ---------------------------------------------------------
        if (
            req.user.role === "ORGANISER" &&
            event.organiserId.toString() !== req.user.userId
        ) {
            res.status(403).json({
                message: "You can only create shows for your own events",
            });
            return;
        }

        // ---------------------------------------------------------
        // 7. Find venue
        // ---------------------------------------------------------
        const venue = await Venue.findById(venueId);

        if (!venue) {
            res.status(404).json({
                message: "Venue not found",
            });
            return;
        }

        if (!venue.isActive) {
            res.status(400).json({
                message: "Venue is inactive",
            });
            return;
        }

        // ---------------------------------------------------------
        // 8. Validate categoryPrices format
        // ---------------------------------------------------------
        for (const item of categoryPrices) {
            if (!item.categoryId) {
                res.status(400).json({
                    message: "Every category price must have a categoryId",
                });
                return;
            }

            if (!mongoose.Types.ObjectId.isValid(item.categoryId)) {
                res.status(400).json({
                    message: `Invalid categoryId: ${item.categoryId}`,
                });
                return;
            }

            if (
                typeof item.price !== "number" ||
                !Number.isFinite(item.price) ||
                item.price < 0
            ) {
                res.status(400).json({
                    message: `Invalid price for category ${item.categoryId}`,
                });
                return;
            }
        }

        // ---------------------------------------------------------
        // 9. Prevent duplicate category IDs
        // ---------------------------------------------------------
        const categoryIds = categoryPrices.map(
            (item) => item.categoryId
        );

        const uniqueCategoryIds = new Set(categoryIds);

        if (uniqueCategoryIds.size !== categoryIds.length) {
            res.status(400).json({
                message: "Duplicate seat categories are not allowed",
            });
            return;
        }

        // ---------------------------------------------------------
        // 10. Validate each category individually
        //
        // We intentionally use findById() instead of an $in query.
        // This makes the venue/category relationship explicit and
        // avoids the lookup problem we were debugging.
        // ---------------------------------------------------------
        const validatedCategories = [];

        for (const item of categoryPrices) {
            const category = await SeatCategory.findById(item.categoryId);

            if (!category) {
                res.status(404).json({
                    message: `Seat category not found: ${item.categoryId}`,
                });
                return;
            }

            const categoryVenueId = category.venueId.toString();

            if (categoryVenueId !== venueId) {
                res.status(400).json({
                    message: "Seat category does not belong to this venue",
                    category: {
                        id: category._id.toString(),
                        name: category.name,
                        categoryVenueId,
                        requestedVenueId: venueId,
                    },
                });
                return;
            }

            validatedCategories.push({
                categoryId: category._id,
                price: item.price,
            });
        }

        // ---------------------------------------------------------
        // 11. Prevent overlapping shows in the same venue
        //
        // Existing:
        //        |---------|
        //
        // New:
        //   |---------|
        //
        // If they overlap, reject.
        // ---------------------------------------------------------
        const overlappingShow = await Show.findOne({
            venueId: new mongoose.Types.ObjectId(venueId),
            isActive: true,
            startAt: { $lt: endDate },
            endAt: { $gt: startDate },
        });

        if (overlappingShow) {
            res.status(409).json({
                message:
                    "This venue already has a show scheduled during that time",
                conflictingShowId: overlappingShow._id,
            });
            return;
        }

        // ---------------------------------------------------------
        // 12. Create show
        // ---------------------------------------------------------
        const show = await Show.create({
            eventId: new mongoose.Types.ObjectId(eventId),
            venueId: new mongoose.Types.ObjectId(venueId),
            startAt: startDate,
            endAt: endDate,
            categoryPrices: validatedCategories,
            isActive: true,
        });

        // ---------------------------------------------------------
        // 13. Response
        // ---------------------------------------------------------
        res.status(201).json({
            message: "Show created successfully",
            show,
        });
    } catch (error) {
        console.error("Create show error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};

export const getShows = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const shows = await Show.find({
            isActive: true,
        })
            .populate("eventId", "title type description")
            .populate("venueId", "name location")
            .sort({ startAt: 1 });

        res.status(200).json({
            count: shows.length,
            shows,
        });
    } catch (error) {
        console.error("Get shows error:", error);

        res.status(500).json({
            message: "Internal server error",
        });
    }
};