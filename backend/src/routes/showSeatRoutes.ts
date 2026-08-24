// import { Router } from "express";

// import { initializeSeatsForShow } from "../controllers/showSeatController";
// import authMiddleware from "../middleware/authMiddleware";
// import { authorizeRoles } from "../middleware/roleMiddleware";

// const router = Router();

// router.post(
//     "/:showId/initialize",
//     authMiddleware,
//     authorizeRoles("ADMIN", "ORGANISER"),
//     initializeSeatsForShow
// );

// export default router;
import { Router } from "express";

import {
    initializeSeatsForShow,
    getShowSeats,
} from "../controllers/showSeatController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

router.post(
    "/:showId/initialize",
    authMiddleware,
    authorizeRoles("ADMIN", "ORGANISER"),
    initializeSeatsForShow
);

router.get(
    "/:showId",
    authMiddleware,
    authorizeRoles("ADMIN", "ORGANISER", "CUSTOMER"),
    getShowSeats
);

export default router;