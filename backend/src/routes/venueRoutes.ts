import { Router } from "express";
import { createVenue, getVenues } from "../controllers/venueController";
import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/",
    authMiddleware,
    authorizeRoles("ADMIN"),
    createVenue
);

router.get(
    "/",
    authMiddleware,
    authorizeRoles("ADMIN", "ORGANISER", "CUSTOMER"),
    getVenues
);

export default router;
