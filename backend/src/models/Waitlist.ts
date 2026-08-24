import mongoose, { Document, Schema } from "mongoose";

export type WaitlistStatus =
    | "WAITING"
    | "OFFERED"
    | "ACCEPTED"
    | "EXPIRED"
    | "CANCELLED";

export interface IWaitlist extends Document {
    userId: mongoose.Types.ObjectId;
    showId: mongoose.Types.ObjectId;
    categoryId: mongoose.Types.ObjectId;

    status: WaitlistStatus;

    offeredSeatId?: mongoose.Types.ObjectId;

    offerToken?: string;
    offerExpiresAt?: Date;

    acceptedAt?: Date;
    expiredAt?: Date;
    cancelledAt?: Date;

    createdAt: Date;
    updatedAt: Date;
}


const waitlistSchema = new Schema<IWaitlist>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        showId: {
            type: Schema.Types.ObjectId,
            ref: "Show",
            required: true,
            index: true,
        },

        categoryId: {
            type: Schema.Types.ObjectId,
            ref: "SeatCategory",
            required: true,
            index: true,
        },

        status: {
            type: String,
            enum: [
                "WAITING",
                "OFFERED",
                "ACCEPTED",
                "EXPIRED",
                "CANCELLED",
            ],
            default: "WAITING",
            required: true,
            index: true,
        },

        offeredSeatId: {
            type: Schema.Types.ObjectId,
            ref: "ShowSeat",
        },

        offerToken: {
            type: String,
            index: true,
        },

        offerExpiresAt: {
            type: Date,
            index: true,
        },

        acceptedAt: {
            type: Date,
        },

        expiredAt: {
            type: Date,
        },

        cancelledAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

/*
 * Prevent the same customer from joining the same
 * show/category queue multiple times while active.
 */
waitlistSchema.index(
    {
        userId: 1,
        showId: 1,
        categoryId: 1,
    },
    {
        unique: true,
    }
);

/*
 * Queue ordering:
 * oldest waiting customer first.
 */
waitlistSchema.index({
    showId: 1,
    categoryId: 1,
    status: 1,
    createdAt: 1,
});

const Waitlist = mongoose.model<IWaitlist>(
    "Waitlist",
    waitlistSchema
);

export default Waitlist;