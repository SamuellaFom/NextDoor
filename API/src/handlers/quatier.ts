import { Request, Response } from "express";
import { getQuartierValidation, getQuartierByVilleValidation, createQuartierValidation, updateQuartierValidation } from "../services/validators/quatier-validator";
import { Quartier } from "../services/db/models/pg/models/quatier";
import { AppDataSource } from "../services/db/postgresClient";
import { Ville } from "../services/db/models/pg/models/ville";
import { generateValidationErrorMessage } from "../services/validators";

export async function getQuatiers(req: Request, res: Response) {
  /**
   * @swagger
   * /quartiers:
   *   get:
   *     summary: Obtenir la liste de tous les quartiers
   *     description: Récupère tous les quartiers disponibles dans la base de données
   *     tags:
   *       - Quartiers
   *     responses:
   *       200:
   *         description: Liste des quartiers récupérée avec succès
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const validation = getQuartierByVilleValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details)});
      return;
    }

    const getRequest = validation.value;
    const quatierRepository = AppDataSource.getRepository(Quartier);
    const quatiers = await quatierRepository.find({ where: { ville: { id: getRequest.villeId } } })

    if (quatiers.length === 0) {
      res.status(404).send({ success: false, message: "No quartier found" });
      return;
    }

    res.status(200).json({ success: true, data: quatiers });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getQuatier(req: Request, res: Response) {
  /**
   * @swagger
   * /quartiers/{id}:
   *   get:
   *     summary: Obtenir les informations d’un quartier
   *     description: Récupère les détails d’un quartier spécifique en fournissant son identifiant
   *     tags:
   *       - Quartiers
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: ID du quartier à récupérer
   *         schema:
   *           type: integer
   *         example: 1
   *     responses:
   *       200:
   *         description: Quartier trouvé avec succès
   *       404:
   *         description: Quartier non trouvé
   *       400:
   *         description: Requête invalide
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = getQuartierValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details)});
      return;
    }

    const getRequest = validation.value;
    const quatierRepository = AppDataSource.getRepository(Quartier)
    const quatier = await quatierRepository.findOne({ where: { id: getRequest.id } });

    if (quatier === null) {
      res.status(404).send({ success: false, message: `Quatier ${getRequest.id} not found.` });
      return;
    }

    res.status(200).json({ success: true, data: quatier });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function createQuatier(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/quartiers:
   *   post:
   *     summary: Créer un quartier 
   *     description: Permet à un administrateur de créer un nouveau quartier en spécifiant son nom et la ville à laquelle il appartient
   *     tags:
   *       - Administration
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nom:
   *                 type: string
   *                 description: Nom du quartier
   *                 example: "rue de l'esgi"
   *               villeId:
   *                 type: integer
   *                 description: ID de la ville à laquelle appartient le quartier
   *                 example: 4
   *     responses:
   *       201:
   *         description: Quartier créé avec succès
   *       400:
   *         description: Mauvaise requête - données manquantes ou incorrectes
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = createQuartierValidation.validate(req.body);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details)});
      return;
    }

    const getRequest = validation.value;
    const quatierRepository = AppDataSource.getRepository(Quartier);
    const quartier = await quatierRepository.save({
      nom: getRequest.nom,
      ville: { id: getRequest.villeId }
    })

    if (quartier === null) {
      res.status(400).send({ success: false, message: "quatier not created" });
      return
    }

    res.status(201).json({ success: true, data: quartier })
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function updateQuatier(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/quartiers/{id}:
   *   patch:
   *     summary: Mettre à jour un quartier
   *     description: Permet à un administrateur de mettre à jour un quartier existant en spécifiant son nom et la ville à laquelle il appartient
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: L'ID du quartier à mettre à jour
   *         schema:
   *           type: string
   *           format: uuid
   *           example: "b9e19446-c099-4e71-ac03-6990ac50ce45"
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nom:
   *                 type: string
   *                 description: Nouveau nom du quartier
   *                 example: "rue de l'esgi bis"
   *               villeId:
   *                 type: integer
   *                 description: ID de la nouvelle ville à laquelle appartient le quartier
   *                 example: 5
   *     responses:
   *       200:
   *         description: Quartier mis à jour avec succès
   *       400:
   *         description: Mauvaise requête - données manquantes ou incorrectes
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Quartier non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = updateQuartierValidation.validate({ ...req.params, ...req.body });
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details)});
      return;
    }

    const getRequest = validation.value;
    const quatierRepository = AppDataSource.getRepository(Quartier);
    const quartier = await quatierRepository.findOneBy({ id: getRequest.id });
    if (quartier === null) {
      res.status(404).send({ success: false, message: `quartier ${getRequest.id} not found` });
      return;
    }

    if (getRequest.nom) quartier.nom = getRequest.nom;
    if (getRequest.villeId) {
      const villeRepository = AppDataSource.getRepository(Ville);
      const ville = await villeRepository.findOneBy({ id: getRequest.villeId });

      if (ville === null) {
        res.status(404).send({ success: false, message: `ville ${getRequest.villeId} not found` });
        return;
      }

      quartier.ville = ville;
    }


    await quatierRepository.save(quartier);

    res.status(200).json({ success: true, data: quartier });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteQuatier(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/quartiers/{id}:
   *   delete:
   *     summary: Supprimer un quartier
   *     description: Permet à un administrateur de supprimer un quartier existant en spécifiant son ID
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: L'ID du quartier à supprimer
   *         schema:
   *           type: string
   *           format: uuid
   *           example: "b9e19446-c099-4e71-ac03-6990ac50ce45"
   *     responses:
   *       200:
   *         description: Quartier supprimé avec succès
   *       400:
   *         description: Mauvaise requête - l'ID est manquant ou incorrect
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Quartier non trouvé
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = getQuartierValidation.validate(req.params);
    if (validation.error) {
      res.status(400).send({ success: false, message: generateValidationErrorMessage(validation.error.details)});
      return;
    }

    const getRequest = validation.value;
    const quatierRepository = AppDataSource.getRepository(Quartier)
    const quatier = await quatierRepository.findOne({ where: { id: getRequest.id } });

    if (quatier === null) {
      res.status(404).send({ success: false, message: `Quatier ${getRequest.id} not found.` });
      return;
    }

    await quatierRepository.delete(quatier.id);

    res.status(200).json({ success: true, message: `Quartier ${getRequest.id} deleted` });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}