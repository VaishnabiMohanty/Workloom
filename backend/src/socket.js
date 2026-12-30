import { Server } from "socket.io";

export function attachSocket(httpServer, allowedOrigin) {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigin || "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    socket.on("join_team", (teamId) => {
      if (teamId) socket.join(`team:${teamId}`);
    });

    socket.on("leave_team", (teamId) => {
      if (teamId) socket.leave(`team:${teamId}`);
    });

    socket.on("send_message", ({ teamId, message }) => {
      if (!teamId || !message) return;
      socket.to(`team:${teamId}`).emit("receive_message", message);
    });

    socket.on("typing", ({ teamId, userName }) => {
      if (!teamId || !userName) return;
      socket.to(`team:${teamId}`).emit("user_typing", { userName });
    });
  });

  return io;
}