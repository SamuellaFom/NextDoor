import { Router } from "express";
import { getCategoriesEvents, getCategoriesServices } from "../handlers/categories";
import { authenticateJWT } from "../middlewares/authenticateJWT";

export const routerCategory = Router();

routerCategory.get("/events", authenticateJWT, getCategoriesEvents);
routerCategory.get("/services", authenticateJWT, getCategoriesServices);
