import { Router } from "express";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { updateUser, getUser, deleteUser, getInfoUser} from "../handlers/user";
import  {createUser} from "../handlers/auth";
import multer from "multer";
const upload = multer({
  storage: multer.memoryStorage(),
});

export const routerUser = Router();

routerUser.get("/:id", authenticateJWT, getUser);
routerUser.get("/", authenticateJWT, getInfoUser);

routerUser.patch("/:id", authenticateJWT, updateUser);
routerUser.delete("/:id", authenticateJWT, deleteUser);
routerUser.post("/", upload.single('avatar'), createUser);