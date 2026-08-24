// import { Router } from "express";

// import { confirmBookingController } from "../controllers/bookingController";

// import authMiddleware from "../middleware/authMiddleware";
// import { authorizeRoles } from "../middleware/roleMiddleware";

// const router = Router();

// router.post(
//     "/confirm",
//     authMiddleware,
//     authorizeRoles("CUSTOMER", "ORGANISER", "ADMIN"),
//     confirmBookingController
// );

// export default router;
import { Router } from "express";

import {
    confirmBookingController,
    getMyBookingsController,
    getBookingController,
    getBookingTicketController,
    emailBookingTicketController,
} from "../controllers/bookingController";

import authMiddleware from "../middleware/authMiddleware";
import { authorizeRoles } from "../middleware/roleMiddleware";

const router = Router();

// IMPORTANT: /my must come before /:bookingId

router.get(
    "/my",
    authMiddleware,
    authorizeRoles(
        "CUSTOMER",
        "ORGANISER",
        "ADMIN"
    ),
    getMyBookingsController
);

router.post(
    "/confirm",
    authMiddleware,
    authorizeRoles(
        "CUSTOMER",
        "ORGANISER",
        "ADMIN"
    ),
    confirmBookingController
);
router.get(
    "/:bookingId/ticket",
    authMiddleware,
    authorizeRoles(
        "CUSTOMER",
        "ORGANISER",
        "ADMIN"
    ),
    getBookingTicketController
);
router.post(
    "/:bookingId/email-ticket",
    authMiddleware,
    authorizeRoles(
        "CUSTOMER",
        "ORGANISER",
        "ADMIN"
    ),
    emailBookingTicketController
);

router.get(
    "/:bookingId",
    authMiddleware,
    authorizeRoles(
        "CUSTOMER",
        "ORGANISER",
        "ADMIN"
    ),
    getBookingController
);

export default router;