import mongoose, { Document, Schema } from "mongoose";

export interface ISeat extends Document {
    venueId: mongoose.Types.ObjectId;
    categoryId: mongoose.Types.ObjectId;
    seatNumber: string;
    row: string;
    column: number;
    isActive: boolean;
}

const seatSchema = new Schema<ISeat>(
    {
        venueId: {
            type: Schema.Types.ObjectId,
            ref: "Venue",
            required: true,
            index: true,
        },

        categoryId: {
            type: Schema.Types.ObjectId,
            ref: "SeatCategory",
            required: true,
        },

        seatNumber: {
            type: String,
            required: true,
            trim: true,
        },

        row: {
            type: String,
            required: true,
            trim: true,
        },

        column: {
            type: Number,
            required: true,
            min: 1,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

seatSchema.index(
    { venueId: 1, seatNumber: 1 },
    { unique: true }
);

const Seat = mongoose.model<ISeat>("Seat", seatSchema);

export default Seat;