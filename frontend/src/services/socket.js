import { io } from "socket.io-client";

const socket = io(
  "https://ticket1-bju1.onrender.com",
  {
    transports: ["polling"],
    autoConnect: true,
  }
);

export const joinShow = (showId) => {
  socket.emit("join-show", showId);
};

export const leaveShow = (showId) => {
  socket.emit("leave-show", showId);
};

export const onSeatUpdate = (callback) => {
  socket.on("seat:update", callback);
};

export const offSeatUpdate = (callback) => {
  socket.off("seat:update", callback);
};

export default socket;