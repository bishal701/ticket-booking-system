import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

const testTransaction = async (): Promise<void> => {
    try {
        const mongoUri = process.env.MONGODB_URI;

        if (!mongoUri) {
            throw new Error("MONGODB_URI is missing");
        }

        await mongoose.connect(mongoUri);

        const session = await mongoose.startSession();

        try {
            session.startTransaction();

            await session.commitTransaction();

            console.log("MongoDB transactions are supported ✅");
        } catch (error) {
            console.error(
                "MongoDB transactions are NOT available:",
                error
            );
        } finally {
            await session.endSession();
        }
    } finally {
        await mongoose.disconnect();
    }
};

testTransaction();