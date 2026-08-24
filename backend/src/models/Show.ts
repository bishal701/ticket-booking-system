// import mongoose, { Document, Schema } from "mongoose";

// export interface IShow extends Document {
//     eventId: mongoose.Types.ObjectId;
//     venueId: mongoose.Types.ObjectId;
//     showDate: Date;
//     startTime: Date;
//     endTime?: Date;
//     categoryPrices: {
//         categoryId: mongoose.Types.ObjectId;
//         price: number;
//     }[];
//     isActive: boolean;
// }

// const showSchema = new Schema<IShow>(
//     {
//         eventId: {
//             type: Schema.Types.ObjectId,
//             ref: "Event",
//             required: true,
//             index: true,
//         },

//         venueId: {
//             type: Schema.Types.ObjectId,
//             ref: "Venue",
//             required: true,
//             index: true,
//         },

//         showDate: {
//             type: Date,
//             required: true,
//         },

//         startTime: {
//             type: Date,
//             required: true,
//         },

//         endTime: {
//             type: Date,
//         },

//         categoryPrices: [
//             {
//                 categoryId: {
//                     type: Schema.Types.ObjectId,
//                     ref: "SeatCategory",
//                     required: true,
//                 },

//                 price: {
//                     type: Number,
//                     required: true,
//                     min: 0,
//                 },
//             },
//         ],

//         isActive: {
//             type: Boolean,
//             default: true,
//         },
//     },
//     {
//         timestamps: true,
//     }
// );

// showSchema.index({
//     venueId: 1,
//     startTime: 1,
// });

// const Show = mongoose.model<IShow>("Show", showSchema);

// export default Show;
import mongoose, { Document, Schema } from "mongoose";

export interface ICategoryPrice {
    categoryId: mongoose.Types.ObjectId;
    price: number;
}

export interface IShow extends Document {
    eventId: mongoose.Types.ObjectId;
    venueId: mongoose.Types.ObjectId;
    startAt: Date;
    endAt: Date;
    categoryPrices: ICategoryPrice[];
    isActive: boolean;
}

const categoryPriceSchema = new Schema<ICategoryPrice>(
    {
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

const showSchema = new Schema<IShow>(
    {
        eventId: {
            type: Schema.Types.ObjectId,
            ref: "Event",
            required: true,
            index: true,
        },

        venueId: {
            type: Schema.Types.ObjectId,
            ref: "Venue",
            required: true,
            index: true,
        },

        startAt: {
            type: Date,
            required: true,
            index: true,
        },

        endAt: {
            type: Date,
            required: true,
        },

        categoryPrices: {
            type: [categoryPriceSchema],
            required: true,
            validate: {
                validator: (prices: ICategoryPrice[]) => prices.length > 0,
                message: "At least one category price is required",
            },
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

showSchema.index({
    venueId: 1,
    startAt: 1,
});

const Show = mongoose.model<IShow>("Show", showSchema);

export default Show;
