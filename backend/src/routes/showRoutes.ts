import { Router } from "express";

import {
    createShow,
    getShows,
} from "../controllers/showController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/",
    authMiddleware,
    authorizeRoles("ORGANISER", "ADMIN"),
    createShow
);

router.get(
    "/",
    authMiddleware,
    authorizeRoles("CUSTOMER", "ORGANISER", "ADMIN"),
    getShows
);

export default router;