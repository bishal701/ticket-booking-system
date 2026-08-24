import mongoose, { Document, Schema } from "mongoose";

export type ShowSeatStatus = "AVAILABLE" | "HELD" | "BOOKED";

export interface IShowSeat extends Document {
    showId: mongoose.Types.ObjectId;
    seatId: mongoose.Types.ObjectId;
    categoryId: mongoose.Types.ObjectId;
    price: number;

    status: ShowSeatStatus;

    holdToken?: string;
    heldBy?: mongoose.Types.ObjectId;
    holdExpiresAt?: Date;

    bookingId?: mongoose.Types.ObjectId;
}

const showSeatSchema = new Schema<IShowSeat>(
    {
        showId: {
            type: Schema.Types.ObjectId,
            ref: "Show",
            required: true,
            index: true,
        },

        seatId: {
            type: Schema.Types.ObjectId,
            ref: "Seat",
            required: true,
            index: true,
        },

        categoryId: {
            type: Schema.Types.ObjectId,
            ref: "SeatCategory",
            required: true,
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        status: {
            type: String,
            enum: ["AVAILABLE", "HELD", "BOOKED"],
            default: "AVAILABLE",
            required: true,
            index: true,
        },

        holdToken: {
            type: String,
            index: true,
        },

        heldBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            index: true,
        },

        holdExpiresAt: {
            type: Date,
            index: true,
        },

        bookingId: {
            type: Schema.Types.ObjectId,
            ref: "Booking",
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

/*
 * A physical seat can exist only once per show.
 * This is extremely important for concurrency.
 */
showSeatSchema.index(
    { showId: 1, seatId: 1 },
    { unique: true }
);

const ShowSeat = mongoose.model<IShowSeat>(
    "ShowSeat",
    showSeatSchema
);

export default ShowSeat;