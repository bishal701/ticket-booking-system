import mongoose, { Document, Schema } from "mongoose";

export interface ISeatCategory extends Document {
    venueId: mongoose.Types.ObjectId;
    name: string;
    description?: string;
    defaultPrice?: number;
}

const seatCategorySchema = new Schema<ISeatCategory>(
    {
        venueId: {
            type: Schema.Types.ObjectId,
            ref: "Venue",
            required: true,
            index: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            trim: true,
        },

        defaultPrice: {
            type: Number,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

seatCategorySchema.index(
    { venueId: 1, name: 1 },
    { unique: true }
);

const SeatCategory = mongoose.model<ISeatCategory>(
    "SeatCategory",
    seatCategorySchema
);

export default SeatCategory;