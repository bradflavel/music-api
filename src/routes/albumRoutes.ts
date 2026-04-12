import { Router } from "express";
import * as albumController from "../controllers/albumController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { createAlbumSchema, updateAlbumSchema } from "../schemas";

const router = Router();

/**
 * @swagger
 * /albums:
 *   get:
 *     tags: [Albums]
 *     summary: Get all albums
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
 *           enum: [title, releaseDate, createdAt]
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
 *     responses:
 *       200:
 *         description: Paginated list of albums
 */
router.get("/", albumController.getAll);

/**
 * @swagger
 * /albums/{id}:
 *   get:
 *     tags: [Albums]
 *     summary: Get an album by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Album with artist and songs
 *       404:
 *         description: Album not found
 */
router.get("/:id", albumController.getById);

/**
 * @swagger
 * /albums:
 *   post:
 *     tags: [Albums]
 *     summary: Create an album
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, artistId]
 *             properties:
 *               title:
 *                 type: string
 *               releaseDate:
 *                 type: string
 *                 format: date
 *               coverImageUrl:
 *                 type: string
 *                 format: uri
 *               artistId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Album created
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post("/", authenticate, validate(createAlbumSchema), albumController.create);

/**
 * @swagger
 * /albums/{id}:
 *   put:
 *     tags: [Albums]
 *     summary: Update an album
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
 *               releaseDate:
 *                 type: string
 *                 format: date
 *               coverImageUrl:
 *                 type: string
 *                 format: uri
 *     responses:
 *       200:
 *         description: Album updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Album not found
 */
router.put("/:id", authenticate, validate(updateAlbumSchema), albumController.update);

/**
 * @swagger
 * /albums/{id}:
 *   delete:
 *     tags: [Albums]
 *     summary: Delete an album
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
 *         description: Album deleted
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Album not found
 */
router.delete("/:id", authenticate, albumController.remove);

export default router;
