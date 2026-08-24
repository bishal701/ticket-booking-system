import { Server } from "socket.io";
import { Server as HttpServer } from "http";

let io: Server | null = null;

export const initializeSocket = (
    httpServer: HttpServer
): Server => {
    io = new Server(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        },
    });

    io.on("connection", (socket) => {
        console.log(
            `Socket connected: ${socket.id}`
        );

        socket.on(
            "join-show",
            (showId: string) => {
                if (
                    typeof showId !== "string" ||
                    showId.trim() === ""
                ) {
                    return;
                }

                socket.join(`show:${showId}`);

                console.log(
                    `Socket ${socket.id} joined show ${showId}`
                );
            }
        );

        socket.on(
            "leave-show",
            (showId: string) => {
                if (
                    typeof showId !== "string" ||
                    showId.trim() === ""
                ) {
                    return;
                }

                socket.leave(`show:${showId}`);
            }
        );

        socket.on("disconnect", (reason) => {
            console.log(
                `Socket disconnected: ${socket.id} (${reason})`
            );
        });
    });

    console.log("Socket.IO initialized ✅");

    return io;
};

export const getSocketIO = (): Server => {
    if (!io) {
        throw new Error(
            "Socket.IO has not been initialized"
        );
    }

    return io;
};

export const emitSeatUpdate = (
    showId: string,
    seatIds: string[],
    status: string
): void => {
    if (!io) {
        console.warn(
            "Socket.IO not initialized; seat update skipped"
        );
        return;
    }

    io.to(`show:${showId}`).emit(
        "seat:update",
        {
            showId,
            seatIds,
            status,
            timestamp: new Date().toISOString(),
        }
    );
};