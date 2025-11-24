import { Router } from "express";
import { getVilles } from "../handlers/ville";

export const routerVille = Router();

routerVille.get("/", getVilles);