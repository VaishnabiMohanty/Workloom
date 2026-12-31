import http from "http";
import { attachSocket } from "./socket.js";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import teamRoutes from "./routes/teamRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import overviewRoutes from "./routes/overviewRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";

dotenv.config();

const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "WorkLoom API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/overview", overviewRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/support", supportRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  const server = http.createServer(app);
  attachSocket(server, process.env.CLIENT_URL);

  server.listen(PORT, () => {
    console.log(`Server + Socket.io running on port ${PORT}`);
  });
});