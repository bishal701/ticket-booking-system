import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const check = async (): Promise<void> => {
    try {
        await mongoose.connect(process.env.MONGODB_URI!);

        const admin = mongoose.connection.db?.admin();

        if (!admin) {
            throw new Error("Admin connection unavailable");
        }

        const result = await admin.command({
            replSetGetStatus: 1,
        });

        console.log("Replica set:", result.set);
        console.log("State:", result.myState);
    } catch (error) {
        console.error("Replica set check error:", error);
    } finally {
        await mongoose.disconnect();
    }
};

check();