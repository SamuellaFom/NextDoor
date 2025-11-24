import { Router } from "express";
import { createGroupMessage, getGroupMessages } from "../handlers/groupChat";
import { authenticateJWT } from "../middlewares/authenticateJWT";

export const routerGroup= Router();

routerGroup.post("/:groupChatId/messages", authenticateJWT, createGroupMessage)
routerGroup.get("/:groupChatId/messages", authenticateJWT, getGroupMessages);