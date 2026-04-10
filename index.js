import express from "express";
import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import messageRoutes from "./routes/messageRoute.js";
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
  console.log("✅ User connected:", socket.id);

  socket.on("user_connected", async (userId) => {
    onlineUsers.set(userId, socket.id);
    await User.findByIdAndUpdate(userId, {
      isOnline: true,
      presenceStatus: "online",
    });
    console.log(`🟢 User ${userId} is online`);
  });

  socket.on("send_message", async (data) => {
    const { senderId, receiverId, text } = data;
    const message = await Message.create({ senderId, receiverId, text });

    const receiverSocket = onlineUsers.get(receiverId);
    if (receiverSocket) {
      message.delivered = true;
      await message.save();
      io.to(receiverSocket).emit("receive_message", message);
    }

    io.to(socket.id).emit("message_sent", message);
  });

  socket.on("message_seen", async ({ messageId, receiverId }) => {
    const message = await Message.findByIdAndUpdate(
      messageId,
      { seen: true },
      { new: true }
    );

    if (message) {
      const senderSocket = onlineUsers.get(message.senderId.toString());
      if (senderSocket) {
        io.to(senderSocket).emit("message_status_updated", {
          messageId: message._id,
          seen: true,
        });
      }
    }
  });

  socket.on("typing", ({ senderId, receiverId }) => {
    const receiverSocket = onlineUsers.get(receiverId);
    if (receiverSocket) {
      io.to(receiverSocket).emit("user_typing", senderId);
    }
  });

  socket.on("disconnect", async () => {
    for (let [userId, id] of onlineUsers.entries()) {
      if (id === socket.id) {
        onlineUsers.delete(userId);
        await User.findByIdAndUpdate(userId, {
          isOnline: false,
          presenceStatus: "offline",
          lastSeen: new Date(),
        });
        console.log(`🔴 User ${userId} went offline`);
      }
    }
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));