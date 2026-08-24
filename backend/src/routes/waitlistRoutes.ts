import { Router } from "express";

import {
    joinWaitlistController,
    getWaitlistController,
    acceptWaitlistOfferController,
} from "../controllers/waitlistController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/join",
    authMiddleware,
    authorizeRoles("CUSTOMER", "ORGANISER", "ADMIN"),
    joinWaitlistController
);

router.get(
    "/:showId/:categoryId",
    authMiddleware,
    authorizeRoles("CUSTOMER", "ORGANISER", "ADMIN"),
    getWaitlistController
);
router.post(
    "/:waitlistId/accept",
    authMiddleware,
    authorizeRoles(
        "CUSTOMER",
        "ORGANISER",
        "ADMIN"
    ),
    acceptWaitlistOfferController
);

export default router;