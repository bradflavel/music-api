import { Router } from "express";
import * as genreController from "../controllers/genreController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { createGenreSchema, updateGenreSchema } from "../schemas";

const router = Router();

router.get("/", genreController.getAll);
router.get("/:id", genreController.getById);
router.post("/", authenticate, validate(createGenreSchema), genreController.create);
router.put("/:id", authenticate, validate(updateGenreSchema), genreController.update);
router.delete("/:id", authenticate, genreController.remove);

export default router;
