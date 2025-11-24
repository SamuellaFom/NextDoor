import { Response, Request } from "express";
import { AppDataSource } from "../services/db/postgresClient";
import { CategoryEvent } from "../services/db/models/pg/models/categoryEvent";
import {
  CreateCategoryValidation,
  UpdateCategoryValidation,
  DeleteCategoryValidation,
} from "../services/validators/category-validator";
import { generateValidationErrorMessage } from "../services/validators";
import { CategoryService } from "../services/db/models/pg/models/categoryService";

export async function getCategoriesEvents(req: Request, res: Response) {
  /**
   * @swagger
   * /categories/events:
   *   get:
   *     summary: Récupérer toutes les catégories événements
   *     description: Permet d’obtenir la liste de toutes les catégories d’événements disponibles
   *     tags:
   *       - Catégories
   *     responses:
   *       200:
   *         description: Liste des catégories récupérée avec succès
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const categoryRepository = AppDataSource.getRepository(CategoryEvent);
    const [categories, total] = await categoryRepository
      .createQueryBuilder("category")
      .getManyAndCount()

    res.status(200).send({
      success: true,
      data: categories,
      total: total
    })
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function createCategoryEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/categories/events:
   *   post:
   *     summary: Créer une nouvelle catégorie d'événements
   *     description: Permet à un administrateur de créer une nouvelle catégorie d'événements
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
   *                 description: Le nom de la catégorie
   *                 example: "test"
   *     responses:
   *       201:
   *         description: Catégorie créée avec succès
   *       400:
   *         description: Mauvaise requête - données manquantes ou incorrectes
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = CreateCategoryValidation.validate(req.body);
    if (validation.error) {
      res.status(400).json({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return
    }

    const getRequest = validation.value;
    const categoryRepository = AppDataSource.getRepository(CategoryEvent);

    const category = await categoryRepository.save({
      nom: getRequest.nom
    });

    if (category === null) {
      res.status(400).send({ success: false, message: "Category not created" });
      return;
    }

    res.status(201).json({ success: true, data: category });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function updateCategoryEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/categories/{id}/events:
   *   patch:
   *     summary: Mettre à jour une catégorie
   *     description: Permet à un administrateur de mettre à jour une catégorie existante en spécifiant son nom
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: L'ID de la catégorie à mettre à jour
   *         schema:
   *           type: integer
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nom:
   *                 type: string
   *                 description: Le nouveau nom de la catégorie
   *                 example: "Test"
   *     responses:
   *       200:
   *         description: Catégorie mise à jour avec succès
   *       400:
   *         description: Mauvaise requête - données manquantes ou incorrectes
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Catégorie non trouvée
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = UpdateCategoryValidation.validate({ ...req.params, ...req.body });
    if (validation.error) {
      res.status(400).json({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const { id, nom } = validation.value;
    const categoryRepository = AppDataSource.getRepository(CategoryEvent);

    const category = await categoryRepository.findOne({ where: { id } });
    if (!category) {
      res.status(404).json({ success: false, message: "Category event not found" });
      return;
    }

    category.nom = nom;
    await categoryRepository.save(category);

    res.status(200).json({ success: true, data: category });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteCategoryEvent(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/categories/{id}/events:
   *   delete:
   *     summary: Supprimer une catégorie d'événements
   *     description: Permet à un administrateur de supprimer une catégorie d'événements existante en spécifiant son ID
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: L'ID de la catégorie d'événements à supprimer
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Catégorie d'événements supprimée avec succès
   *       400:
   *         description: Mauvaise requête - l'ID est manquant ou incorrect
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Catégorie d'événements non trouvée
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = DeleteCategoryValidation.validate({ id: req.params.id });
    if (validation.error) {
      res.status(400).json({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const { id } = validation.value;
    const categoryRepository = AppDataSource.getRepository(CategoryEvent);

    const category = await categoryRepository.findOne({ where: { id } });
    if (!category) {
      res.status(404).json({ success: false, message: "Category event not found" });
      return;
    }

    await categoryRepository.delete(category.id);

    res.status(200).json({ success: true, message: "Category event successfully deleted" });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function getCategoriesServices(req: Request, res: Response) {
  /**
   * @swagger
   * /categories/services:
   *   get:
   *     summary: Récupérer toutes les catégories services
   *     description: Permet d’obtenir la liste de toutes les catégories de services disponibles
   *     tags:
   *       - Catégories
   *     responses:
   *       200:
   *         description: Liste des catégories récupérée avec succès
   *       500:
   *         description: Erreur interne du serveur
   */
  try {
    const categoryRepository = AppDataSource.getRepository(CategoryService);
    const [categories, total] = await categoryRepository
      .createQueryBuilder("category")
      .getManyAndCount()

    res.status(200).send({
      success: true,
      data: categories,
      total: total
    })
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function createCategoryService(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/categories/services:
   *   post:
   *     summary: Créer une nouvelle catégorie de services
   *     description: Permet à un administrateur de créer une nouvelle catégorie de services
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
   *                 description: Le nom de la catégorie
   *                 example: "test"
   *     responses:
   *       201:
   *         description: Catégorie créée avec succès
   *       400:
   *         description: Mauvaise requête - données manquantes ou incorrectes
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = CreateCategoryValidation.validate(req.body);
    if (validation.error) {
      res.status(400).json({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return
    }

    const getRequest = validation.value;
    const categoryRepository = AppDataSource.getRepository(CategoryService);

    const category = await categoryRepository.save({
      nom: getRequest.nom
    });

    if (category === null) {
      res.status(400).send({ success: false, message: "Category not created" });
      return;
    }

    res.status(201).json({ success: true, data: category });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function updateCategoryService(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/categories/{id}/services:
   *   patch:
   *     summary: Mettre à jour une catégorie
   *     description: Permet à un administrateur de mettre à jour une catégorie existante en spécifiant son nom
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: L'ID de la catégorie à mettre à jour
   *         schema:
   *           type: integer
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nom:
   *                 type: string
   *                 description: Le nouveau nom de la catégorie
   *                 example: "Test"
   *     responses:
   *       200:
   *         description: Catégorie mise à jour avec succès
   *       400:
   *         description: Mauvaise requête - données manquantes ou incorrectes
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Catégorie non trouvée
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = UpdateCategoryValidation.validate({ ...req.params, ...req.body });
    if (validation.error) {
      res.status(400).json({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const { id, nom } = validation.value;
    const categoryRepository = AppDataSource.getRepository(CategoryService);

    const category = await categoryRepository.findOne({ where: { id } });
    if (!category) {
      res.status(404).json({ success: false, message: "Category service not found" });
      return;
    }

    category.nom = nom;
    await categoryRepository.save(category);

    res.status(200).json({ success: true, data: category });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}

export async function deleteCategoryService(req: Request, res: Response) {
  /**
   * @swagger
   * /admin/categories/{id}/services:
   *   delete:
   *     summary: Supprimer une catégorie de services
   *     description: Permet à un administrateur de supprimer une catégorie de services existante en spécifiant son ID
   *     tags:
   *       - Administration
   *     parameters:
   *       - name: id
   *         in: path
   *         required: true
   *         description: L'ID de la catégorie de services à supprimer
   *         schema:
   *           type: integer
   *     responses:
   *       200:
   *         description: Catégorie de services supprimée avec succès
   *       400:
   *         description: Mauvaise requête - l'ID est manquant ou incorrect
   *       401:
   *         description: Non autorisé - l’utilisateur doit être un administrateur
   *       404:
   *         description: Catégorie de services non trouvée
   *       500:
   *         description: Erreur interne du serveur
   */

  try {
    const validation = DeleteCategoryValidation.validate({ id: req.params.id });
    if (validation.error) {
      res.status(400).json({ success: false, message: generateValidationErrorMessage(validation.error.details) });
      return;
    }

    const { id } = validation.value;
    const categoryRepository = AppDataSource.getRepository(CategoryService);

    const category = await categoryRepository.findOne({ where: { id } });
    if (!category) {
      res.status(404).json({ success: false, message: "Category service not found" });
      return;
    }

    await categoryRepository.delete(category.id);

    res.status(200).json({ success: true, message: "Category service successfully deleted" });
  } catch (error) {

    if (error instanceof Error) {
      console.log(error.message)
    }
    res.status(500).send({ success: false, message: "Internal server error" });
  }
}