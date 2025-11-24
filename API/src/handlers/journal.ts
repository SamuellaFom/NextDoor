import { Request, Response } from "express";
import { CommentSubdoc, JournalArticle } from "../services/db/models/mongo/journal";

import {
  CreateArticleValidation,
  GetArticleValidation,
  UpdateArticleValidation,
  CreateCommentValidation,
  UpdateCommentValidation,
  DeleteCommentValidation,
  PaginationValidation
} from "../services/validators/ journal-validator";
import mongoose, { Types } from "mongoose";
import { generateValidationErrorMessage } from "../services/validators";
import { TypeRole } from "../services/db/enums";
import { pullComment, pushComment } from "../services/assets/comment-counter";
import { uploadFile } from "../services/files/s3Service";
import moderationVerification from "../services/assets/moderations/openAITools";
import { Moderation } from "../services/db/models/pg/models/moderation";
import { AppDataSource } from "../services/db/postgresClient";

export async function createArticle(req: Request, res: Response) {/**
 /**
 * @swagger
 * /journal:
 *   post:
 *     summary: Créer un nouvel article dans le journal de quartier
 *     description: Permet à un utilisateur connecté de publier un article
 *     tags:
 *       - Journal
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *             required:
 *               - title
 *               - content
 *     responses:
 *       201:
 *         description: Article créé avec succès
 *       400:
 *         description: Requête invalide
 *       500:
 *         description: Erreur interne du serveur
 */

  try {
    const validation = CreateArticleValidation.validate({
      userId: res.locals.user.userId,
      ...req.body,
    });
    if (validation.error) {
      res.status(400).json({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return
    }

    const { title, content, userId } = validation.value;
    let imageUrl;

    if (req.file) {
      imageUrl = await uploadFile({ file: req.file, folder: "NextDoor/journals" });
    }

    const article = await JournalArticle.create({
      title,
      content,
      image: imageUrl,
      authorId: userId,
    });

    res.status(201).json({ success: true, data: article });
    return;
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Internal server error" });
    return;
  }
}

export async function listMyArticles(req: Request, res: Response) {
  /**
   * @swagger
   * /journal/mine:
   *   get:
   *     summary: Lister les articles publiés par l’utilisateur connecté
   *     description: Renvoie une liste paginée de vos propres articles (status = published ou hidden)
   *     tags: [Journal]
   *     security:
   *       - bearerAuth: []                      # JWT requis
   *     parameters:
   *       - in: query
   *         name: page
   *         schema: { type: integer, default: 1 }
   *         description: Numéro de page
   *       - in: query
   *         name: limit
   *         schema: { type: integer, default: 10 }
   *         description: Nombre d’éléments par page (max 100)
   *     responses:
   *       200: { description: Liste paginée }
   *       400: { description: Requête invalide }
   *       500: { description: Erreur interne }
   */

  try {
    const validation = PaginationValidation.validate(req.query);
    if (validation.error) {
      res.status(400).json({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return;
    }

    const { page = 1, limit = 10 } = validation.value as { page: number; limit: number };
    const skip = (page - 1) * limit;
    const userId = res.locals.user.userId;

    const filter = { authorId: userId };
    const [articles, total] = await Promise.all([
      JournalArticle.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      JournalArticle.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: articles,
      meta: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    });

  } catch (err) {
    console.error("Error listing my articles:", (err as Error).message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}

export async function listArticles(req: Request, res: Response) {
  /**
   * @swagger
   * /journal/articles:
   *   get:
   *     summary: Lister les articles publics
   *     description: Retourne les articles dont le statut est **published** (pagination page/limit).
   *     tags: [Journal]
   *     parameters:
   *       - in: query
   *         name: page
   *         schema: { type: integer, default: 1 }
   *       - in: query
   *         name: limit
   *         schema: { type: integer, default: 10 }
   *     responses:
   *       200: { description: Liste paginée }
   *       400: { description: Requête invalide }
   *       500: { description: Erreur interne }
   */
  try {
    const validation = PaginationValidation.validate(req.query);
    if (validation.error) {
      res.status(400).json({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return;
    }
    const { page, limit } = validation.value as { page: number; limit: number };
    const skip = (page - 1) * limit;

    const filter = { status: "published" };
    const [articles, total] = await Promise.all([
      JournalArticle.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      JournalArticle.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: articles,
      meta: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (err) {
    console.error("Error listing articles:", (err as Error).message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}

export async function getArticle(req: Request, res: Response) {
  /**
   * @swagger
   * /journal/{id}:
   *   get:
   *     summary: Récupérer un article par ID
   *     description: Retourne les informations d’un article du journal
   *     tags:
   *       - Journal
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant MongoDB de l'article
   *         schema:
   *           type: string
   *           example: "665c82b4a29e3b6ef4907a91"
   *     responses:
   *       200:
   *         description: Article récupéré avec succès
   *       400:
   *         description: Requête invalide (ID incorrect)
   *       404:
   *         description: Article non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetArticleValidation.validate(req.params);
    if (validation.error) {
      res.status(400).json({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return;
    }

    const { id } = validation.value;
    const article = await JournalArticle.findById(id).lean();

    if (!article) {
      res.status(404).json({
        success: false,
        message: `Article ${id} not found`,
      });
      return;
    }

    res.status(200).json({ success: true, data: article });
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error fetching article:", error.message);
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}

export async function updateArticle(req: Request, res: Response) {
  /**
   * @swagger
   * /journal/{id}:
   *   patch:
   *     summary: Mettre à jour un article du journal
   *     description: Modifie le titre, le contenu, les images ou le statut d’un article existant
   *     tags:
   *       - Journal
   *     security:
   *       - bearerAuth: []                # JWT requis
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant MongoDB de l’article à mettre à jour
   *         schema:
   *           type: string
   *           example: "665c82b4a29e3b6ef4907a91"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               title:
   *                 type: string
   *                 example: "Titre mis à jour"
   *               content:
   *                 type: string
   *                 example: "Contenu de l’article mis à jour…"
   *               images:
   *                 type: array
   *                 description: Liste d’URLs d’images
   *                 items:
   *                   type: string
   *                   example: "https://exemple.com/photo2.jpg"
   *               status:
   *                 type: string
   *                 enum: [published, hidden]
   *                 example: "hidden"
   *     responses:
   *       200:
   *         description: Article mis à jour avec succès
   *       400:
   *         description: Requête invalide (données manquantes ou incorrectes)
   *       404:
   *         description: Article non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = UpdateArticleValidation.validate({ ...req.params, ...req.body });
    if (validation.error) {
      res.status(400).json({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return;
    }

    const { id, ...updates } = validation.value;
    const articleToEdit = await JournalArticle.findById(id).lean();
    if (!articleToEdit) {
      res.status(404).json({ success: false, message: `Article ${id} not found` });
      return;
    }

    if (articleToEdit.authorId !== res.locals.user.userId) {
      res.status(403).json({ success: false, message: "Forbidden: you are not the author of this article" });
      return;
    }

    const article = await JournalArticle.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).lean();

    res.status(200).json({ success: true, data: article });
  } catch (error) {
    console.error("Error updating article:", (error as Error).message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}

export async function createComment(req: Request, res: Response) {
  /**
   * @swagger
   * /journal/{id}/comments:
   *   post:
   *     summary: Ajouter un commentaire à un article
   *     description: Un utilisateur connecté publie un commentaire sous un article du journal.
   *     tags:
   *       - Journal
   *     security:
   *       - bearerAuth: []            
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant MongoDB de l’article concerné
   *         schema:
   *           type: string
   *           example: "665c82b4a29e3b6ef4907a91"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               content:
   *                 type: string
   *                 example: "Super initiative ! Merci pour l’info"
   *             required:
   *               - content
   *     responses:
   *       201:
   *         description: Commentaire créé
   *       400:
   *         description: Requête invalide
   *       404:
   *         description: Article non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = CreateCommentValidation.validate({
      content: req.body.content,
      userId: res.locals.user.userId,
    });
    if (validation.error) {
      res.status(400).json({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return;
    }
    const { content, userId } = validation.value;
    const { id: articleId } = req.params;

    const article = await JournalArticle.findById(articleId);
    if (!article) {
      res.status(404).json({ success: false, message: `Article ${articleId} not found` });
      return;
    }

    const resultModeration = await moderationVerification(content);
    if (resultModeration.flagged) {
      const moderationRepository = AppDataSource.getRepository(Moderation);
      await moderationRepository.save({
        userSignale: { id: userId },
        raison: "Contenu inapproprié détecté",
      });
      res.status(400).send({ success: false, message: "Contenu inapproprié détecté" })
      return;
    }

    const newComment = {
      _id: new mongoose.Types.ObjectId(),
      authorId: userId,
      content,
      status: "published",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await pushComment(articleId, newComment);

    if (result.matchedCount === 0) {
      res.status(404).json({
        success: false,
        message: `Article ${articleId} not found`,
      });
      return;
    }

    res.status(201).json({ success: true, data: newComment });
  } catch (error) {
    if (error instanceof Error) {
      console.error("Error creating comment:", error.message);
    }
    res.status(500).json({ success: false, message: "Internal server error" });
  }
}

export async function updateComment(req: Request, res: Response): Promise<void> {
  /**
   * @swagger
   * /journal/{articleId}/comments/{commentId}:
   *   patch:
   *     summary: Mettre à jour un commentaire
   *     description:
   *       L’auteur peut modifier le **contenu** de son commentaire.
   *       Un **ADMIN** peut en plus changer le *status* (`published` / `hidden`).
   *     tags: [Journal]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - name: articleId
   *         in: path
   *         required: true
   *         schema: { type: string }
   *       - name: commentId
   *         in: path
   *         required: true
   *         schema: { type: string }
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               content: { type: string, example: "Texte corrigé…" }
   *               status:
   *                 type: string
   *                 enum: [published, hidden]
   *                 example: hidden
   *     responses:
   *       200: { description: Commentaire mis à jour }
   *       400: { description: Requête invalide }
   *       403: { description: Forbidden }
   *       404: { description: Article ou commentaire introuvable }
   */
  try {
    const validation = UpdateCommentValidation.validate({
      commentId: req.params.commentId,
      content: req.body.content,
      status: req.body.status,
    });
    if (validation.error) {
      res.status(400).json({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return;
    }
    const { commentId, content, status } = validation.value;
    const { articleId } = req.params;
    const user = res.locals.user;

    const article = await JournalArticle.findById(articleId);
    if (!article) {
      res.status(404).json({ success: false, message: "Article introuvable" });
      return;
    }

    const comment = article.comments.id(commentId);
    if (!comment) {
      res.status(404).json({ success: false, message: "Commentaire introuvable" });
      return;
    }

    const isAuthor = comment.authorId === user.userId;
    const isAdmin = user.role === TypeRole.ADMIN;
    if (!isAuthor && !isAdmin) {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }

    if (content) comment.content = content;
    if (status && isAdmin) comment.status = status;
    comment.updatedAt = new Date();

    await article.save();

    res.status(200).json({ success: true, data: comment });
    return;
  } catch (err) {
    console.error("updateComment:", (err as Error).message);
    res.status(500).json({ success: false, message: "Internal server error" });
    return;
  }
}

export async function deleteComment(req: Request, res: Response): Promise<void> {
  /**
   * @swagger
   * /journal/{articleId}/comments/{commentId}:
   *   delete:
   *     summary: Supprimer un commentaire
   *     description: L’auteur peut supprimer son propre commentaire ; un ADMIN peut supprimer n’importe lequel.
   *     tags: [Journal]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - name: articleId
   *         in: path
   *         required: true
   *         schema: { type: string }
   *       - name: commentId
   *         in: path
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200: { description: Commentaire supprimé }
   *       403: { description: Forbidden }
   *       404: { description: Article ou commentaire introuvable }
   */

  try {
    const { articleId, commentId } = req.params;

    if (!Types.ObjectId.isValid(articleId) || !Types.ObjectId.isValid(commentId)) {
      res.status(400).json({ success: false, message: "IDs invalides" });
      return;
    }

    const user = res.locals.user;

    const article = await JournalArticle.findById(articleId);
    if (!article) {
      res.status(404).json({ success: false, message: "Article introuvable" });
      return;
    }

    const comment = article.comments.id(commentId) as CommentSubdoc | null;
    if (!comment) {
      res.status(404).json({ success: false, message: "Commentaire introuvable" });
      return;
    }

    const isAuthor = comment.authorId === user.userId;
    const isAdmin = user.role === TypeRole.ADMIN;
    if (!isAuthor && !isAdmin) {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }

    await pullComment(articleId, commentId);

    res.status(200).json({ success: true, message: "Commentaire supprimé" });
    return;
  } catch (err) {
    console.error("deleteComment:", (err as Error).message);
    res.status(500).json({ success: false, message: "Internal server error" });
    return;
  }
}

