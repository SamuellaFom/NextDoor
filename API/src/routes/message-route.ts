import { Router } from "express";
import { createMessage, getMessages, getUsersListMessages } from "../handlers/message";
import { authenticateJWT } from "../middlewares/authenticateJWT";

export const routerMessage = Router();

routerMessage.post("/", authenticateJWT, createMessage);
routerMessage.get("/conversation/:userId", authenticateJWT, getMessages)
routerMessage.get("/list/", authenticateJWT, getUsersListMessages);