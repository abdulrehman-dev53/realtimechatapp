import express from "express";
import { sendMessage, getMessages } from "../controllers/messageController.js";
import verifyToken from "../middleware/verifytoken.js";

const router = express.Router();

router.post("/", verifyToken, sendMessage);
router.get("/:userId", verifyToken, getMessages);

export default router;
