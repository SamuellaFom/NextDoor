import { Request, Response } from "express";
import { AppDataSource } from "../services/db/postgresClient";
import { Event } from "../services/db/models/pg/models/event";
import { CreateEventValidation, GetEventValidation, UpdateEventValidation, CreateParticipateEventValidation, CreateGroupChatValidation, GetEventByQuartierValidation } from "../services/validators/event-validator";
import { QueryFailedError } from "typeorm";
import { CategoryEvent } from "../services/db/models/pg/models/categoryEvent";
import { assetDate } from "../services/assets";
import { GroupChat } from "../services/db/models/pg/models/groupChat";
import { InteractionService } from "./interaction";
import { generateValidationErrorMessage } from "../services/validators";
import { uploadFile } from "../services/files/s3Service";
import { InteractionType } from "../services/db/enums";

export async function getEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /events/{id}:
   *   get:
   *     summary: Récupérer un événement par ID
   *     description: Retourne les informations détaillées d’un événement en fonction de son identifiant
   *     tags:
   *       - Événements
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique de l'événement
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     responses:
   *       200:
   *         description: Détails de l'événement récupérés avec succès
   *       400:
   *         description: Requête invalide (ID incorrect)
   *       404:
   *         description: Événement non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetEventValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const postRepository = AppDataSource.getRepository(Event);

    const event = await postRepository
      .createQueryBuilder("event")
      .leftJoinAndSelect("event.category", "category")
      .leftJoinAndSelect("event.organisateur", "organisateur")
      .leftJoinAndSelect("event.participants", "participants")
      .leftJoinAndSelect("event.quartier", "quartier")
      .leftJoinAndSelect("event.groupChat", "groupchat")
      .select([
        "event.id",
        "event.titre",
        "event.description",
        "event.lieu",
        "event.date",
        "event.date_limite",
        "event.status",
        "event.createdAt",
        "event.image",
        "event.max_participants",

        "category.id",
        "category.nom",

        "organisateur.id",
        "organisateur.nom",
        "organisateur.prenom",
        "organisateur.email",
        "organisateur.avatar",
        "organisateur.status",

        "participants.id",
        "participants.nom",
        "participants.prenom",

        "quartier.id",
        "quartier.nom",

        "groupchat.id",
        "groupchat.nom",
      ])
      .where("event.id = :eventId", { eventId: getRequest.id })
      .getOne();

    if (!event) {
      res.status(404).json({ success: false, message: "Event not found" });
      return;
    }

    res.status(200).json({ success: true, data: event });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function createEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /events:
   *   post:
   *     summary: Créer une nouvelle publication
   *     description: Permet de créer un post avec les informations d'activité, y compris la date, le lieu, la catégorie, etc
   *     tags:
   *       - Événements
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               titre:
   *                 type: string
   *                 description: Titre de l'activité
   *                 example: "Ciné party"
   *               description:
   *                 type: string
   *                 description: Description de l'activité
   *                 example: "Activité ciné"
   *               lieu:
   *                 type: string
   *                 description: Lieu où se déroule l'activité
   *                 example: "Avenue du palais"
   *               date:
   *                 type: string
   *                 format: date-time
   *                 description: Date et heure de l'activité
   *                 example: "2025-04-22T15:00:00"
   *               date_limite:
   *                 type: string
   *                 format: date-time
   *                 description: Date limite d'inscription
   *                 example: "2025-04-27T11:50:00"
   *               max_participants:
   *                 type: integer
   *                 description: Nombre maximum de participants
   *                 example: 10
   *               categoryId:
   *                 type: integer
   *                 description: ID de la catégorie
   *                 example: 1
   *               quartierId:
   *                 type: integer
   *                 description: ID du quartier
   *                 example: 1
   *             required:
   *               - titre
   *               - description
   *               - lieu
   *               - date
   *               - date_limite
   *               - max_participants
   *               - categoryId
   *               - quartierId
   *     responses:
   *       201:
   *         description: Post créé avec succès
   *       400:
   *         description: Requête invalide (erreur de validation)
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = CreateEventValidation.validate({
      organisateurId: res.locals.user.userId,
      quartierId: res.locals.user.quartier,
      ...req.body
    });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const createRequest = validation.value;
    const eventRepository = AppDataSource.getRepository(Event);
    let imageUrl;

    if (req.file) {
      imageUrl = await uploadFile({ file: req.file, folder: "NextDoor/events" });
    }

    const savedEvent = await eventRepository.save({
      titre: createRequest.titre,
      description: createRequest.description,
      lieu: createRequest.lieu,
      image: imageUrl,
      date: assetDate(createRequest.date),
      date_limite: assetDate(createRequest.date_limite),
      status: createRequest.status,
      max_participants: createRequest.max_participants,
      category: { id: createRequest.categoryId },
      quartier: { id: createRequest.quartierId },
      organisateur: { id: createRequest.organisateurId }
    });

    if (savedEvent === null) {
      res.status(400).send({ success: false, message: "event not created" });
      return;
    }

    const groupRequest = {
      nom: `Group - ${savedEvent.titre}`,
      eventId: savedEvent.id
    }

    const validationG = CreateGroupChatValidation.validate(groupRequest)
    if (validationG.error) {
      res.status(400).send({ success: false, message: validationG.error.details });
      return;
    }

    const createGroupRequest = validationG.value;
    const groupRepository = AppDataSource.getRepository(GroupChat);
    const savedGroup = await groupRepository.save({
      nom: createGroupRequest.nom,
      event: { id: createGroupRequest.eventId }
    })

    if (savedGroup === null) {
      res.status(400).send({ success: false, message: "group not created" });
      return;
    }

    try {
      await InteractionService.createInteraction(
        createRequest.organisateurId,
        savedEvent.id,
        InteractionType.PARTICIPATE_EVENT,
        "Event"
      );

    } catch (neo4jError) {
      console.warn("Erreur lors de l'enregistrement dans Neo4j :", neo4jError);
    } 

    res.status(201).json({ success: true, data: savedEvent });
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

