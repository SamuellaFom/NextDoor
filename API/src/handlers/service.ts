import { Request, Response } from "express";
import { AppDataSource } from "../services/db/postgresClient";
import { Service } from "../services/db/models/pg/models/service";
import { CreateServiceValidation, GetServiceValidation, UpdateServiceValidation, GetServiceByQuartierValidation, TransactionServiceValidation, UpdateTransactionServiceValidation } from "../services/validators/service-validator";
import { QueryFailedError } from "typeorm";
import { CategoryService } from "../services/db/models/pg/models/categoryService";
import { generateValidationErrorMessage } from "../services/validators";
import { TransactionService } from "../services/db/models/pg/models/transactionService";
import { StatusService, StatusTransaction } from "../services/db/enums";
import { InteractionService } from "./interaction";
import { InteractionType } from "../services/db/enums";

export async function getService(req: Request, res: Response) {
  /**
   * @swagger
   * /services/{id}:
   *   get:
   *     summary: Récupérer un service par ID
   *     description: Retourne les informations détaillées d’un service en fonction de son identifiant
   *     tags:
   *       - Services
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique du service
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     responses:
   *       200:
   *         description: Détails du service récupérés avec succès
   *       400:
   *         description: Requête invalide (ID incorrect)
   *       404:
   *         description: Service non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetServiceValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const serviceRepository = AppDataSource.getRepository(Service);

    const service = await serviceRepository
      .createQueryBuilder("service")
      .leftJoinAndSelect("service.category", "category")
      .leftJoinAndSelect("service.prestataire", "prestataire")
      .leftJoinAndSelect("service.quartier", "quartier")
      .select([
        "service.id",
        "service.titre",
        "service.description",
        "service.lieu",
        "service.date_debut",
        "service.date_fin",
        "service.status",
        "service.tarif",
        "service.unite",
        "service.createdAt",
        "service.updatedAt",
        "service.compensationType",

        "category.id",
        "category.nom",

        "prestataire.id",
        "prestataire.nom",
        "prestataire.prenom",
        "prestataire.email",
        "prestataire.avatar",

        "quartier.id",
        "quartier.nom"
      ])
      .where("service.id = :id", { id: getRequest.id })
      .getOne();

    if (!service) {
      res.status(404).json({ success: false, message: "Service not found" });
      return;
    }

    res.status(200).json({ success: true, data: service });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function createService(req: Request, res: Response) {
  /**
   * @swagger
   * /services:
   *   post:
   *     summary: Créer un nouveau service
   *     description: Permet de créer un service avec les informations de prestation, y compris la date, le lieu, la catégorie, etc.
   *     tags:
   *       - Services
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               titre:
   *                 type: string
   *                 description: Titre du service
   *                 example: "Cours de yoga"
   *               description:
   *                 type: string
   *                 description: Description du service
   *                 example: "Cours de yoga pour débutants"
   *               lieu:
   *                 type: string
   *                 description: Lieu du service
   *                 example: "Salle municipale"
   *               date_debut:
   *                 type: string
   *                 format: date-time
   *                 description: Date de début
   *               date_fin:
   *                 type: string
   *                 format: date-time
   *                 description: Date de fin
   *               status:
   *                 type: string
   *                 enum: [ouvert, termine, annule, expire]
   *                 description: Statut du service
   *               tarif:
   *                 type: number
   *                 description: Tarif du service
   *                 example: 50
   *               unite:
   *                 type: string
   *                 description: Unité du tarif
   *                 example: "heure"
   *               categoryId:
   *                 type: integer
   *               quartierId:
   *                 type: integer
   *               prestataireId:
   *                 type: string
   *             required:
   *               - titre
   *               - description
   *               - lieu
   *               - date_debut
   *               - categoryId
   *               - quartierId
   *               - prestataireId
   *     responses:
   *       201:
   *         description: Service créé avec succès
   *       400:
   *         description: Erreur de validation
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = CreateServiceValidation.validate({
      prestataireId: res.locals.user.userId,
      quartierId: res.locals.user.quartier,
      ...req.body
    });

    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const createRequest = validation.value;
    const serviceRepository = AppDataSource.getRepository(Service);

    const savedService = await serviceRepository.save({
      titre: createRequest.titre,
      description: createRequest.description,
      lieu: createRequest.lieu,
      date_debut: createRequest.date_debut,
      date_fin: createRequest.date_fin,
      status: createRequest.status,
      tarif: createRequest.tarif,
      unite: createRequest.unite,
      compensationType: createRequest.compensationType,
      category: { id: createRequest.categoryId },
      quartier: { id: createRequest.quartierId },
      prestataire: { id: createRequest.prestataireId },
    });

    if (!savedService) {
      res.status(400).send({ success: false, message: "Service not created" });
      return;
    }

    res.status(201).json({ success: true, data: savedService });
  } catch (error) {
    if (error instanceof QueryFailedError && error.driverError.code === "23505") {
      res.status(400).send({ success: false, message: "Duplicate or constraint error" });
      return;
    }

    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}


export async function updateService(req: Request, res: Response) {
  /**
   * @swagger
   * /services/{id}:
   *   patch:
   *     summary: Modifier un service
   *     description: Met à jour les informations d’un service existant en fonction de son ID.
   *     tags:
   *       - Services
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique du service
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
   *               description:
   *                 type: string
   *               lieu:
   *                 type: string
   *               date_debut:
   *                 type: string
   *                 format: date-time
   *               date_fin:
   *                 type: string
   *                 format: date-time
   *               status:
   *                 type: string
   *                 enum: [ouvert, termine, annule, expire]
   *               tarif:
   *                 type: number
   *               unite:
   *                 type: string
   *               categoryId:
   *                 type: integer
   *     responses:
   *       200:
   *         description: Service modifié avec succès
   *       400:
   *         description: Données invalides
   *       404:
   *         description: Service non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = UpdateServiceValidation.validate({ ...req.params, ...req.body });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const updateRequest = validation.value;
    const serviceRepository = AppDataSource.getRepository(Service);
    const service = await serviceRepository.findOneBy({ id: updateRequest.id });

    if (!service) {
      res.status(404).send({ success: false, message: `Service ${updateRequest.id} not found` });
      return;
    }

    if (updateRequest.titre) service.titre = updateRequest.titre;
    if (updateRequest.description) service.description = updateRequest.description;
    if (updateRequest.lieu) service.lieu = updateRequest.lieu;
    if (updateRequest.date_debut) service.date_debut = updateRequest.date_debut;
    if (updateRequest.date_fin) service.date_fin = updateRequest.date_fin;
    if (updateRequest.status) service.status = updateRequest.status;
    if (updateRequest.tarif) service.tarif = updateRequest.tarif;
    if (updateRequest.unite) service.unite = updateRequest.unite;
    if (updateRequest.compensationType) service.compensationType = updateRequest.compensationType;

    if (updateRequest.categoryId) {
      const category = await AppDataSource.getRepository(CategoryService).findOneBy({ id: updateRequest.categoryId });
      if (!category) {
        res.status(400).json({ success: false, message: `Category ${updateRequest.categoryId} not found.` });
        return;
      }
      service.category = category;
    }

    await serviceRepository.save(service);

    res.status(200).json({ success: true, data: service });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteService(req: Request, res: Response) {
  /**
   * @swagger
   * /services/{id}:
   *   delete:
   *     summary: Supprimer un service
   *     description: Supprime un service existant en fonction de son identifiant unique
   *     tags:
   *       - Services
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique du service à supprimer
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     responses:
   *       200:
   *         description: Service supprimé avec succès
   *       400:
   *         description: Requête invalide (ID incorrect)
   *       404:
   *         description: Service non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetServiceValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const serviceRepository = AppDataSource.getRepository(Service);

    const service = await serviceRepository.findOneBy({ id: getRequest.id });
    if (!service) {
      res.status(404).send({ success: false, message: `service ${getRequest.id} not found` });
      return;
    }

    await serviceRepository.delete(service.id);

    res.status(200).json({ success: true, message: `service ${getRequest.id} deleted` });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getAllServices(req: Request, res: Response) {
  /**
   * @swagger
   * /services:
   *   get:
   *     summary: Récupérer tous les services
   *     description: Retourne la liste de tous les services
   *     tags:
   *       - Services
   *     responses:
   *       200:
   *         description: Liste des services récupérée avec succès
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetServiceByQuartierValidation.validate({
      quartierId: res.locals.user.quartier, ...req.query
    });

    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const page = getRequest.page;
    const limit = getRequest.limit;
    const skip = (page - 1) * limit;
    const serviceRepository = AppDataSource.getRepository(Service);

    const query = serviceRepository
      .createQueryBuilder("service")
      .leftJoinAndSelect("service.category", "category")
      .leftJoinAndSelect("service.prestataire", "prestataire")
      .leftJoinAndSelect("service.quartier", "quartier")
      .select([
        "service.id",
        "service.titre",
        "service.description",
        "service.lieu",
        "service.date_debut",
        "service.date_fin",
        "service.status",
        "service.tarif",
        "service.unite",
        "service.createdAt",
        "service.updatedAt",
        "service.compensationType",

        "category.id",
        "category.nom",

        "prestataire.id",
        "prestataire.nom",
        "prestataire.prenom",
        "prestataire.email",
        "prestataire.avatar",

        "quartier.id",
        "quartier.nom"
      ])
      .where("quartier.id = :quartierId", { quartierId: getRequest.quartierId })
      .andWhere("service.status != :status", { status: StatusService.TERMINE })
      .orderBy("service.createdAt", "DESC")
      .skip(skip)
      .take(limit);

    if (getRequest.globalFilter) {
      const search = `%${getRequest.globalFilter}%`;
      const searchStart = `${getRequest.globalFilter}%`;

      query.andWhere(
        `(service.titre ILIKE :search OR service.description ILIKE :search OR service.titre ILIKE :searchStart OR service.description ILIKE :searchStart)`,
        { search, searchStart }
      );
    }

    if (getRequest.startDate && getRequest.endDate) {
      const startDate = new Date(getRequest.startDate);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(getRequest.endDate);
      endDate.setHours(23, 59, 59, 999);

      query.andWhere(
        "service.date_debut <= :endDate AND service.date_fin >= :startDate",
        { startDate, endDate }
      );

    } else if (getRequest.startDate) {
      const startDate = new Date(getRequest.startDate);
      startDate.setHours(0, 0, 0, 0);

      query.andWhere("service.date_debut >= :startDate", { startDate });

    } else if (getRequest.endDate) {
      const endDate = new Date(getRequest.endDate);
      endDate.setHours(23, 59, 59, 999);

      query.andWhere("service.date_fin <= :endDate", { endDate });
    }


    if (getRequest.categoryId) {
      query.andWhere("category.id = :categoryId", { categoryId: Number(getRequest.categoryId) });
    }

    if (getRequest.createdAt) {
      const rawDate = new Date(getRequest.createdAt);
      rawDate.setHours(0, 0, 0, 0);

      const endDate = new Date(rawDate);
      endDate.setHours(23, 59, 59, 999);

      query.andWhere("service.createdAt BETWEEN :startDate AND :endDate", {
        startDate: rawDate,
        endDate: endDate,
      });
    }


    const [services, total] = await query.getManyAndCount();

    res.status(200).json({
      success: true,
      data: services,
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

export const createTransactionService = async (req: Request, res: Response) => {
  try {
    const validation = TransactionServiceValidation.validate({
      prestataire: res.locals.user.userId,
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
    const transactionRepo = AppDataSource.getRepository(TransactionService);

    const savedTransaction = await transactionRepo.save({
      service: { id: data.service },
      demandeur: { id: data.demandeur },
      prestataire: { id: data.prestataire },
      compensationType: data.compensationType,
      montant: data.montant ? data.montant : undefined,
      serviceEnEchange: data.serviceEnEchange ? data.serviceEnEchange : undefined,
      status: data.status
    });

    if (!savedTransaction) {
      res.status(400).send({
        success: false,
        message: "La transaction de service n'a pas pu être créée"
      });
      return;
    }

    try {
      await InteractionService.createInteraction(
        data.demandeur,
        data.prestataire,
        InteractionType.SERVICE_TRANSACTION,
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

export const updateTransactionService = async (req: Request, res: Response) => {
  try {
    const validation = UpdateTransactionServiceValidation.validate({
      ...req.body,
      ...req.params,
    });

    if (validation.error) {
      res.status(400).send({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return;
    }

    const updateRequest = validation.value;
    const transactionRepo = AppDataSource.getRepository(TransactionService);
    const serviceRepository = AppDataSource.getRepository(Service);

    const transaction = await transactionRepo.findOneBy({ id: updateRequest.id });
    if (!transaction) {
      res.status(404).send({ success: false, message: "Transaction not found" });
      return;
    }

    const service = await serviceRepository.findOneBy({ id: updateRequest.serviceId });
    if (!service) {
      res.status(404).send({ success: false, message: "Service not found" });
      return;
    }

    if (updateRequest.status === StatusTransaction.ACCEPTE) {
      service.status = StatusService.TERMINE;
      await serviceRepository.save(service);
    }

    if (updateRequest.status) {
      transaction.status = updateRequest.status;
    }

    await transactionRepo.save(transaction);

    res.status(200).send({ success: true, data: transaction });

  } catch (error) {
    console.error(error);
    res.status(500).send({
      success: false,
      message: "Internal server error",
    });
  }

}

export async function getAllServicesAdmin(req: Request, res: Response) {
  try {
    const serviceRepository = AppDataSource.getRepository(Service);

    const query = serviceRepository
      .createQueryBuilder("service")
      .leftJoinAndSelect("service.category", "category")
      .leftJoinAndSelect("service.prestataire", "prestataire")
      .leftJoinAndSelect("service.quartier", "quartier")
      .select([
        "service.id",
        "service.titre",
        "service.description",
        "service.lieu",
        "service.date_debut",
        "service.date_fin",
        "service.status",
        "service.tarif",
        "service.unite",
        "service.createdAt",
        "service.updatedAt",
        "service.compensationType",

        "category.id",
        "category.nom",

        "prestataire.id",
        "prestataire.nom",
        "prestataire.prenom",
        "prestataire.email",
        "prestataire.avatar",

        "quartier.id",
        "quartier.nom"
      ])
      .orderBy("service.createdAt", "DESC")

    const [services, total] = await query.getManyAndCount();

    res.status(200).json({
      success: true,
      data: services,
      meta: {
        total
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}