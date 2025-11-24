import { Request, Response } from "express";
import { AppDataSource } from "../services/db/postgresClient";
import { Troc } from "../services/db/models/pg/models/troc";
import {
  CreateTrocValidation,
  GetTrocValidation,
  GetTrocByQuartierValidation,
  UpdateTrocValidation,
  TransactionTrocValidation,
  UpdateTransactionTrocValidation,
} from "../services/validators/troc-validation";
import { generateValidationErrorMessage } from "../services/validators";
import { QueryFailedError } from "typeorm";
import { TransactionTroc } from "../services/db/models/pg/models/transactionTroc";
import { assetDate } from "../services/assets";
import { InteractionType, StatusTransaction, StatusTroc } from "../services/db/enums";
import { InteractionService } from "./interaction";

export async function getTroc(req: Request, res: Response) {
  /**
   * @swagger
   * /trocs/{id}:
   *   get:
   *     summary: Récupérer un troc par ID
   *     description: Retourne les informations détaillées d’un troc en fonction de son identifiant
   *     tags:
   *       - Trocs
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique du troc
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     responses:
   *       200:
   *         description: Détails du troc récupérés avec succès
   *       400:
   *         description: Requête invalide (ID incorrect)
   *       404:
   *         description: Troc non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetTrocValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const trocRepository = AppDataSource.getRepository(Troc);

    const troc = await trocRepository.createQueryBuilder("troc")
      .leftJoinAndSelect("troc.proposeur", "proposeur")
      .leftJoinAndSelect("troc.quartier", "quartier")
      .select([
        "troc.id",
        "troc.titre",
        "troc.description",
        "troc.objets_offerts",
        "troc.objets_recherches",
        "troc.status",
        "troc.createdAt",

        "proposeur.id",
        "proposeur.nom",
        "proposeur.prenom",
        "proposeur.email",

        "quartier.id",
        "quartier.nom",
      ])
      .where("troc.id = :id", { id: getRequest.id })
      .getOne();

    if (!troc) {
      res.status(404).send({ success: false, message: "Troc not found" });
      return;
    }

    res.status(200).send({ success: true, data: troc });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function createTroc(req: Request, res: Response) {
  /**
   * @swagger
   * /trocs:
   *   post:
   *     summary: Créer un nouveau troc
   *     description: Permet de créer un nouveau troc avec les détails fournis
   *     tags:
   *       - Trocs
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               titre:
   *                 type: string
   *                 example: "Échange de livres"
   *               description:
   *                 type: string
   *                 example: "Je propose des livres de science-fiction en échange de romans."
   *               objets_offerts:
   *                 type: array
   *                 items:
   *                   type: string
   *                   example: "Dune, Fondation"
   *               objets_recherches:
   *                 type: array
   *                 items:
   *                   type: string
   *                   example: "1984, Le Meilleur des mondes"
   *               status:
   *                 type: string
   *                 enum: [ouvert, termine, annule, expire]
   *                 default: ouvertﬂ
   *               quartierId:
   *                 type: integer
   *                 example: 1
   *     responses:
   *       201:
   *         description: Troc créé avec succès
   *       400:
   *         description: Requête invalide (données manquantes ou incorrectes)
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = CreateTrocValidation.validate({
      proposeurId: res.locals.user.userId,
      quartierId: res.locals.user.quartier,
      ...req.body
    });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const createRequest = validation.value;
    const trocRepository = AppDataSource.getRepository(Troc);

    const troc = await trocRepository.save({
      titre: createRequest.titre,
      description: createRequest.description,
      objets_offerts: createRequest.objets_offerts,
      objets_recherches: createRequest.objets_recherches,
      status: createRequest.status,
      proposeur: { id: createRequest.proposeurId },
      quartier: { id: createRequest.quartierId },
    });

    if (!troc) {
      res.status(500).send({ success: false, message: "Failed to create troc" });
      return;
    }

    res.status(201).send({ success: true, data: troc });
  } catch (error) {
    if (error instanceof QueryFailedError && error.driverError.code === "23505") {
      res.status(400).send({ success: false, message: "Duplicate or constraint error" });
      return;
    }

    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getAllTrocs(req: Request, res: Response) {
  /**
   * @swagger
   * /trocs:
   *   get:
   *     summary: Récupérer tous les trocs d'un quartier
   *     description: Retourne une liste paginée de tous les trocs d'un quartier spécifique
   *     tags:
   *       - Trocs
   *     responses:
   *       200:
   *         description: Liste des trocs récupérée avec succès
   *       400:
   *         description: Requête invalide (paramètres manquants ou incorrects)
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetTrocByQuartierValidation.validate({ ...req.query, quartierId: res.locals.user.quartier });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const page = getRequest.page;
    const limit = getRequest.limit;
    const skip = (page - 1) * limit;
    const trocRepository = AppDataSource.getRepository(Troc);

    const query = trocRepository
      .createQueryBuilder("troc")
      .leftJoinAndSelect("troc.proposeur", "proposeur")
      .leftJoinAndSelect("troc.quartier", "quartier")
      .select([
        "troc.id",
        "troc.titre",
        "troc.description",
        "troc.objets_offerts",
        "troc.objets_recherches",
        "troc.status",
        "troc.createdAt",

        "proposeur.id",
        "proposeur.nom",
        "proposeur.prenom",
        "proposeur.email",
        "proposeur.avatar",

        "quartier.id",
        "quartier.nom",
      ])
      .where("quartier.id = :quartierId", { quartierId: getRequest.quartierId })
      .andWhere("troc.status != :status", { status: StatusTroc.TERMINE })
      .orderBy("troc.createdAt", "DESC")
      .skip(skip)
      .take(limit);

    if (getRequest.globalFilter) {
      const search = `%${getRequest.globalFilter}%`;
      const searchStart = `${getRequest.globalFilter}%`;

      query.andWhere(
        `(troc.titre ILIKE :search 
      OR troc.description ILIKE :search 
      OR troc.titre ILIKE :searchStart 
      OR troc.description ILIKE :searchStart
      OR troc.objets_offerts::text ILIKE :search 
      OR troc.objets_recherches::text ILIKE :search
    )`,
        { search, searchStart }
      );
    }

    if (getRequest.etat) {
      query.andWhere(`
    (
      EXISTS (
        SELECT 1 FROM jsonb_array_elements(troc.objets_offerts) AS elem
        WHERE elem->>'etat' = :etat
      )
      OR
      EXISTS (
        SELECT 1 FROM jsonb_array_elements(troc.objets_recherches) AS elem
        WHERE elem->>'etat' = :etat
      )
    )
  `, { etat: getRequest.etat });
    }

    if (getRequest.startDate) {
      const rawDate = new Date(getRequest.startDate);
      rawDate.setHours(0, 0, 0, 0);

      const end = new Date(rawDate);
      end.setHours(23, 59, 59, 999);

      query.andWhere("troc.createdAt BETWEEN :start AND :end", { start: rawDate, end: end });
    }

    const [trocs, total] = await query.getManyAndCount();

    res.status(200).send({
      success: true,
      data: trocs,
      meta: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function updateTroc(req: Request, res: Response) {
  /**
   * @swagger
   * /trocs/{id}:
   *   patch:
   *     summary: Mettre à jour un troc
   *     description: Met à jour les détails d'un troc existant
   *     tags:
   *       - Trocs
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique du troc à mettre à jour
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               titre:
   *                 type: string
   *                 example: "Échange de livres mis à jour"
   *               description:
   *                 type: string
   *                 example: "Description mise à jour pour le troc."
   *               objets_offerts:
   *                 type: array
   *                 items:
   *                   type: string
   *                   example: "Dune, Fondation"
   *               objets_recherches:
   *                 type: array
   *                 items:
   *                   type: string
   *                   example: "1984, Le Meilleur des mondes"
   *               status:
   *                 type: string
   *                 enum: [ouvert, termine, annule, expire]
   *
   *     responses:
   *       200:
   *         description: Troc mis à jour avec succès
   *       400:
   *         description: Requête invalide (données manquantes ou incorrectes)
   *       404:
   *         description: Troc non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = UpdateTrocValidation.validate({ ...req.body, ...req.params });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const updateRequest = validation.value;
    const trocRepository = AppDataSource.getRepository(Troc);
    const troc = await trocRepository.findOneBy({ id: updateRequest.id });

    if (!troc) {
      res.status(404).send({ success: false, message: "Troc not found" });
      return;
    }

    if (updateRequest.titre) troc.titre = updateRequest.titre;
    if (updateRequest.description) troc.description = updateRequest.description;
    if (updateRequest.objets_offerts) troc.objets_offerts = updateRequest.objets_offerts;
    if (updateRequest.objets_recherches) troc.objets_recherches = updateRequest.objets_recherches;
    if (updateRequest.status) troc.status = updateRequest.status;

    await trocRepository.save(troc);

    res.status(200).send({ success: true, data: troc });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteTroc(req: Request, res: Response) {
  /**
   * @swagger
   * /trocs/{id}:
   *   delete:
   *     summary: Supprimer un troc
   *     description: Supprime un troc existant en fonction de son identifiant
   *     tags:
   *       - Trocs
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique du troc à supprimer
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     responses:
   *       200:
   *         description: Troc supprimé avec succès
   *       400:
   *         description: Requête invalide (ID incorrect)
   *       404:
   *         description: Troc non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetTrocValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const trocRepository = AppDataSource.getRepository(Troc);

    const troc = await trocRepository.findOneBy({ id: getRequest.id });
    if (!troc) {
      res.status(404).send({ success: false, message: "Troc not found" });
      return;
    }

    await trocRepository.delete(troc.id);

    res.status(200).send({ success: true, message: "Troc deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export const createTransactionTroc = async (req: Request, res: Response) => {
  try {
    const validation = TransactionTrocValidation.validate({
      proposeur: res.locals.user.userId,
      ...req.body
    });

    if (validation.error) {
      res.status(400).send({
        success: false,
        message: generateValidationErrorMessage(validation.error.details)
      });
      return;
    }

    const data = validation.value;
    const transactionRepo = AppDataSource.getRepository(TransactionTroc);

    const savedTransaction = await transactionRepo.save({
      troc: { id: data.troc },
      demandeur: { id: data.demandeur },
      proposeur: { id: data.proposeur },
      date_echange: assetDate(data.date_echange),
      status: data.status
    });

    if (!savedTransaction) {
      res.status(400).send({
        success: false,
        message: "La transaction de troc n'a pas pu être créée"
      });
      return;
    }

    try {
      await InteractionService.createInteraction(
        data.demandeur,
        data.proposeur,
        InteractionType.TROC_TRANSACTION,
        "User"
      );

    } catch (neo4jError) {
      console.warn("Erreur lors de l'enregistrement dans Neo4j :", neo4jError);
    }

    res.status(201).json({ success: true, data: savedTransaction });

  } catch (error) {
    if (error instanceof QueryFailedError && error.driverError.code === "23505") {
      res.status(400).send({
        success: false,
        message: "Duplicate or constraint error"
      });
      return;
    }

    console.error(error);
    res.status(500).send({
      success: false,
      message: "Internal server error"
    });
  }
};


export const updateTransactionTroc = async (req: Request, res: Response) => {
  try {
    const validation = UpdateTransactionTrocValidation.validate({
      ...req.body,
      ...req.params
    });

    if (validation.error) {
      res.status(400).send({
        success: false,
        message: generateValidationErrorMessage(validation.error.details)
      });
      return;
    }

    const updateRequest = validation.value;
    const transactionRepo = AppDataSource.getRepository(TransactionTroc);
    const trocRepository = AppDataSource.getRepository(Troc);


    const transaction = await transactionRepo.findOneBy({ id: updateRequest.id });
    if (!transaction) {
      res.status(404).send({ success: false, message: "Transaction not found" });
      return;
    }

    const troc = await trocRepository.findOneBy({ id: updateRequest.trocId });
    if (!troc) {
      res.status(404).send({ success: false, message: "Troc not found" });
      return;
    }

    if (updateRequest.status === StatusTransaction.ACCEPTE) {
      troc.status = StatusTroc.TERMINE;
      await trocRepository.save(troc);
    }

    if (updateRequest.status) transaction.status = updateRequest.status;

    await transactionRepo.save(transaction);

    res.status(200).send({ success: true, data: transaction });
  } catch (error) {
    console.error(error);
    res.status(500).send({
      success: false,
      message: "Internal server error"
    });
  }
}

export async function getAllTrocsAdmin(req: Request, res: Response) {
  try {
    const trocRepository = AppDataSource.getRepository(Troc);

    const query = trocRepository
      .createQueryBuilder("troc")
      .leftJoinAndSelect("troc.proposeur", "proposeur")
      .leftJoinAndSelect("troc.quartier", "quartier")
      .select([
        "troc.id",
        "troc.titre",
        "troc.description",
        "troc.objets_offerts",
        "troc.objets_recherches",
        "troc.status",
        "troc.createdAt",

        "proposeur.id",
        "proposeur.nom",
        "proposeur.prenom",
        "proposeur.email",
        "proposeur.avatar",

        "quartier.id",
        "quartier.nom",
      ])
      .orderBy("troc.createdAt", "DESC")

    const [trocs, total] = await query.getManyAndCount();

    res.status(200).send({
      success: true,
      data: trocs,
      meta: {
        total,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}