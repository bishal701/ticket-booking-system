// import { Router } from "express";
// import { generateSeatLayout } from "../controllers/seatController";
// import authMiddleware from "../middleware/authMiddleware";
// import { authorizeRoles } from "../middleware/roleMiddleware";

// const router = Router();

// router.post(
//     "/layout",
//     authMiddleware,
//     authorizeRoles("ADMIN"),
//     generateSeatLayout
// );

// export default router;
import { Router } from "express";
import {
    generateSeatLayout,
    getSeatCategories,
} from "../controllers/seatController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/layout",
    authMiddleware,
    authorizeRoles("ADMIN"),
    generateSeatLayout
);

router.get(
    "/categories/:venueId",
    authMiddleware,
    authorizeRoles("ADMIN", "ORGANISER", "CUSTOMER"),
    getSeatCategories
);

export default router;