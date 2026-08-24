import mongoose from "mongoose";

const checkMongoTransactions = async (): Promise<void> => {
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
};

export default checkMongoTransactions;