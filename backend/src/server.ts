import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDatabase from "./config/database";
import authRoutes from "./routes/authRoutes";
import venueRoutes from "./routes/venueRoutes";
import seatRoutes from "./routes/seatRoutes";
import eventRoutes from "./routes/eventRoutes";
import showRoutes from "./routes/showRoutes";
import showSeatRoutes from "./routes/showSeatRoutes";
import seatHoldRoutes from "./routes/seatHoldRoutes";
import { startHoldExpiryWorker } from "./services/holdExpiryWorker";
import multiSeatHoldRoutes from "./routes/multiSeatHoldRoutes";
import bookingRoutes from "./routes/bookingRoutes";
import waitlistRoutes from "./routes/waitlistRoutes";
import cancellationRoutes from "./routes/cancellationRoutes";
import organiserRoutes from "./routes/organiserRoutes";
import {
    verifyEmailConnection,
} from "./services/emailService";
import { createServer } from "http";
import {
    initializeSocket,
} from "./services/socketService";
dotenv.config();

const app = express();
const httpServer = createServer(app);

initializeSocket(httpServer);
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/venues", venueRoutes);
app.use("/api/seats", seatRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/shows", showRoutes);
app.use("/api/show-seats", showSeatRoutes);
app.use("/api/seat-holds", seatHoldRoutes);
app.use("/api/seat-holds", multiSeatHoldRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/bookings", cancellationRoutes);
app.use("/api/waitlist", waitlistRoutes);
app.use(
    "/api/organiser",
    organiserRoutes
);


app.get("/", (req, res) => {
    res.json({
        message: "Ticket Booking System API is running 🚀"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
    await connectDatabase();

    httpServer.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        // startHoldExpiryWorker();
    });
};

startServer();