import { Router } from "express";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { getQuatier, getQuatiers } from "../handlers/quatier";

export const routerQuatier = Router();

routerQuatier.get("/:villeId", getQuatiers);
routerQuatier.get("/:id", authenticateJWT, getQuatier)