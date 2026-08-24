import { Router } from "express";
import {
    createEvent,
    getEvents,
} from "../controllers/eventController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/",
    authMiddleware,
    authorizeRoles("ORGANISER", "ADMIN"),
    createEvent
);

router.get(
    "/",
    authMiddleware,
    authorizeRoles("CUSTOMER", "ORGANISER", "ADMIN"),
    getEvents
);

export default router;
