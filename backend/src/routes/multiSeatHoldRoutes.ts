import { Router } from "express";

import { holdMultipleSeatsController } from "../controllers/multiSeatHoldController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/multi",
    authMiddleware,
    authorizeRoles("CUSTOMER", "ORGANISER", "ADMIN"),
    holdMultipleSeatsController
);

export default router;