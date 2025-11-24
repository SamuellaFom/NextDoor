import { Router } from "express";
import { authenticateJWT } from "../middlewares/authenticateJWT";
import { createArticle, createComment, deleteComment, getArticle, listArticles, listMyArticles, updateArticle, updateComment } from "../handlers/journal";
import multer from "multer";
const upload = multer({
  storage: multer.memoryStorage(),
});

export const routerJournal = Router();

routerJournal.post("/", authenticateJWT, upload.single('image'), createArticle);
routerJournal.get("/articles", authenticateJWT, listArticles);
routerJournal.get("/mine", authenticateJWT, listMyArticles);
routerJournal.get("/:id", authenticateJWT, getArticle);
routerJournal.patch("/:id", authenticateJWT, updateArticle);
routerJournal.post("/:id/comments", authenticateJWT, createComment);
routerJournal.patch("/:articleId/comments/:commentId", authenticateJWT, updateComment);
routerJournal.delete("/:articleId/comments/:commentId", authenticateJWT, deleteComment
);

