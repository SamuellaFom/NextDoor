import { Request, Response } from "express";
import { AppDataSource } from "../services/db/postgresClient";
import { UserSanction } from "../services/db/models/pg/models/userSanction";
import { CreateSanctionValidation, GetSanctionValidation } from "../services/validators/userSanction-validator";
import { assetDate } from "../services/assets";
import { QueryFailedError } from "typeorm";
import { generateValidationErrorMessage, PaginationValidation } from "../services/validators";

export async function createSanction(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/sanctions:
   *   post:
   *     summary: Créer une sanction pour un utilisateur
   *     description: Permet à un administrateur d'ajouter une sanction à un utilisateur, spécifiant le type de sanction et la période associée
   *     tags:
   *       - Administration
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               userId:
   *                 type: string
   *                 format: uuid
   *                 description: ID de l'utilisateur à sanctionner
   *                 example: "b9e19446-c099-4e71-ac03-6990ac50ce45"
   *               type:
   *                 type: string
   *                 description: Type de la sanction (par exemple, avertissement, bannissement, suspension)
   *                 enum: [avertissement, bannissement, suspension]
   *                 example: "avertissement"
   *               raison:
   *                 type: string
   *                 description: Raison de la sanction
   *                 example: "Langage inapproprié"
   *               date:
   *                 type: string
   *                 format: date
   *                 description: Date de début de la sanction
   *                 example: "2025-06-01"
   *               dateFin:
   *                 type: string
   *                 format: date
   *                 description: Date de fin de la sanction
   *                 example: "2025-06-18"
   *     responses:
   *       201:
   *         description: Sanction créée avec succès
   *       400:
   *         description: Requête invalide (manque de données ou format incorrect)
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Utilisateur non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = CreateSanctionValidation.validate(req.body);

    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const sanctionRepository = AppDataSource.getRepository(UserSanction);
    const sanction = await sanctionRepository.save({
      user: { id: getRequest.userId },
      type: getRequest.type,
      raison: getRequest.raison,
      date: assetDate(getRequest.date),
      dateFin: assetDate(getRequest.dateFin)
    })

    if (sanction === null) {
      res.status(400).send({ success: false, message: "sanction not created" });
      return
    }

    const adminId = res.locals.user.userId;

    res.status(201).json({ success: true, data: sanction })
  } catch (error) {
    if (error instanceof QueryFailedError && error.driverError.code === "23505") {
      res.status(400).send({ success: false, message: "Email already exist" })
    }

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteSanction(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/sanctions/{id}:
   *   delete:
   *     summary: Supprimer une sanction
   *     description: Permet à un administrateur de supprimer une sanction spécifique d'un utilisateur
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: L'ID de la sanction à supprimer
   *         schema:
   *           type: string
   *           format: uuid
   *           example: "b9e19446-c099-4e71-ac03-6990ac50ce45"
   *     responses:
   *       200:
   *         description: Sanction supprimée avec succès
   *       400:
   *         description: ID de sanction invalide
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Sanction non trouvée
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = GetSanctionValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const sanctionRepository = AppDataSource.getRepository(UserSanction);
    const sanction = await sanctionRepository.findOneBy({ id: getRequest.id })

    if (!sanction) {
      res.status(404).send({ success: false, message: "User sanction not found" });
      return
    }

    await sanctionRepository.delete(getRequest.id)

    res.status(200).send({ success: true, message: `User sanction ${getRequest.id} deleted` })

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getAllSanction(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/sanctions:
   *   get:
   *     summary: Obtenir la liste des sanctions
   *     description: Permet à un administrateur de récupérer toutes les sanctions appliquées aux utilisateurs
   *     tags:
   *       - Administration
   *     responses:
   *       200:
   *         description: Liste des sanctions récupérée avec succès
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

    const sanctionRepository = AppDataSource.getRepository(UserSanction);
    const [sanctions, total] = await sanctionRepository
      .createQueryBuilder("sanction")
      .leftJoinAndSelect("sanction.user", "user")
      .select([
        "user.nom",
        "user.prenom",
        "user.id",
        "sanction.id",
        "sanction.type",
        "sanction.raison",
        "sanction.date",
        "sanction.dateFin"
      ])
      .skip(skip)
      .limit(limit)
      .getManyAndCount()

    res.status(200).send({
      success: true,
      data: sanctions,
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