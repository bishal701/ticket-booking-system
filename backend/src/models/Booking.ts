import mongoose, { Document, Schema } from "mongoose";

export type BookingStatus =
    | "CONFIRMED"
    | "CANCELLED";

export interface IBooking extends Document {
    bookingReference: string;
    userId: mongoose.Types.ObjectId;
    showId: mongoose.Types.ObjectId;

    seats: {
        seatId: mongoose.Types.ObjectId;
        showSeatId: mongoose.Types.ObjectId;
        seatNumber: string;
        categoryId: mongoose.Types.ObjectId;
        price: number;
    }[];

    totalAmount: number;
    status: BookingStatus;

    bookedAt: Date;
    cancelledAt?: Date;
}

const bookingSeatSchema = new Schema(
    {
        seatId: {
            type: Schema.Types.ObjectId,
            ref: "Seat",
            required: true,
        },

        showSeatId: {
            type: Schema.Types.ObjectId,
            ref: "ShowSeat",
            required: true,
        },

        seatNumber: {
            type: String,
            required: true,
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
    },
    {
        _id: false,
    }
);

const bookingSchema = new Schema<IBooking>(
    {
        bookingReference: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },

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

        seats: {
            type: [bookingSeatSchema],
            required: true,
            validate: {
                validator: (value: unknown[]) => value.length > 0,
                message: "Booking must contain at least one seat",
            },
        },

        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },

        status: {
            type: String,
            enum: ["CONFIRMED", "CANCELLED"],
            default: "CONFIRMED",
            index: true,
        },

        bookedAt: {
            type: Date,
            default: Date.now,
        },

        cancelledAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

bookingSchema.index({
    userId: 1,
    createdAt: -1,
});

bookingSchema.index({
    showId: 1,
    status: 1,
});

const Booking = mongoose.model<IBooking>(
    "Booking",
    bookingSchema
);

export default Booking;