import { Request, Response } from "express";
import { AppDataSource } from "../services/db/postgresClient";
import { Moderation } from "../services/db/models/pg/models/moderation";
import { CreateModerationValidation, GetModerationValidation, UpdateModerationValidation } from "../services/validators/moderation-validator";
import { QueryFailedError } from "typeorm";
import { generateValidationErrorMessage, PaginationValidation } from "../services/validators";

export async function createModeration(req: Request, res: Response) {
  /**
   * @swagger
   * /moderations/report:
   *   post:
   *     summary: Signaler un utilisateur
   *     description: Permet à un utilisateur de signaler un autre utilisateur pour une raison spécifique
   *     tags:
   *       - Moderation
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               userSignale:
   *                 type: string
   *                 format: uuid
   *                 description: ID de l'utilisateur signalé
   *                 example: "fefaffbd-81c6-4b19-92a0-01f7d9c6a2bb"
   *               raison:
   *                 type: string
   *                 description: Raison du signalement
   *                 example: "Langage inapproprié"
   *             required:
   *               - userSignale
   *               - raison
   *     responses:
   *       201:
   *         description: Signalement effectué avec succès
   *       400:
   *         description: Requête invalide (données manquantes ou incorrectes)
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = CreateModerationValidation.validate({
      signalerPar: res.locals.user.userId,
      ...req.body
    })
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const createRequest = validation.value;
    const moderationRepository = AppDataSource.getRepository(Moderation);
    const moderation = await moderationRepository.save({
      signalerPar: { id: createRequest.signalerPar },
      userSignale: { id: createRequest.userSignale },
      raison: createRequest.raison,
    })

    if (moderation === null) {
      res.status(404).send({ success: false, message: "moderation not created" });
      return;
    }

    res.status(201).send({ success: true, data: moderation })
  } catch (error) {
    if (error instanceof QueryFailedError && error.driverError.code === "23505") {
      res.status(400).send({ success: false, message: "Creation error" })
    }

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getAllModeration(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/moderations:
   *   get:
   *     summary: Obtenir la liste des modérations signalées
   *     description: Permet à un administrateur de récupérer toutes les modérations signalées par les utilisateurs
   *     tags:
   *       - Administration
   *     responses:
   *       200:
   *         description: Liste des modérations récupérée avec succès
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = PaginationValidation.validate(req.query);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getValueRequest = validation.value;
    const page = getValueRequest.page;
    const limit = getValueRequest.limit;
    const skip = (page - 1) * limit;

    const moderationRepository = AppDataSource.getRepository(Moderation);

    const [moderations, total] = await moderationRepository
      .createQueryBuilder("moderation")
      .leftJoinAndSelect("moderation.signalerPar", "signalerPar")
      .leftJoinAndSelect("moderation.userSignale", "userSignale")
      .select([
        "moderation.id",
        "moderation.raison",
        "moderation.createdAt",
        "moderation.status",

        "signalerPar.id",
        "signalerPar.nom",
        "signalerPar.prenom",

        "userSignale.id",
        "userSignale.nom",
        "userSignale.prenom",
      ])
      .skip(skip)
      .limit(limit)
      .getManyAndCount()

    res.status(200).send({
      success: true,
      data: moderations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getModeration(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/moderations/{id}:
   *   get:
   *     summary: Obtenir les détails d’une modération spécifique
   *     description: Permet à un administrateur de récupérer les détails d’une modération signalée en utilisant son identifiant unique
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID de la modération à consulter
   *         schema:
   *           type: string
   *           format: uuid
   *         example: "3f3d4739-b0e2-4f98-81b0-d517db40d8b2"
   *     responses:
   *       200:
   *         description: Détails de la modération récupérés avec succès
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Modération non trouvée
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = GetModerationValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const moderationRepository = AppDataSource.getRepository(Moderation);

    const moderation = await moderationRepository.findOneBy({ id: getRequest.id })

    if (!moderation) {
      res.status(404).send({ success: false, message: "Moderation not found" });
      return
    }

    res.status(200).send({ success: true, data: moderation })

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function updateModeration(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/moderations/{id}:
   *   patch:
   *     summary: Mettre à jour le statut d’une modération spécifique
   *     description: Permet à un administrateur de modifier le statut d'une modération signalée en utilisant son identifiant unique
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID de la modération dont le statut doit être modifié
   *         example: "3f3d4739-b0e2-4f98-81b0-d517db40d8b2"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               status:
   *                 type: string
   *                 description: Nouveau statut de la modération
   *                 example: "traitee"
   *     responses:
   *       200:
   *         description: Statut de la modération mis à jour avec succès
   *       400:
   *         description: Requête invalide (statut manquant ou incorrect)
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Modération non trouvée
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = UpdateModerationValidation.validate({
      id: req.params.id,
      status: req.body.status
    });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const moderationRepository = AppDataSource.getRepository(Moderation);
    const moderation = await moderationRepository.findOneBy({ id: getRequest.id })

    if (!moderation) {
      res.status(404).send({ success: false, message: "Moderation not found" });
      return
    }

    moderation.status = getRequest.status;
    await moderationRepository.save(moderation);

    res.status(200).json({ success: true, message: "Moderation updated successfully" });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}