export async function updateEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /events/{id}:
   *   patch:
   *     summary: Modifier un événement
   *     description: Met à jour les informations d’un événement existant en fonction de son ID.
   *     tags:
   *       - Événements
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique de l'événement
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
   *                 example: "Ciné party"
   *               description:
   *                 type: string
   *                 example: "Activité ciné"
   *               lieu:
   *                 type: string
   *                 example: "Avenue du palais"
   *               date:
   *                 type: string
   *                 format: date-time
   *                 example: "2025-04-22T15:00:00"
   *               date_limite:
   *                 type: string
   *                 format: date-time
   *                 example: "2025-04-27T11:50:00"
   *               max_participants:
   *                 type: integer
   *                 example: 10
   *               categoryId:
   *                 type: integer
   *                 example: 1
   *     responses:
   *       200:
   *         description: Événement modifié avec succès
   *       400:
   *         description: Requête invalide (données manquantes ou erronées)
   *       404:
   *         description: Événement non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {

    const validation = UpdateEventValidation.validate({ ...req.params, ...req.body });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }
    const updateRequest = validation.value;
    const eventRepository = AppDataSource.getRepository(Event);
    const event = await eventRepository.findOneBy({ id: updateRequest.id });

    if (event === null) {
      res.status(404).send({ success: false, message: `event ${updateRequest.id} not found` });
      return;
    }

    if (updateRequest.titre) event.titre = updateRequest.titre;
    if (updateRequest.description) event.description = updateRequest.description;
    if (updateRequest.lieu) event.lieu = updateRequest.lieu;
    if (updateRequest.date) event.date = assetDate(updateRequest.date);
    if (updateRequest.date_limite) event.date_limite = assetDate(updateRequest.date_limite);
    if (updateRequest.status) event.status = updateRequest.status;
    if (updateRequest.max_participants) event.max_participants = updateRequest.max_participants;

    if (updateRequest.categoryId) {
      const category = await AppDataSource.getRepository(CategoryEvent).findOneBy({ id: updateRequest.categoryId });
      if (!category) {
        res.status(400).json({ success: false, message: `Category ${updateRequest.categoryId} not found.` });
        return
      }
      event.category = category;
    }

    await eventRepository.save(event);

    res.status(200).json({ success: true, data: event });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /events/{id}:
   *   delete:
   *     summary: Supprimer un événement
   *     description: Supprime un événement existant en fonction de son identifiant unique
   *     tags:
   *       - Événements
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique de l'événement à supprimer
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     responses:
   *       200:
   *         description: Événement supprimé avec succès
   *       400:
   *         description: Requête invalide (ID incorrect)
   *       404:
   *         description: Événement non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = GetEventValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const getRequest = validation.value;
    const eventRepository = AppDataSource.getRepository(Event);

    const event = await eventRepository.findOneBy({ id: getRequest.id });
    if (event === null) {
      res.status(404).send({ success: false, message: `event ${getRequest.id} not found` });
      return;
    }

    const groupRepository = AppDataSource.getRepository(GroupChat);
    const group = await groupRepository.findOneBy({ event: { id: event.id } });

    if (group === null) {
      res.status(404).send({ success: false, message: `group chat not found` });
      return;
    }

    await groupRepository.delete(group.id);
    await eventRepository.delete(event.id);

    res.status(200).json({ success: true, message: `event ${getRequest.id} deleted` });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getAllEvents(req: Request, res: Response) {
  /**
   * @swagger
   * /events:
   *   get:
   *     summary: Récupérer tous les événements
   *     description: Retourne la liste de tous les événements avec leurs détails (catégorie, organisateur, quartier, etc.).
   *     tags:
   *       - Événements
   *     responses:
   *       200:
   *         description: Liste des événements récupérée avec succès
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = GetEventByQuartierValidation.validate({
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
    const eventRepository = AppDataSource.getRepository(Event);

    const query = eventRepository
      .createQueryBuilder("event")
      .leftJoinAndSelect("event.category", "category")
      .leftJoinAndSelect("event.organisateur", "organisateur")
      .leftJoinAndSelect("event.participants", "participants")
      .leftJoinAndSelect("event.quartier", "quartier")
      .leftJoinAndSelect("event.groupChat", "groupchat")
      .select([
        "event.id",
        "event.titre",
        "event.description",
        "event.lieu",
        "event.date",
        "event.date_limite",
        "event.status",
        "event.createdAt",
        "event.image",
        "event.max_participants",

        "category.id",
        "category.nom",

        "organisateur.id",
        "organisateur.nom",
        "organisateur.prenom",
        "organisateur.email",
        "organisateur.avatar",
        "organisateur.status",

        "participants.id",
        "participants.nom",
        "participants.prenom",

        "quartier.id",
        "quartier.nom",

        "groupchat.id",
        "groupchat.nom",

      ])
      .where("quartier.id = :quartierId", { quartierId: getRequest.quartierId })
      .orderBy("event.createdAt", "DESC")
      .skip(skip)
      .take(limit);

    if (getRequest.globalFilter) {
      const search = `%${getRequest.globalFilter}%`;
      const searchStart = `${getRequest.globalFilter}%`;

      query.andWhere(
        `(event.titre ILIKE :search OR event.description ILIKE :search OR event.titre ILIKE :searchStart OR event.description ILIKE :searchStart)`,
        { search, searchStart }
      );
    }

    if (getRequest.startDate && getRequest.dateLimited) {
      const startDate = new Date(getRequest.startDate);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(getRequest.dateLimited);
      endDate.setHours(23, 59, 59, 999);

      query.andWhere(
        "event.date <= :endDate AND event.date_limite >= :startDate",
        { startDate, endDate }
      );

    } else if (getRequest.startDate) {
      const startDate = new Date(getRequest.startDate);
      startDate.setHours(0, 0, 0, 0);

      query.andWhere("event.date >= :startDate", { startDate });

    } else if (getRequest.dateLimited) {
      const endDate = new Date(getRequest.dateLimited);
      endDate.setHours(23, 59, 59, 999);

      query.andWhere("event.date_limite <= :endDate", { endDate });
    }

    if (getRequest.categoryId) {
      query.andWhere("category.id = :categoryId", { categoryId: Number(getRequest.categoryId) });
    }

    if (getRequest.max_participants) {
      query.andWhere("event.max_participants = :max_participants", { max_participants: Number(getRequest.max_participants) });
    }

    if (getRequest.createdAt) {
      const rawDate = new Date(getRequest.createdAt);
      rawDate.setHours(0, 0, 0, 0);

      const endDate = new Date(rawDate);
      endDate.setHours(23, 59, 59, 999);

      query.andWhere("event.createdAt BETWEEN :startDate AND :endDate", {
        startDate: rawDate,
        endDate: endDate,
      });
    }

    const [events, total] = await query.getManyAndCount();

    res.status(200).json({
      success: true,
      data: events,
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

export async function participateToEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /events/{id}/participate:
   *   post:
   *     summary: Participer à un événement
   *     description: Permet à un utilisateur de participer à un événement spécifique en utilisant l'identifiant de l'événement
   *     tags:
   *       - Participation
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique de l'événement auquel l'utilisateur souhaite participer
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     responses:
   *       200:
   *         description: Participation enregistrée avec succès
   *       400:
   *         description: Requête invalide (eventId ou userId incorrects)
   *       404:
   *         description: Événement non trouvé ou utilisateur non autorisé à participer
   *       409:
   *         description: L'utilisateur a déjà participé à cet événement
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = CreateParticipateEventValidation.validate({
      organisateurId: res.locals.user.userId,
      eventId: req.params.eventId,
    });

    if (validation.error) {
      res.status(400).json({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const { organisateurId, eventId } = validation.value;
    const eventRepository = AppDataSource.getRepository(Event);
    const groupRepository = AppDataSource.getRepository(GroupChat);

    const event = await eventRepository.findOne({
      where: { id: eventId },
      relations: ['organisateur', 'participants', 'groupChat'],
    });

    if (!event) {
      res.status(404).json({ success: false, message: "Event not found" });
      return;
    }

    if (event.organisateur?.id === organisateurId) {
      res.status(400).json({ success: false, message: "Vous ne pouvez pas participer à votre propre événement" });
      return;
    }

    const existing = await eventRepository
      .createQueryBuilder()
      .relation(Event, "participants")
      .of(eventId)
      .loadMany();

    if (existing.some(user => user.id === organisateurId)) {
      res.status(400).json({
        success: false, message: "Vous avez déjà participé à cet événement", data: {
          groupChatId: event?.groupChat?.id
        }
      });
      return;
    }

    await eventRepository
      .createQueryBuilder()
      .relation(Event, "participants")
      .of(eventId)
      .add(organisateurId);


    if (event.groupChat) {
      await groupRepository
        .createQueryBuilder()
        .relation(GroupChat, "members")
        .of(event.groupChat?.id)
        .add(organisateurId);
    }

    const updatedEvent = await eventRepository.findOne({
      where: { id: eventId },
      relations: ['organisateur', 'participants', 'groupChat'],
    });

    if (!updatedEvent?.organisateur?.id) {
      console.warn("Organisateur ID is undefined, skipping interaction creation.");
    } else {
      try {
        await InteractionService.createInteraction(
          organisateurId,
          eventId,
          InteractionType.PARTICIPATE_EVENT,
          "Event"
        );
      } catch (neo4jError) {
        console.warn("Erreur lors de l'enregistrement dans Neo4j :", neo4jError);
      }
    }

    res.status(200).json({
      success: true,
      message: "Participation enregistrée",
      data: {
        groupChatId: updatedEvent?.groupChat?.id
      },
    });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteParticipateToEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /events/{id}/participate:
   *   delete:
   *     summary: Retirer la participation d'un événement
   *     description: Permet à un utilisateur de se retirer d'un événement auquel il a précédemment participé
   *     tags:
   *       - Participation
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique de l'événement dont l'utilisateur souhaite se retirer
   *         example: "d4f7aa3b-9bc9-42a6-b6a3-51b91c658b6b"
   *     responses:
   *       200:
   *         description: Participation retirée avec succès
   *       400:
   *         description: Requête invalide (eventId incorrect ou utilisateur non inscrit)
   *       404:
   *         description: Événement non trouvé ou l'utilisateur n'était pas inscrit
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = CreateParticipateEventValidation.validate({
      organisateurId: res.locals.user.userId,
      eventId: req.params.eventId,
    });

    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const { organisateurId, eventId } = validation.value;

    const eventRepository = AppDataSource.getRepository(Event);

    const existing = await eventRepository
      .createQueryBuilder("event")
      .relation(Event, "participants")
      .of(eventId)
      .loadMany();

    if (!existing.some(user => user.id === organisateurId)) {
      res.status(400).send({ success: false, message: "You are not subscribed to this event" });
      return;
    }

    await eventRepository
      .createQueryBuilder()
      .relation(Event, "participants")
      .of(eventId)
      .remove(organisateurId);

    res.status(200).json({ success: true, message: "Participation canceled" });

  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getAllEventAdmin(req: Request, res: Response) {
  try {
    const getRequest = req.query;
    const eventRepository = AppDataSource.getRepository(Event);

    const query = eventRepository
      .createQueryBuilder("event")
      .leftJoinAndSelect("event.category", "category")
      .leftJoinAndSelect("event.organisateur", "organisateur")
      .leftJoinAndSelect("event.participants", "participants")
      .leftJoinAndSelect("event.quartier", "quartier")
      .leftJoinAndSelect("event.groupChat", "groupchat")
      .select([
        "event.id",
        "event.titre",
        "event.description",
        "event.lieu",
        "event.date",
        "event.date_limite",
        "event.status",
        "event.createdAt",
        "event.image",
        "event.max_participants",

        "category.id",
        "category.nom",

        "organisateur.id",
        "organisateur.nom",
        "organisateur.prenom",
        "organisateur.email",
        "organisateur.avatar",
        "organisateur.status",

        "participants.id",
        "participants.nom",
        "participants.prenom",

        "quartier.id",
        "quartier.nom",

        "groupchat.id",
        "groupchat.nom",

      ])
      .orderBy("event.createdAt", "DESC")

    const [events, total] = await query.getManyAndCount();

    res.status(200).json({
      success: true,
      data: events,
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