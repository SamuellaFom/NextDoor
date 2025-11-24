import { Request, Response } from "express";
import { compare, hash } from "bcrypt";
import { sign, verify } from "jsonwebtoken";
import { LoginUserValidation, getUserValidation, CreateUserValidation } from "../services/validators/auth-validator";
import { AppDataSource } from "../services/db/postgresClient";
import { User } from "../services/db/models/pg/models/user";
import { Token } from "../services/db/models/pg/models/token";
import dotenv from 'dotenv';
import { QueryFailedError } from "typeorm";
import { TypeRole, TypeSanction } from "../services/db/enums";
import { Role } from "../services/db/models/pg/models/role";
import { uploadFile } from "../services/files/s3Service";
import { generateValidationErrorMessage } from "../services/validators";

dotenv.config();

export async function login(req: Request, res: Response) {
  /**
   * @swagger
   * tags:
   *   - Authentification
   * description: Permet à un utilisateur de se connecter en fournissant une adresse e-mail et un mot de passe valides
   *
   * /auth/signin:
   *   post:
   *     summary: Connexion de l'utilisateur
   *     tags: [Authentification]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               email:
   *                 type: string
   *                 format: email
   *                 example: "john.doe@gmail.com"
   *                 description: "Adresse e-mail de l'utilisateur"
   *               password:
   *                 type: string
   *                 example: "password123"
   *                 description: "Mot de passe de l'utilisateur"
   *             required:
   *               - email
   *               - password
   *     responses:
   *       200:
   *         description: OK
   *       400:
   *         description: Bad Request
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden
   *       500:
   *         description: Internal Server Error
   */
  try {
    const validation = LoginUserValidation.validate(req.body);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) })
      return
    }

    const loginRequest = validation.value
    const userRepository = AppDataSource.getRepository(User);
    const user = await userRepository.findOne({
      where: { email: loginRequest.email },
      relations: ["sanctions"]
    })

    if (user === null) {
      res.status(400).send({ success: false, message: "Email or password is incorrect" });
      return
    }

    const isValid = await compare(loginRequest.password, user.password);
    if (!isValid) {
      res.status(400).send({ success: false, message: "Email or password is incorrect" });
      return
    }

    const secret = process.env.SECRET;
    if (!secret) {
      console.error("JWT SECRET is not defined");
      res.status(500).send({ success: false, message: "Internal server error" });
      return
    }

    const now = new Date();

    for (const sanction of user.sanctions) {
      if (sanction.type === TypeSanction.BANNISSEMENT_DEFINITIF) {
        console.warn(`User ${user.id} login blocked: Permanent ban`);
        res.status(403).send({ success: false, message: "Vous êtes définitivement banni." });
        return;
      }

      if (
        sanction.type === TypeSanction.BANNISSEMENT_TEMPORAIRE &&
        sanction.dateFin &&
        sanction.dateFin > now
      ) {
        console.warn(`User ${user.id} login blocked: Temporary ban until ${sanction.dateFin}`);
        res.status(403).send({ success: false, message: "Vous êtes temporairement banni." });
        return;
      }
    }

    const accessToken = sign({ userId: user.id, role: user.role.type, quartier: user.quartier.id }, secret, { expiresIn: '5m' })
    const refreshToken = sign({ userId: user.id, role: user.role.type, quartier: user.quartier.id }, secret, { expiresIn: '5d' })

    const tokenRepository = AppDataSource.getRepository(Token)
    await tokenRepository.save({
      token: accessToken,
      user: user
    });

    await tokenRepository.save({
      token: refreshToken,
      user: user
    });

    res.cookie('accessToken', accessToken, {
      /* httpOnly: true, */
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 1000
    });

    res.cookie('refreshToken', refreshToken, {
      /* httpOnly: true, */
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 5 * 24 * 60 * 60 * 1000
    });

    res.status(201).json({ success: true, message: "Logged in successfully" });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal error" })
  }
}

