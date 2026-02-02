import { Router } from "express";
import { aiChat } from "../controllers/ai.controller";

const router = Router();

// Ensure this is .post
router.post("/chat", aiChat);

export default router;
