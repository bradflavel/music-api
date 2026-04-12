import { Router } from "express";
import * as artistController from "../controllers/artistController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { createArtistSchema, updateArtistSchema } from "../schemas";

const router = Router();

/**
 * @swagger
 * /artists:
 *   get:
 *     tags: [Artists]
 *     summary: Get all artists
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
 *           enum: [name, country, createdAt]
 *           default: name
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *       - in: query
 *         name: genre
 *         description: Filter by genre ID
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: country
 *         description: Filter by country (case-insensitive partial match)
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paginated list of artists
 */
router.get("/", artistController.getAll);

/**
 * @swagger
 * /artists/{id}:
 *   get:
 *     tags: [Artists]
 *     summary: Get an artist by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Artist with albums, songs, and genres
 *       404:
 *         description: Artist not found
 */
router.get("/:id", artistController.getById);

/**
 * @swagger
 * /artists:
 *   post:
 *     tags: [Artists]
 *     summary: Create an artist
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
 *               bio:
 *                 type: string
 *               country:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *                 format: uri
 *               genreIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       201:
 *         description: Artist created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post("/", authenticate, validate(createArtistSchema), artistController.create);

/**
 * @swagger
 * /artists/{id}:
 *   put:
 *     tags: [Artists]
 *     summary: Update an artist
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
 *               bio:
 *                 type: string
 *               country:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *                 format: uri
 *               genreIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       200:
 *         description: Artist updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Artist not found
 */
router.put("/:id", authenticate, validate(updateArtistSchema), artistController.update);

/**
 * @swagger
 * /artists/{id}:
 *   delete:
 *     tags: [Artists]
 *     summary: Delete an artist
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
 *         description: Artist deleted
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Artist not found
 */
router.delete("/:id", authenticate, artistController.remove);

export default router;
