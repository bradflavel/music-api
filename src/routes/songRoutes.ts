import { Router } from "express";
import * as songController from "../controllers/songController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { createSongSchema, updateSongSchema } from "../schemas";

const router = Router();

/**
 * @swagger
 * /songs:
 *   get:
 *     tags: [Songs]
 *     summary: Get all songs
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
 *           enum: [title, duration, trackNumber, createdAt]
 *           default: title
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *       - in: query
 *         name: artistId
 *         description: Filter by artist ID
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: albumId
 *         description: Filter by album ID
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: query
 *         name: genre
 *         description: Filter by genre ID
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Paginated list of songs
 */
router.get("/", songController.getAll);

/**
 * @swagger
 * /songs/{id}:
 *   get:
 *     tags: [Songs]
 *     summary: Get a song by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Song with artist, album, and genres
 *       404:
 *         description: Song not found
 */
router.get("/:id", songController.getById);

/**
 * @swagger
 * /songs:
 *   post:
 *     tags: [Songs]
 *     summary: Create a song
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, duration, artistId]
 *             properties:
 *               title:
 *                 type: string
 *               duration:
 *                 type: integer
 *                 description: Length in seconds
 *               trackNumber:
 *                 type: integer
 *               artistId:
 *                 type: string
 *                 format: uuid
 *               albumId:
 *                 type: string
 *                 format: uuid
 *               genreIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       201:
 *         description: Song created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post("/", authenticate, validate(createSongSchema), songController.create);

/**
 * @swagger
 * /songs/{id}:
 *   put:
 *     tags: [Songs]
 *     summary: Update a song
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
 *               title:
 *                 type: string
 *               duration:
 *                 type: integer
 *               trackNumber:
 *                 type: integer
 *               albumId:
 *                 type: string
 *                 format: uuid
 *                 nullable: true
 *                 description: Set to null to remove from album
 *               genreIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       200:
 *         description: Song updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Song not found
 */
router.put("/:id", authenticate, validate(updateSongSchema), songController.update);

/**
 * @swagger
 * /songs/{id}:
 *   delete:
 *     tags: [Songs]
 *     summary: Delete a song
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
 *         description: Song deleted
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Song not found
 */
router.delete("/:id", authenticate, songController.remove);

export default router;
