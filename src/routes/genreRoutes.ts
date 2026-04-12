import { Router } from "express";
import * as genreController from "../controllers/genreController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { createGenreSchema, updateGenreSchema } from "../schemas";

const router = Router();

/**
 * @swagger
 * /genres:
 *   get:
 *     tags: [Genres]
 *     summary: Get all genres
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [name]
 *           default: name
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *     responses:
 *       200:
 *         description: Paginated list of genres
 */
router.get("/", genreController.getAll);

/**
 * @swagger
 * /genres/{id}:
 *   get:
 *     tags: [Genres]
 *     summary: Get a genre by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Genre with related artists and songs
 *       404:
 *         description: Genre not found
 */
router.get("/:id", genreController.getById);

/**
 * @swagger
 * /genres:
 *   post:
 *     tags: [Genres]
 *     summary: Create a genre
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Genre created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post("/", authenticate, validate(createGenreSchema), genreController.create);

/**
 * @swagger
 * /genres/{id}:
 *   put:
 *     tags: [Genres]
 *     summary: Update a genre
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       200:
 *         description: Genre updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Genre not found
 */
router.put("/:id", authenticate, validate(updateGenreSchema), genreController.update);

/**
 * @swagger
 * /genres/{id}:
 *   delete:
 *     tags: [Genres]
 *     summary: Delete a genre
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Genre deleted
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Genre not found
 */
router.delete("/:id", authenticate, genreController.remove);

export default router;
