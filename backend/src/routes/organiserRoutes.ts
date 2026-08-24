import { Router } from "express";

import {
    getEventSummary,
} from "../controllers/organiserController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.get(
    "/events/:eventId/summary",
    authMiddleware,
    authorizeRoles(
        "ORGANISER",
        "ADMIN"
    ),
    getEventSummary
);

export default router;