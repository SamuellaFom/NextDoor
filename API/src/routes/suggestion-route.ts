import express = require('express');
import { getSuggestions } from "../handlers/suggestion";
import { authenticateJWT } from "../middlewares/authenticateJWT";

export const routerSuggestion = express.Router();

routerSuggestion.get("/", authenticateJWT, getSuggestions);