export async function logout(req: Request, res: Response) {
  /**
   * @swagger
   * /auth/logout:
   *   get:
   *     summary: Déconnexion de l'utilisateur
   *     description: Permet à un utilisateur connecté de se déconnecter
   *     tags:
   *       - Authentification
   *     responses:
   *       200:
   *         description: OK
   *       400:
   *         description: Bad Request
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden
   *       500:
   *         description: Internal Server Error
   */
  try {
    const validation = getUserValidation.validate({ id: res.locals.user.userId });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return
    }

    const logoutRequest = validation.value;
    const userRepository = AppDataSource.getRepository(User);
    const tokenRepository = AppDataSource.getRepository(Token);

    const user = await userRepository.findOne({ where: { id: logoutRequest.id } });
    if (user === null) {
      res.status(404).send({ success: false, message: `user ${logoutRequest.id} not found` });
      return
    }

    await tokenRepository.delete({ user: { id: user.id } });

    res.status(200).send({ success: true, message: "user logged out, all tokens deleted" });

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function createUser(req: Request, res: Response) {
  /**
  * @swagger
  * /users:
  *   post:
  *     summary: Créer un nouvel utilisateur
  *     description: Permet de créer un nouvel utilisateur avec ses informations personnelles. Cette route nécessite des informations complètes, notamment le prénom, le nom de famille, l'email et le mot de passe
  *     tags:
  *       - Utilisateurs
  *     requestBody:
  *       required: true
  *       content:
  *         multipart/form-data:
  *           schema:
  *             type: object
  *             properties:
  *               prenom:
  *                 type: string
  *                 description: Prénom de l'utilisateur
  *                 example: "John"
  *               nom:
  *                 type: string
  *                  example: "Doe"
  *               email:
  *                 type: string
  *                 format: email
  *                 description: Adresse email unique de l'utilisateur. L'email doit être valide et ne pas être utilisé par un autre utilisateur
  *                 example: "john.doe@gmail.com"
  *               password:
  *                 type: string
  *                 description: Mot de passe de l'utilisateur. Il doit comporter au moins 8 caractères.
  *                 example: "password123"
  *               status:
  *                 type: string
  *                 description: Statut de l'utilisateur (online, offline)
  *                 example: "offline"
  *               adresse:
  *                 type: string
  *                 description: Adresse de l'utilisateur 
  *                 example: "12 rue de Marseille"
  *               villeId:
  *                 type: integer
  *                 description: ID de la ville
  *                 example: 1
  *               quartierId:
  *                 type: integer
  *                 description: ID du quartier
  *                 example: 3
  *               avatar:
  *                 type: string
  *                 format: binary
  *                 description: Avatar (image)
  *             required:
  *               - prenom
  *               - nom
  *               - email
  *               - password
  *               - status
  *               - adresse
  *               - villeId
  *               - quartierId
  *               - avatar
  *     responses:
  *       201:
  *         description: Utilisateur créé avec succès
  *       400:
  *         description: Requête invalide
  *       409:
  *         description: L'email est déjà utilisé par un autre utilisateur
  *       500:
  *         description: Erreur interne du serveur
  */
  try {
    const validation = CreateUserValidation.validate(req.body);

    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return
    }

    const createUserRequest = validation.value;
    const hashedPassword = await hash(createUserRequest.password, 10)
    const userRepository = AppDataSource.getRepository(User);
    const roleRepository = AppDataSource.getRepository(Role);

    let role: Role;
    let avatarUrl;

    if (createUserRequest.roleId) {
      const foundRole = await roleRepository.findOneBy({ id: createUserRequest.roleId });
      if (!foundRole) {
        res.status(404).send({ success: false, message: "Role not found" });
        return;
      }
      role = foundRole;

    } else {
      const foundRole = await roleRepository.findOneBy({ type: TypeRole.UTILISATEUR });
      if (!foundRole) {
        res.status(500).send({ success: false, message: "Default role does not exist" });
        return
      }
      role = foundRole;
    }

    if (req.file) {
      avatarUrl = await uploadFile({ file: req.file, folder: "NextDoor/avatars" });
    }

    const user = await userRepository.save({
      nom: createUserRequest.nom,
      prenom: createUserRequest.prenom,
      email: createUserRequest.email,
      password: hashedPassword,
      avatar: avatarUrl,
      status: createUserRequest.status,
      adresse: createUserRequest.adresse,
      ville: { id: createUserRequest.villeId },
      quartier: { id: createUserRequest.quartierId },
      role: role
    });

    if (user === null) {
      res.status(400).send({ success: false, message: "user not created" });
      return
    }

    res.status(201).json({ success: true, data: user })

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

export async function getUser(req: Request, res: Response) {
  /**
   * @swagger
   * /users/{id}:
   *   get:
   *     summary: Obtenir les informations d'un utilisateur
   *     description: Permet d'obtenir les informations d'un utilisateur spécifique en fournissant son ID
   *     tags:
   *       - Utilisateurs
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: Identifiant unique de l'utilisateur
   *         example: "123e4567-e89b-12d3-a456-426614174000"
   *     responses:
   *       200:
   *         description: OK
   *       400:
   *         description: Requête invalide
   *       401:
   *         description: Non autorisé
   *       403:
   *         description: Accès interdit
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = getUserValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return
    }

    const getRequest = validation.value;
    const userRepository = AppDataSource.getRepository(User);

    const user = await userRepository.findOne({ where: { id: getRequest.id } });
    if (user === null) {
      res.status(404).send({ success: false, message: `user ${getRequest.id} not found` });
      return
    }

    res.status(200).json({ success: true, data: user })

  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}


export async function refreshToken(req: Request, res: Response) {
  /**
   * @swagger
   * tags:
   *   - Authentification
   * description: Permet d'obtenir un nouveau jeton d'accès à partir d'un jeton de rafraîchissement valide
   *
   * /auth/refresh-token:
   *   get:
   *     summary: Obtention d'un nouveau jeton d'accès
   *     tags: [Authentification]
   *     responses:
   *       200:
   *         description: OK
   *       400:
   *         description: Bad Request
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden
   *       500:
   *         description: Internal Server Error
   */
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      res.status(401).send({ success: false, message: 'Refresh token missing' });
      return;
    }

    const secret = process.env.SECRET;
    if (!secret) {
      console.error("JWT SECRET is not defined");
      res.status(500).send({ success: false, message: "Internal server error" });
      return;
    }

    const tokenRepository = AppDataSource.getRepository(Token);
    const tokenRecord = await tokenRepository.findOne({ where: { token: refreshToken } });

    if (!tokenRecord) {
      res.status(403).send({ success: false, message: 'Invalid refresh token' });
      return;
    }

    verify(refreshToken, secret, async (err: any, decoded: any) => {
      if (err) {
        res.status(403).send({ success: false, message: 'Invalid refresh token' });
        return;
      }

      const userRepository = AppDataSource.getRepository(User);
      const user = await userRepository.findOne({ where: { id: decoded.userId } });

      if (!user) {
        res.status(404).send({ success: false, message: "User not found" });
        return;
      }

      const newAccessToken = sign({ userId: user.id, role: user.role.type, quartier: user.quartier.id }, secret, { expiresIn: '5m' });

      const newRefreshToken = sign({ userId: user.id, role: user.role.type, quartier: user.quartier.id }, secret, { expiresIn: '5d' });

      await tokenRepository.delete({ user: { id: user.id } });

      await tokenRepository.save({ token: newRefreshToken, user });

      await tokenRepository.save({ token: newAccessToken, user });

      res.cookie('refreshToken', newRefreshToken, {
        /* httpOnly: true, */
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: `/`,
        maxAge: 5 * 24 * 60 * 60 * 1000
      });

      res.cookie('accessToken', newAccessToken, {
        /* httpOnly: true, */
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: `/`,
        maxAge: 60 * 60 * 1000
      });

      res.status(200).send({
        success: true
      });
    });

  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
    }
    res.status(500).send({ success: false, message: "Internal error" });
  }
}