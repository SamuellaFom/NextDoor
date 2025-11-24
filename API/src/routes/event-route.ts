import { Router } from "express";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { getEvent, createEvent, updateEvent, deleteEvent, getAllEvents, participateToEvent, deleteParticipateToEvent} from "../handlers/event";
import multer from "multer";
const upload = multer({
  storage: multer.memoryStorage(),
});

export const routerEvent = Router();

routerEvent.post("/", authenticateJWT, upload.single('image'), createEvent);
routerEvent.get("/", authenticateJWT, getAllEvents);
routerEvent.get("/:id", authenticateJWT, getEvent);
routerEvent.patch("/:id", authenticateJWT, updateEvent);
routerEvent.delete("/:id", authenticateJWT, deleteEvent);

routerEvent.post("/:eventId/participate", authenticateJWT, participateToEvent);
routerEvent.delete("/:eventId/participate", authenticateJWT, deleteParticipateToEvent);

