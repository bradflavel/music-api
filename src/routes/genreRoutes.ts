import { Router } from "express";
import * as genreController from "../controllers/genreController";
import { validate } from "../middleware/validate";
import { createGenreSchema, updateGenreSchema } from "../schemas";

const router = Router();

router.get("/", genreController.getAll);
router.get("/:id", genreController.getById);
router.post("/", validate(createGenreSchema), genreController.create);
router.put("/:id", validate(updateGenreSchema), genreController.update);
router.delete("/:id", genreController.remove);

export default router;
