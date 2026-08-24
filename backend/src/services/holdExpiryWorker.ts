// import { releaseExpiredHolds } from "./holdExpiryService";

// const EXPIRY_CHECK_INTERVAL_MS = 30 * 1000;

// let expiryTimer: NodeJS.Timeout | null = null;

// export const startHoldExpiryWorker = (): void => {
//     if (expiryTimer) {
//         return;
//     }

//     const run = async (): Promise<void> => {
//         try {
//             const released = await releaseExpiredHolds();

//             if (released > 0) {
//                 console.log(
//                     `Hold expiry worker released ${released} seat(s)`
//                 );
//             }
//         } catch (error) {
//             console.error(
//                 "Hold expiry worker error:",
//                 error
//             );
//         }
//     };

//     void run();

//     expiryTimer = setInterval(() => {
//         void run();
//     }, EXPIRY_CHECK_INTERVAL_MS);

//     console.log(
//         "Hold expiry worker started. Checking every 30 seconds."
//     );
// };
import { releaseExpiredHolds } from "./holdExpiryService";
import { releaseExpiredWaitlistOffers } from "./waitlistService";

const EXPIRY_CHECK_INTERVAL_MS = 30 * 1000;

let expiryTimer: NodeJS.Timeout | null = null;

export const startHoldExpiryWorker = (): void => {
    if (expiryTimer) {
        return;
    }

    const run = async (): Promise<void> => {
        try {
            // ------------------------------------------------
            // Normal seat-hold expiry
            // ------------------------------------------------

            const releasedSeats =
                await releaseExpiredHolds();

            if (releasedSeats > 0) {
                console.log(
                    `Hold expiry worker released ${releasedSeats} seat(s)`
                );
            }

            // ------------------------------------------------
            // Waitlist-offer expiry
            // ------------------------------------------------

            const releasedOffers =
                await releaseExpiredWaitlistOffers();

            if (releasedOffers > 0) {
                console.log(
                    `Waitlist expiry worker released ${releasedOffers} offer(s)`
                );
            }
        } catch (error) {
            console.error(
                "Expiry worker error:",
                error
            );
        }
    };

    // Run once immediately.
    void run();

    // Then check every 30 seconds.
    expiryTimer = setInterval(() => {
        void run();
    }, EXPIRY_CHECK_INTERVAL_MS);

    console.log(
        "Hold expiry worker started. Checking every 30 seconds."
    );
};