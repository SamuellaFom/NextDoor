import { Router } from "express";
import { getAll, getUserAdmin, updateRole } from "../handlers/user";
import { getAllModeration, getModeration, updateModeration } from "../handlers/moderation";
import { createSanction, deleteSanction, getAllSanction } from "../handlers/userSanction";
import { createQuatier, updateQuatier, deleteQuatier } from "../handlers/quatier";
import { createCategoryEvent, updateCategoryEvent, deleteCategoryEvent, createCategoryService, updateCategoryService, deleteCategoryService } from "../handlers/categories";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { authorize } from "../middlewares/authenticateJWT";
import { TypeRole } from "../services/db/enums";
import { getAllEventAdmin } from "../handlers/event";
import { getAllServicesAdmin } from "../handlers/service";
import { getAllTrocsAdmin } from "../handlers/troc";
import { deleteInteraction, getInteractionStats, getUserInteractions } from "../handlers/suggestion";
export const routerAdmin = Router()

routerAdmin.get("/users", authenticateJWT, authorize([TypeRole.ADMIN]), getAll);
routerAdmin.get("/users/:id", authenticateJWT, authorize([TypeRole.ADMIN]), getUserAdmin);
routerAdmin.patch("/users/:id/role", authenticateJWT, authorize([TypeRole.ADMIN]), updateRole)

routerAdmin.get("/moderations", authenticateJWT, authorize([TypeRole.ADMIN]), getAllModeration);
routerAdmin.get("/moderations/:id", authenticateJWT, authorize([TypeRole.ADMIN]), getModeration);
routerAdmin.patch("/moderations/:id", authenticateJWT, authorize([TypeRole.ADMIN]), updateModeration)

routerAdmin.post("/sanctions", authenticateJWT, authorize([TypeRole.ADMIN]), createSanction);
routerAdmin.get("/sanctions", authenticateJWT, authorize([TypeRole.ADMIN]), getAllSanction);
routerAdmin.delete("/sanctions/:id", authenticateJWT, authorize([TypeRole.ADMIN]), deleteSanction)

routerAdmin.post("/quartiers", authenticateJWT, authorize([TypeRole.ADMIN]), createQuatier);
routerAdmin.patch("/quartiers/:id", authenticateJWT, authorize([TypeRole.ADMIN]), updateQuatier);
routerAdmin.delete("/quartiers/:id", authenticateJWT, authorize([TypeRole.ADMIN]), deleteQuatier);

routerAdmin.post("/categories/events", authenticateJWT, authorize([TypeRole.ADMIN]), createCategoryEvent);
routerAdmin.patch("/categories/:id/events", authenticateJWT, authorize([TypeRole.ADMIN]), updateCategoryEvent);
routerAdmin.delete("/categories/:id/events", authenticateJWT, authorize([TypeRole.ADMIN]), deleteCategoryEvent);

routerAdmin.post("/categories/services", authenticateJWT, authorize([TypeRole.ADMIN]), createCategoryService);
routerAdmin.patch("/categories/:id/services", authenticateJWT, authorize([TypeRole.ADMIN]), updateCategoryService);
routerAdmin.delete("/categories/:id/services", authenticateJWT, authorize([TypeRole.ADMIN]), deleteCategoryService);

routerAdmin.get("/events", authenticateJWT, authorize([TypeRole.ADMIN]), getAllEventAdmin)
routerAdmin.get("/services", authenticateJWT, authorize([TypeRole.ADMIN]), getAllServicesAdmin)
routerAdmin.get("/trocs", authenticateJWT, authorize([TypeRole.ADMIN]), getAllTrocsAdmin)

routerAdmin.get("/interactions/user/:userId", authenticateJWT, authorize([TypeRole.ADMIN]), getUserInteractions);
routerAdmin.delete("/interactions/delete", authenticateJWT, authorize([TypeRole.ADMIN]), deleteInteraction);
routerAdmin.get("/interactions/stats/:userId", authenticateJWT, authorize([TypeRole.ADMIN]), getInteractionStats);