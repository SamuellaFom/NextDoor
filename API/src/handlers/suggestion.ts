import { Request, Response } from 'express';
import { InteractionService } from "./interaction";
import { InteractionType } from "../services/db/enums";

export async function getSuggestions(req: Request, res: Response) {
  /**
   * @swagger
   * /suggestions/suggestion:
   *   get:
   *     summary: Obtenir des suggestions d’utilisateurs
   *     description: |
   *       Retourne jusqu’à 10 utilisateurs que l’utilisateur connecté **ne connaît pas encore**
   *       mais qui ont déjà interagi (via le même type d’interaction) avec les mêmes personnes que lui.
   *
   *       Le type d’interaction est passé dans la query‑string :
   *
   *       - **MESSAGE**        → personnes qui ont échangé des messages
   *       - **TROC**           → personnes ayant fait des trocs similaires
   *       - **AIDE**           → personnes ayant rendu service aux mêmes personnes
   *       - **PARTICIPATION**  → personnes ayant participé aux mêmes événements
   *
   *     tags:
   *       - Suggestion
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: type
   *         required: true
   *         description: Type d’interaction sur lequel baser la suggestion
   *         schema:
   *           type: string
   *           enum: [MESSAGE, TROC, AIDE, PARTICIPATION]
   *         example: MESSAGE
   *     responses:
   *       200:
   *         description: Suggestions récupérées avec succès
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: string
   *                         format: uuid
   *                         example: "fefaffbd-81c6-4b19-92a0-01f7d9c6a2bb"
   *                       nom:
   *                         type: string
   *                         example: "Dupont"
   *                       prenom:
   *                         type: string
   *                         example: "Claire"
   *                       avatar:
   *                         type: string
   *                         nullable: true
   *                         example: "https://cdn.site.com/avatar.jpg"
   *       400:
   *         description: Type d’interaction invalide
   *       401:
   *         description: Non autorisé (JWT manquant ou invalide)
   *       500:
   *         description: Erreur interne du serveur
   */

  const userId = res.locals.user.userId;

  try {
    const suggestions = await InteractionService.getGlobalSuggestions(userId);
    res.status(200).json({ success: true, data: suggestions });
  } catch (error) {
    console.error("Erreur lors des suggestions :", error);
    res.status(500).json({ success: false, message: "Erreur lors de la récupération des suggestions." });
  }
}

export async function getUserInteractions(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/interactions/user/{userId}:
   *   get:
   *     summary: Récupère toutes les interactions sortantes d’un utilisateur
   *     tags:
   *       - Administration
   *     parameters:
   *       - in: path
   *         name: userId
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: ID de l’utilisateur
   *     responses:
   *       200:
   *         description: Interactions récupérées avec succès
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       type:
   *                         type: string
   *                         example: "MESSAGE"
   *                       targetUserId:
   *                         type: string
   *                         format: uuid
   *                       date:
   *                         type: string
   *                         format: date-time
   *                       details:
   *                         type: object
   *       404:
   *         description: Utilisateur non trouvé
   *       500:
   *         description: Erreur interne
   */
  const { userId } = req.params;

  try {
    const interactions = await InteractionService.getUserInteractions(userId);
    res.status(200).json({ success: true, data: interactions });
    return;
  } catch (error) {
    console.error("Erreur lors de la récupération des interactions :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
    return;
  }
}

export async function deleteInteraction(req: Request, res: Response) {

  /**
   * @swagger
   * /admin/interactions/delete:
   *   delete:
   *     summary: Supprimer une interaction entre deux utilisateurs
   *     description: |
   *       Supprime une interaction (AIDE, TROC, etc.) entre deux utilisateurs.
   *     tags:
   *       - Administration
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - fromUserId
   *               - toUserId
   *               - type
   *             properties:
   *               fromUserId:
   *                 type: string
   *                 format: uuid
   *                 example: "a1b2c3d4-5678-9012-3456-abcdef123456"
   *               toUserId:
   *                 type: string
   *                 format: uuid
   *                 example: "b2c3d4e5-6789-0123-4567-fedcba654321"
   *               type:
   *                 type: string
   *                 enum: [MESSAGE, AIDE, TROC, PARTICIPATION]
   *                 example: "AIDE"
   *     responses:
   *       200:
   *         description: Interaction supprimée avec succès
   *       400:
   *         description: Paramètres manquants ou invalides
   *       500:
   *         description: Erreur interne serveur
   */

  const { fromUserId, toUserId, type } = req.body;

  if (!fromUserId || !toUserId || !type) {
    res.status(400).json({ success: false, message: "Paramètres manquants." });
    return;
  }

  if (!Object.values(InteractionType).includes(type)) {
    res.status(400).json({ success: false, message: "Type d'interaction invalide." });
    return;
  }

  try {
    await InteractionService.deleteInteraction(fromUserId, toUserId, type as InteractionType);
    res.status(200).json({ success: true, message: "Interaction supprimée avec succès." });
    return;
  } catch (error) {
    console.error("Erreur suppression interaction :", error);
    res.status(500).json({ success: false, message: "Erreur interne serveur." });
    return;
  }
}

export async function getInteractionStats(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/interactions/stats/{userId}:
   *   get:
   *     summary: Récupère les statistiques des interactions d’un utilisateur
   *     description: Retourne le nombre de chaque type d’interaction (MESSAGE, TROC, etc.) initiée par un utilisateur.
   *     tags:
   *       - Administration
   *     parameters:
   *       - in: path
   *         name: userId
   *         required: true
   *         description: ID de l’utilisateur
   *         schema:
   *           type: string
   *           format: uuid
   *     responses:
   *       200:
   *         description: Statistiques récupérées avec succès
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                   example: true
   *                 data:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       type:
   *                         type: string
   *                         example: "AIDE"
   *                       count:
   *                         type: integer
   *                         example: 3
   *       404:
   *         description: Utilisateur non trouvé
   *       500:
   *         description: Erreur interne serveur
   */

  const { userId } = req.params;

  try {
    const stats = await InteractionService.getInteractionStats(userId);
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    console.error("Erreur lors de la récupération des stats :", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
}