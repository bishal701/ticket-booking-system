import mongoose, { Document, Schema } from "mongoose";

export interface IVenue extends Document {
    name: string;
    location: string;
    description?: string;
    isActive: boolean;
}

const venueSchema = new Schema<IVenue>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        location: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            trim: true,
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

const Venue = mongoose.model<IVenue>("Venue", venueSchema);

export default Venue;