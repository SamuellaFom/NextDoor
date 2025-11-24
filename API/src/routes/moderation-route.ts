import { Router } from "express";
import { createModeration } from "../handlers/moderation";
import { authenticateJWT } from "../middlewares/authenticateJWT";

export const routerModeration = Router()

routerModeration.post("/report", authenticateJWT, createModeration)