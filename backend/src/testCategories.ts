import dotenv from "dotenv";
import mongoose from "mongoose";
import SeatCategory from "./models/SeatCategory";

dotenv.config();

const testCategories = async (): Promise<void> => {
    try {
        const mongoUri = process.env.MONGODB_URI;

        if (!mongoUri) {
            throw new Error("MONGODB_URI is missing");
        }

        await mongoose.connect(mongoUri);

        console.log("Database:", mongoose.connection.name);

        const count = await SeatCategory.countDocuments();

        console.log("Seat category count:", count);

        const categories = await SeatCategory.find({}).lean();

        console.log("Categories found by backend:");

        for (const category of categories) {
            console.log({
                id: category._id.toString(),
                name: category.name,
                venueId: category.venueId.toString(),
            });
        }
    } catch (error) {
        console.error("TEST ERROR:", error);
    } finally {
        await mongoose.disconnect();
    }
};

testCategories();