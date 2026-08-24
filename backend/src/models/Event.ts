import mongoose, { Document, Schema } from "mongoose";

export type EventType = "MOVIE" | "CONCERT" | "OTHER";

export interface IEvent extends Document {
    title: string;
    description?: string;
    type: EventType;
    organiserId: mongoose.Types.ObjectId;
    isActive: boolean;

}

const eventSchema = new Schema<IEvent>(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },

        description: {
            type: String,
            trim: true,
            maxlength: 2000,
        },

        type: {
            type: String,
            enum: ["MOVIE", "CONCERT", "OTHER"],
            required: true,
        },

        organiserId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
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
eventSchema.index({
    organiserId: 1,
    createdAt: -1,
});

const Event = mongoose.model<IEvent>("Event", eventSchema);

export default Event;