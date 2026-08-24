import { Router } from "express";

import { holdSeatController } from "../controllers/seatHoldController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/hold",
    authMiddleware,
    authorizeRoles("CUSTOMER", "ORGANISER", "ADMIN"),
    holdSeatController
);

export default router;