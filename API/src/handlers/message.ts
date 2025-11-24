import { AppDataSource } from "../services/db/postgresClient";
import { Request, Response } from "express";
import { CreateMessageValidation, GetMessageValidation } from "../services/validators/message-validator";
import { QueryFailedError } from "typeorm";
import { Message } from "../services/db/models/pg/models/message";
import { InteractionService } from "./interaction";
import { InteractionType } from "../services/db/enums";
import { generateValidationErrorMessage } from "../services/validators";
import { GroupChat } from "../services/db/models/pg/models/groupChat";
import moderationVerification from "../services/assets/moderations/openAITools";
import { Moderation } from "../services/db/models/pg/models/moderation";

export async function createMessage(req: Request, res: Response) {
  /**
   * @swagger
   * /messages:
   *   post:
   *     summary: Envoyer un message
   *     description: Permet à un utilisateur d'envoyer un message à un autre utilisateur en fournissant le destinataire et le contenu du message
   *     tags:
   *       - Messages
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               recuPar:
   *                 type: string
   *                 format: uuid
   *                 description: Identifiant unique du destinataire du message
   *                 example: "fefaffbd-81c6-4b19-92a0-01f7d9c6a2bb"
   *               content:
   *                 type: string
   *                 description: Contenu du message à envoyer
   *                 example: "salut toi"
   *     responses:
   *       200:
   *         description: Message envoyé avec succès
   *       400:
   *         description: Requête invalide (données manquantes ou erronées)
   *       404:
   *         description: Utilisateur destinataire non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = CreateMessageValidation.validate({
      envoyerPar: res.locals.user.userId,
      recuPar: req.body.recuPar,
      content: req.body.content,
      ...req.body
    });

    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) })
      return;
    }

    const messageRequest = validation.value;

    const result = await moderationVerification(messageRequest.content);
    if (result.flagged) {
      const moderationRepository = AppDataSource.getRepository(Moderation);
      await moderationRepository.save({
        userSignale: { id: messageRequest.envoyerPar },
        raison: "Contenu inapproprié détecté",
      });
      res.status(400).send({ success: false, message: "Contenu inapproprié détecté" })
      return;
    }

    const messageRepository = AppDataSource.getRepository(Message);

    const message = await messageRepository.save({
      envoyerPar: { id: messageRequest.envoyerPar },
      recuPar: { id: messageRequest.recuPar },
      content: messageRequest.content,
      type: messageRequest.type,
      transactionService: messageRequest.transactionService ? { id: messageRequest.transactionService } : undefined,
      transactionTroc: messageRequest.transactionTroc ? { id: messageRequest.transactionTroc } : undefined,
    })

    if (message === null) {
      res.status(400).send({ success: false, message: "message not created" });
      return;
    }

    const messageWithUsers = await messageRepository
      .createQueryBuilder("message")
      .leftJoinAndSelect("message.envoyerPar", "envoyerPar")
      .leftJoinAndSelect("message.recuPar", "recuPar")
      .select([
        "message",
        "envoyerPar.id",
        "envoyerPar.nom",
        "envoyerPar.prenom",
        "envoyerPar.avatar",
        "envoyerPar.status",
        "recuPar.id",
        "recuPar.nom",
        "recuPar.prenom",
        "recuPar.avatar",
        "recuPar.status",
      ])
      .where("message.id = :id", { id: message.id })
      .getOne();

    try {
      await InteractionService.createInteraction(
        message.envoyerPar.id,
        message.recuPar.id,
        InteractionType.MESSAGE_PRIVATE,
        "User"
      );

    } catch (neo4jError) {
      console.warn("Erreur lors de l'enregistrement dans Neo4j :", neo4jError);
    }

    res.status(201).json({ success: true, data: messageWithUsers });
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

export async function getMessages(req: Request, res: Response) {
  /**
   * @swagger
   * /messages/conversation/{id}:
   *   get:
   *     summary: Obtenir la conversation avec un utilisateur
   *     description: Récupère tous les messages échangés entre l'utilisateur connecté et l'utilisateur identifié par l'ID en paramètre
   *     tags:
   *       - Messages
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique de l'autre participant à la conversation (destinataire)
   *         example: "fefaffbd-81c6-4b19-92a0-01f7d9c6a2bb"
   *     responses:
   *       200:
   *         description: Liste des messages récupérée avec succès
   *       400:
   *         description: Requête invalide (ID malformé)
   *       404:
   *         description: Aucun message trouvé ou utilisateur non valide
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = GetMessageValidation.validate({
      userId: res.locals.user.userId,
      otherUserId: req.params.userId
    });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) })
      return;
    }


    const messageRequest = validation.value;
    const messageRepository = AppDataSource.getRepository(Message);
    const messages = await messageRepository
      .createQueryBuilder("message")
      .leftJoinAndSelect("message.envoyerPar", "envoyerPar")
      .leftJoinAndSelect("message.recuPar", "recuPar")
      .leftJoinAndSelect("message.transactionTroc", "trocTransaction")
      .leftJoinAndSelect("message.transactionService", "serviceTransaction")
      .leftJoinAndSelect("serviceTransaction.service", "servicePropose")
      .leftJoinAndSelect("trocTransaction.troc", "trocPropose")
      .where(
        `(message.envoyerPar = :otherUserId AND message.recuPar = :userId)
      OR (message.envoyerPar = :userId AND message.recuPar = :otherUserId)`,
        {
          userId: messageRequest.userId,
          otherUserId: messageRequest.otherUserId,
        }
      )
      .select([
        "message.id",
        "message.content",
        "message.type",
        "message.createdAt",

        "envoyerPar.id",
        "envoyerPar.nom",
        "envoyerPar.prenom",
        "envoyerPar.avatar",
        "envoyerPar.status",

        "recuPar.id",
        "recuPar.nom",
        "recuPar.prenom",
        "recuPar.avatar",
        "recuPar.status",

        "trocTransaction.id",
        "trocTransaction.status",
        "trocTransaction.date_acceptation",

        "serviceTransaction.id",
        "serviceTransaction.status",
        "serviceTransaction.compensationType",
        "serviceTransaction.montant",
        "serviceTransaction.date_acceptation",
        "serviceTransaction.serviceEnEchange",

        "servicePropose.id",
        "servicePropose.titre",
        "servicePropose.description",
        "servicePropose.lieu",
        "servicePropose.date_debut",
        "servicePropose.date_fin",

        "trocPropose.id",
        "trocPropose.titre",
        "trocPropose.description",
        "trocPropose.objets_offerts",
        "trocPropose.objets_recherches",
      ])
      .orderBy("message.createdAt", "ASC")
      .getMany();

    res.status(200).json({ success: true, data: messages });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getUsersListMessages(req: Request, res: Response) {
  /**
   * @swagger
   * /messages/list/{id}:
   *   get:
   *     summary: Obtenir la liste des messages avec un utilisateur
   *     description: Récupère tous les utilisateurs ayant échangé des messages avec l'utilisateur connecté
   *     tags:
   *       - Messages
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique de l'autre participant à la conversation (destinataire)
   *         example: "fefaffbd-81c6-4b19-92a0-01f7d9c6a2bb"
   *     responses:
   *       200:
   *         description: Liste des messages récupérée avec succès
   *       400:
   *         description: Requête invalide (ID malformé)
   *       404:
   *         description: Aucun message trouvé ou utilisateur non valide
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = GetMessageValidation.validate({
      userId: res.locals.user.userId,
    });

    if (validation.error) {
      res.status(400).send({
        success: false,
        message: generateValidationErrorMessage(validation.error.details),
      });
      return;
    }

    const { userId } = validation.value;

    const messageRepository = AppDataSource.getRepository(Message);
    const messages = await messageRepository
      .createQueryBuilder("message")
      .leftJoinAndSelect("message.envoyerPar", "envoyerPar")
      .leftJoinAndSelect("message.recuPar", "recuPar")
      .where("envoyerPar.id = :userId OR recuPar.id = :userId", { userId })
      /* .select([
        "message",
        "envoyerPar.id",
        "envoyerPar.nom",
        "envoyerPar.prenom",
        "envoyerPar.avatar",
        "envoyerPar.status",
        "recuPar.id",
        "recuPar.nom",
        "recuPar.prenom",
        "recuPar.avatar",
        "recuPar.status",
      ]) */
      .orderBy("message.createdAt", "DESC")
      .getMany();

    const directConversations = new Map();

    messages.forEach((msg) => {
      const otherUser =
        msg.envoyerPar.id === userId ? msg.recuPar : msg.envoyerPar;

      if (!directConversations.has(otherUser.id)) {
        directConversations.set(otherUser.id, {
          participant: otherUser,
          type: "user",
          lastMessageDate: msg.createdAt,
        });
      }
    });

    const groupRepository = AppDataSource.getRepository(GroupChat);

    const userGroups = await groupRepository
      .createQueryBuilder("groupChat")
      .leftJoinAndSelect("groupChat.members", "member")
      .leftJoinAndSelect("groupChat.messages", "messages")
      .where("member.id = :userId", { userId })
      .getMany();

    const groupConversations = new Map();

    userGroups.forEach((group) => {
      const sortedMessages = group.messages?.length
        ? group.messages.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        : [];

      const lastMessage = sortedMessages[0] || null;

      groupConversations.set(group.id, {
        type: "group",
        group: {
          id: group.id,
          nom: group.nom,
        },
        lastMessageDate: lastMessage?.createdAt || null,
      });
    });

    const allConversations = [
      ...directConversations.values(),
      ...groupConversations.values(),
    ];

    allConversations.sort((a, b) => {
      if (!a.lastMessageDate) return 1;
      if (!b.lastMessageDate) return -1;
      return b.lastMessageDate.getTime() - a.lastMessageDate.getTime();
    });

    res.status(200).json({
      success: true,
      data: allConversations,
    });
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}