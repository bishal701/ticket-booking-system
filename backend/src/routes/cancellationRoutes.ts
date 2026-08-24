import { Router } from "express";

import {
    cancelBookingController,
} from "../controllers/cancellationController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/:bookingId/cancel",
    authMiddleware,
    authorizeRoles(
        "CUSTOMER",
        "ORGANISER",
        "ADMIN"
    ),
    cancelBookingController
);

export default router;