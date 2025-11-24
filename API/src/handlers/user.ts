import { Response, Request } from "express";
import { AppDataSource } from "../services/db/postgresClient";
import { User } from "../services/db/models/pg/models/user";
import { UpdateUserValidation, GetUserValidation, UpdateUserRoleValidation } from "../services/validators/user-validator";
import { Role } from "../services/db/models/pg/models/role";
import { generateValidationErrorMessage, PaginationValidation } from "../services/validators";
import { StatusUser, TypeRole } from "../services/db/enums";
import { Troc } from "../services/db/models/pg/models/troc";
import { Service } from "../services/db/models/pg/models/service";
import { Event } from "../services/db/models/pg/models/event";

export async function setUserOnline(userId: string) {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOneBy({ id: userId });

  if (!user) {
    throw new Error(`User with id ${userId} not found`);
  }

  user.status = StatusUser.ONLINE;
  await userRepo.save(user);
}

export async function setUserOffline(userId: string) {
  const userRepo = AppDataSource.getRepository(User);
  const user = await userRepo.findOneBy({ id: userId });

  if (!user) {
    throw new Error(`User with id ${userId} not found`);
  }

  user.status = StatusUser.OFFLINE;
  await userRepo.save(user);
}

export async function getUser(req: Request, res: Response) {
  try {
    const validation = GetUserValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }
    const { id } = validation.value;
    const userRepository = AppDataSource.getRepository(User);
    const trocRepository = AppDataSource.getRepository(Troc);
    const serviceRepository = AppDataSource.getRepository(Service);
    const eventRepository = AppDataSource.getRepository(Event);

    const [trocs, services, events, user] = await Promise.all([
      trocRepository
        .createQueryBuilder("troc")
        .leftJoinAndSelect("troc.proposeur", "proposeur")
        .leftJoinAndSelect("troc.quartier", "quartier")
        .where("proposeur.id = :id", { id })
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
        .getMany(),

      serviceRepository
        .createQueryBuilder("service")
        .leftJoinAndSelect("service.prestataire", "prestataire")
        .leftJoinAndSelect("service.category", "category")
        .leftJoinAndSelect("service.quartier", "quartier")
        .where("prestataire.id = :id", { id })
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
        .getMany(),

      eventRepository
        .createQueryBuilder("event")
        .leftJoinAndSelect("event.category", "category")
        .leftJoinAndSelect("event.organisateur", "organisateur")
        .leftJoinAndSelect("event.participants", "participants")
        .leftJoinAndSelect("event.quartier", "quartier")
        .leftJoinAndSelect("event.groupChat", "groupchat")
        .where("organisateur.id = :id", { id })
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
        .getMany(),

      userRepository
        .createQueryBuilder("user")
        .leftJoinAndSelect("user.ville", "ville")
        .where("user.id = :id", { id })
        .select([
          "user.id",
          "user.nom",
          "user.prenom",
          "user.email",
          "user.avatar",
          "user.adresse",
          "ville.id",
          "ville.nom",
        ])
        .getOne()
    ]);

    if (!user) {
      res.status(404).json({ success: false, message: `Utilisateur ${id} introuvable.` });
      return
    }

    res.status(200).json({
      success: true,
      data: { user, trocs, services, events }
    });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function updateUser(req: Request, res: Response) {
  /**
   * @swagger
   * /users/{id}:
   *   patch:
   *     summary: Mettre à jour les informations d'un utilisateur
   *     description: Permet de modifier certaines informations d'un utilisateur existant en fournissant son ID. Le champ `avatar` accepte un fichier image
   *     tags:
   *       - Utilisateurs
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Identifiant unique de l'utilisateur
   *         example: "123e4567-e89b-12d3-a456-426614174000"
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               nom:
   *                 type: string
   *                 description: Nom de famille de l'utilisateur
   *                 example: "Doe"
   *               prenom:
   *                 type: string
   *                 description: Prénom de l'utilisateur
   *                 example: "John"
   *               email:
   *                 type: string
   *                 format: email
   *                 description: Adresse email unique de l'utilisateur
   *                 example: "john.doe@example.com"
   *               avatar:
   *                 type: string
   *                 format: binary
   *                 description: Avatar (image)
   *               status:
   *                 type: string
   *                 enum: [online, offline]
   *                 description: Statut de l'utilisateur
   *                 example: "online"
   *               adresse:
   *                 type: string
   *                 description: Adresse de l'utilisateur
   *                 example: "12 rue de Paris"
   *     responses:
   *       200:
   *         description: Utilisateur mis à jour avec succès
   *       400:
   *         description: Requête invalide (erreur de validation)
   *       404:
   *         description: Utilisateur non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = UpdateUserValidation.validate({ ...req.params, ...req.body });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const updateRequest = validation.value;
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOneBy({ id: updateRequest.id });
    if (user === null) {
      res.status(404).send({ success: false, message: `user ${updateRequest.id} not found` });
      return;
    }

    if (updateRequest.nom) user.nom = updateRequest.nom;
    if (updateRequest.prenom) user.prenom = updateRequest.prenom;
    if (updateRequest.email) user.email = updateRequest.email;
    /* if (updateRequest.avatar) user.avatar = updateRequest.avatar; */
    if (updateRequest.status) user.status = updateRequest.status;
    if (updateRequest.adresse) user.adresse = updateRequest.adresse;

    await userRepository.save(user);

    res.status(200).json({ success: true, data: user });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteUser(req: Request, res: Response) {
  /**
   * @swagger
   * /users/{id}:
   *   delete:
   *     summary: Supprimer un utilisateur
   *     description: Supprime un utilisateur existant en fournissant son identifiant unique
   *     tags:
   *       - Utilisateurs
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Identifiant unique de l'utilisateur
   *         example: "123e4567-e89b-12d3-a456-426614174000"
   *     responses:
   *       200:
   *         description: Utilisateur supprimé avec succès
   *       400:
   *         description: Requête invalide (erreur de validation)
   *       404:
   *         description: Utilisateur non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = GetUserValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return
    }

    const getRequest = validation.value;
    const userRepository = AppDataSource.getRepository(User);

    const user = await userRepository.findOneBy({ id: getRequest.id });
    if (!user) {
      res.status(404).send({ success: false, message: `User ${getRequest.id} not found` });
      return
    }

    await userRepository.delete(getRequest.id);

    res.status(200).json({ success: true, message: `User ${getRequest.id} deleted` });
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getAll(req: Request, res: Response) {
  /**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Obtenir la liste de tous les utilisateurs
 *     description: Permet à un administrateur de récupérer tous les utilisateurs inscrits sur la plateforme
 *     tags:
 *       - Administration
 *     responses:
 *       200:
 *         description: Liste des utilisateurs récupérée avec succès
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

    const userRepository = AppDataSource.getRepository(User);
    const getValueRequest = validation.value;
    const page = getValueRequest.page;
    const limit = getValueRequest.limit;
    const skip = (page - 1) * limit;

    const [users, total] = await userRepository
      .createQueryBuilder("user")
      .leftJoinAndSelect("user.ville", "ville")
      .leftJoinAndSelect("user.role", "role")
      .leftJoinAndSelect("user.quartier", "quartier")
      .select([
        "user.id",
        "user.nom",
        "user.prenom",
        "user.email",
        "user.adresse",
        "user.avatar",
        "user.status",
        "quartier.id",
        "quartier.nom",
        "role.id",
        "role.type",
        "ville.id",
        "ville.nom",
      ])
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getUserAdmin(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/users/{id}:
   *   get:
   *     summary: Obtenir les informations d’un utilisateur
   *     description: Permet à un administrateur de consulter les détails d’un utilisateur spécifique en utilisant son identifiant
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID de l'utilisateur
   *         schema:
   *           type: string
   *           format: uuid
   *         example: "fefaffbd-81c6-4b19-92a0-01f7d9c6a2bb"
   *     responses:
   *       200:
   *         description: Informations de l'utilisateur récupérées avec succès
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Utilisateur non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = GetUserValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }
    const getRequest = validation.value;
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { id: getRequest.id },
      relations: ["sanctions", "tokens", "role", "ville", "quartier", "groupChats", "posts"],
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        avatar: true,
        status: true,
        adresse: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return
    }

    res.status(200).json({ success: true, data: user });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function updateRole(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/users/{id}/role:
   *   patch:
   *     summary: Modifier le rôle d’un utilisateur
   *     description: Permet à un administrateur de modifier le rôle d’un utilisateur spécifique en fonction de son identifiant
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID de l'utilisateur dont on souhaite modifier le rôle
   *         example: "fefaffbd-81c6-4b19-92a0-01f7d9c6a2bb"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               role:
   *                 type: string
   *                 description: Nouveau rôle de l'utilisateur
   *                 example: "admin"
   *     responses:
   *       200:
   *         description: Rôle de l'utilisateur mis à jour avec succès
   *       400:
   *         description: Requête invalide (rôle manquant ou incorrect)
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Utilisateur non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = UpdateUserRoleValidation.validate({
      userId: req.params.id,
      role: req.body.role
    });
    if (validation.error) {
      res.status(400).send({
        success: false,
        message: generateValidationErrorMessage(validation.error.details)
      });
      return;
    }

    const { userId, role } = validation.value;

    const userRepository = AppDataSource.getRepository(User);
    const roleRepository = AppDataSource.getRepository(Role);

    if (!Object.values(TypeRole).includes(role as TypeRole)) {
      res.status(400).send({ success: false, message: "Type de rôle invalide" });
      return;
    }

    const roleEnum = role as TypeRole;
    const roleEntity = await roleRepository.findOneBy({ type: roleEnum });

    if (!roleEntity) {
      res.status(404).send({ success: false, message: "Rôle introuvable" });
      return;
    }

    const user = await userRepository.findOneBy({ id: userId });
    if (!user) {
      res.status(404).send({ success: false, message: "Utilisateur introuvable" });
      return;
    }

    user.role = roleEntity;
    await userRepository.save(user);

    res.status(200).json({
      success: true,
      message: "Rôle de l'utilisateur mis à jour avec succès"
    });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getInfoUser(req: Request, res: Response) {
  try {
    const validation = GetUserValidation.validate({
      id: res.locals.user.userId
    });

    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const { id } = validation.value;
    const userRepository = AppDataSource.getRepository(User);
    const trocRepository = AppDataSource.getRepository(Troc);
    const serviceRepository = AppDataSource.getRepository(Service);
    const eventRepository = AppDataSource.getRepository(Event);

    const [trocs, services, events, user] = await Promise.all([
      trocRepository
        .createQueryBuilder("troc")
        .leftJoinAndSelect("troc.proposeur", "proposeur")
        .leftJoinAndSelect("troc.quartier", "quartier")
        .where("proposeur.id = :id", { id })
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
        .getMany(),

      serviceRepository
        .createQueryBuilder("service")
        .leftJoinAndSelect("service.prestataire", "prestataire")
        .leftJoinAndSelect("service.category", "category")
        .leftJoinAndSelect("service.quartier", "quartier")
        .where("prestataire.id = :id", { id })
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
        .getMany(),

      eventRepository
        .createQueryBuilder("event")
        .leftJoinAndSelect("event.category", "category")
        .leftJoinAndSelect("event.organisateur", "organisateur")
        .leftJoinAndSelect("event.participants", "participants")
        .leftJoinAndSelect("event.quartier", "quartier")
        .leftJoinAndSelect("event.groupChat", "groupchat")
        .where("organisateur.id = :id", { id })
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
        .getMany(),

      userRepository
        .createQueryBuilder("user")
        .leftJoinAndSelect("user.ville", "ville")
        .where("user.id = :id", { id })
        .select([
          "user.id",
          "user.nom",
          "user.prenom",
          "user.email",
          "user.avatar",
          "user.adresse",
          "ville.id",
          "ville.nom",
        ])
        .getOne()
    ]);

    if (!user) {
      res.status(404).json({ success: false, message: `Utilisateur ${id} introuvable.` });
      return
    }

    res.status(200).json({
      success: true,
      data: { user, trocs, services, events }
    });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}