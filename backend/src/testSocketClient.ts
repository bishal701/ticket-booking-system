import { io } from "socket.io-client";

const SHOW_ID =
    "6a8b44ddf20a0c69af04a63b";

const socket = io(
    "http://localhost:5000",
    {
        transports: [ "polling"],
    }
);

socket.on("connect", () => {
    console.log(
        "Socket connected ✅:",
        socket.id
    );

    socket.emit(
        "join-show",
        SHOW_ID
    );

    console.log(
        `Joined show: ${SHOW_ID}`
    );
});

socket.on(
    "seat:update",
    (data) => {
        console.log(
            "REAL-TIME SEAT UPDATE 🔥"
        );

        console.log(
            JSON.stringify(
                data,
                null,
                2
            )
        );
    }
);

socket.on(
    "disconnect",
    (reason) => {
        console.log(
            "Socket disconnected:",
            reason
        );
    }
);

socket.on(
    "connect_error",
    (error) => {
        console.error(
            "Socket connection error:",
            error.message
        );
    }
);