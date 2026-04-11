import { Router } from "express";
import * as songController from "../controllers/songController";
import { validate } from "../middleware/validate";
import { createSongSchema, updateSongSchema } from "../schemas";

const router = Router();

router.get("/", songController.getAll);
router.get("/:id", songController.getById);
router.post("/", validate(createSongSchema), songController.create);
router.put("/:id", validate(updateSongSchema), songController.update);
router.delete("/:id", songController.remove);

export default router;
