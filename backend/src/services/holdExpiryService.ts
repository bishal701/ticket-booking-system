import ShowSeat from "../models/ShowSeat";

export const releaseExpiredHolds = async (): Promise<number> => {
    const now = new Date();

    const result = await ShowSeat.updateMany(
        {
            status: "HELD",
            holdExpiresAt: {
                $lte: now,
            },
        },
        {
            $set: {
                status: "AVAILABLE",
            },
            $unset: {
                heldBy: "",
                holdToken: "",
                holdExpiresAt: "",
            },
        }
    );

    return result.modifiedCount;
};