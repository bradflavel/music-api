import { Router } from "express";
import * as albumController from "../controllers/albumController";
import { validate } from "../middleware/validate";
import { createAlbumSchema, updateAlbumSchema } from "../schemas";

const router = Router();

router.get("/", albumController.getAll);
router.get("/:id", albumController.getById);
router.post("/", validate(createAlbumSchema), albumController.create);
router.put("/:id", validate(updateAlbumSchema), albumController.update);
router.delete("/:id", albumController.remove);

export default router;
