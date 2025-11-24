import { Router } from "express";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { getService, createService, updateService, deleteService, getAllServices, createTransactionService, updateTransactionService} from "../handlers/service";

export const routerService = Router();

routerService.post("/", authenticateJWT, createService);
routerService.post("/transaction", authenticateJWT, createTransactionService);
routerService.patch("/transaction/:id", authenticateJWT, updateTransactionService);
routerService.get("/", authenticateJWT, getAllServices);
routerService.get("/:id", authenticateJWT, getService);
routerService.patch("/:id", authenticateJWT, updateService);
routerService.delete("/:id", authenticateJWT, deleteService);
