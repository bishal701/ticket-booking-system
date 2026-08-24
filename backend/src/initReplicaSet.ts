// import mongoose from "mongoose";
// import dotenv from "dotenv";

// dotenv.config();

// const initReplicaSet = async (): Promise<void> => {
//     try {
//         const uri = process.env.MONGODB_URI;

//         if (!uri) {
//             throw new Error("MONGODB_URI is missing");
//         }

//         await mongoose.connect(uri);

//         const admin = mongoose.connection.db?.admin();

//         if (!admin) {
//             throw new Error("MongoDB admin connection unavailable");
//         }

//         const result = await admin.command({
//             replSetInitiate: {
//                 _id: "rs0",
//                 members: [
//                     {
//                         _id: 0,
//                         host: "127.0.0.1:27017",
//                     },
//                 ],
//             },
//         });

//         console.log("Replica set initialized:");
//         console.log(result);
//     } catch (error) {
//         console.error("Replica set initialization error:", error);
//     } finally {
//         await mongoose.disconnect();
//     }
// };

// initReplicaSet();
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const initReplicaSet = async (): Promise<void> => {
    const uri = "mongodb://127.0.0.1:27017/?directConnection=true";

    const client = new MongoClient(uri);

    try {
        await client.connect();

        console.log("Connected directly to MongoDB");

        const admin = client.db("admin").admin();

        const result = await admin.command({
            replSetInitiate: {
                _id: "rs0",
                members: [
                    {
                        _id: 0,
                        host: "127.0.0.1:27017",
                    },
                ],
            },
        });

        console.log("Replica set initialization result:");
        console.log(result);
    } catch (error) {
        console.error("Replica set initialization error:", error);
    } finally {
        await client.close();
    }
};

initReplicaSet();