import { Router } from "express";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { getTroc, createTroc, updateTroc, deleteTroc, getAllTrocs, createTransactionTroc, updateTransactionTroc } from "../handlers/troc";

export const routerTroc = Router();

routerTroc.post("/", authenticateJWT, createTroc);
routerTroc.post("/transaction", authenticateJWT, createTransactionTroc);
routerTroc.patch("/transaction/:id", authenticateJWT, updateTransactionTroc);
routerTroc.get("/", authenticateJWT, getAllTrocs);
routerTroc.get("/:id", authenticateJWT, getTroc);
routerTroc.patch("/:id", authenticateJWT, updateTroc);
routerTroc.delete("/:id", authenticateJWT, deleteTroc);