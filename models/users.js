import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    about: {
      type: String,
      default: "Hey there! I’m using ChatApp",
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
    profilePic: {
      type: String,
      default: "",
    },
    presenceStatus: {
      type: String, // 'online' | 'offline' | 'busy' etc.
      default: "offline",
    },
    delivered: { 
      type: Boolean, 
      default: false },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
