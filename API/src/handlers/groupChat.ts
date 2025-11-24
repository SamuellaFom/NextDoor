import { Request, Response } from "express";
import { GroupChat } from "../services/db/models/pg/models/groupChat";
import { GroupMessage } from "../services/db/models/pg/models/groupMessage";
import { AppDataSource } from "../services/db/postgresClient";
import { CreateGroupMessageValidation } from "../services/validators/groupChat-validator";
import { QueryFailedError } from "typeorm";
import { generateValidationErrorMessage } from "../services/validators";
import { InteractionService } from "./interaction";
import { InteractionType } from "../services/db/enums";
import moderationVerification from "../services/assets/moderations/openAITools";
import { Moderation } from "../services/db/models/pg/models/moderation";

export async function createGroupMessage(req: Request, res: Response) {
  /**
   * @swagger
   * /groupchats/{postId}/messages:
   *   post:
   *     summary: Envoyer un message dans un groupe de discussion
   *     description: Permet à un utilisateur d’envoyer un message dans le groupe de discussion associé à un post
   *     tags:
   *       - GroupChats
   *     parameters:
   *       - name: postId
   *         in: path
   *         required: true
   *         description: ID du post lié au groupe de discussion
   *         example: "ad67d5d1-2c8d-42f5-b24f-0798cfcf6d00"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               content:
   *                 type: string
   *                 description: Contenu du message à envoyer
   *                 example: "très content d'être là pour la sortie"
   *               groupChatId:
   *                 type: string
   *                 format: uuid
   *                 description: Identifiant du groupe de discussion
   *                 example: "3b2e8874-73ab-4d4c-9a5f-2fd48ad58837"
   *             required:
   *               - content
   *               - groupChatId
   *     responses:
   *       201:
   *         description: Message envoyé avec succès dans le groupe de discussion
   *       400:
   *         description: Requête invalide (champ manquant ou mal formé)
   *       404:
   *         description: Groupe de discussion ou post introuvable
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = CreateGroupMessageValidation.validate({ userId: res.locals.user.userId, ...req.params, ...req.body, });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const createRequest = validation.value;

    const groupChatRepository = AppDataSource.getRepository(GroupChat);
    const groupChat = await groupChatRepository
      .createQueryBuilder("groupchat")
      .leftJoinAndSelect("groupchat.members", "participant")
      .where("groupchat.id = :groupChatId", { groupChatId: createRequest.groupChatId })
      .andWhere("participant.id = :userId", { userId: createRequest.userId })
      .getOne();

    if (!groupChat) {
      res.status(403).json({ success: false, message: "Access denied: You are not a member of this group" });
      return;
    }

    const result = await moderationVerification(createRequest.content);
    if (result.flagged) {
      const moderationRepository = AppDataSource.getRepository(Moderation);
      await moderationRepository.save({
        userSignale: { id: createRequest.userId },
        raison: "Contenu inapproprié détecté",
      });
      res.status(400).send({ success: false, message: "Contenu inapproprié détecté" })
      return;
    }

    const groupMessageRepository = AppDataSource.getRepository(GroupMessage);
    const messageGroup = await groupMessageRepository.save({
      content: createRequest.content,
      groupChat: { id: createRequest.groupChatId },
      envoyerPar: { id: createRequest.userId },
    })

    if (messageGroup === null) {
      res.status(400).send({ success: false, message: "message group not created" });
      return;
    }

    const messages = await groupMessageRepository
      .createQueryBuilder("message")
      .leftJoinAndSelect("message.envoyerPar", "envoyerPar")
      .leftJoinAndSelect("message.groupChat", "groupChat")
      .where("message.id = :messageId", { messageId: messageGroup.id })
      .getOne();

    try {
      await InteractionService.createInteraction(
        createRequest.userId,
        createRequest.groupChatId,
        InteractionType.CHAT_EVENT,
        "Group_chat"
      );

    } catch (neo4jError) {
      console.warn("Erreur lors de l'enregistrement dans Neo4j :", neo4jError);
    }

    res.status(201).send({ success: true, data: messages })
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

export async function getGroupMessages(req: Request, res: Response) {
  try {
    const { groupChatId } = req.params;
    const userId = res.locals.user.userId;

    const groupChatRepository = AppDataSource.getRepository(GroupChat);
    const groupChat = await groupChatRepository
      .createQueryBuilder("groupchat")
      .leftJoinAndSelect("groupchat.members", "member")
      .where("groupchat.id = :groupChatId", { groupChatId })
      .andWhere("member.id = :userId", { userId })
      .getOne();

    if (!groupChat) {
      res.status(403).json({ success: false, message: "Access denied: You are not a member of this group" });
      return;
    }

    const groupMessageRepository = AppDataSource.getRepository(GroupMessage);
    const messages = await groupMessageRepository
      .createQueryBuilder("message")
      .leftJoinAndSelect("message.envoyerPar", "envoyerPar")
      .leftJoinAndSelect("message.groupChat", "groupChat")
      .where("groupChat.id = :groupChatId", { groupChatId: groupChat.id })
      .orderBy("message.createdAt", "ASC")
      .getMany();

    res.status(200).json({ success: true, data: messages });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Erreur serveur interne" });
  }
}
