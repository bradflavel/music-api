import { Router } from "express";
import * as songController from "../controllers/songController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { createSongSchema, updateSongSchema } from "../schemas";

const router = Router();

router.get("/", songController.getAll);
router.get("/:id", songController.getById);
router.post("/", authenticate, validate(createSongSchema), songController.create);
router.put("/:id", authenticate, validate(updateSongSchema), songController.update);
router.delete("/:id", authenticate, songController.remove);

export default router;
