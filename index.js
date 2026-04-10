// index.js - REPLACE with this
import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import messageRoutes from "./routes/messageRoutes.js";
import Message from "./models/messagemodel.js";
import User from "./models/users.js";

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Chat App Backend Running..."));

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

const io = new Server(server, { cors: { origin: "*" } });
const onlineUsers = new Map();

io.on("connection", (socket) => {
  // ... tumhara existing socket code same rahega
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));