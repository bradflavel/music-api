import { Router } from "express";
import * as albumController from "../controllers/albumController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { createAlbumSchema, updateAlbumSchema } from "../schemas";

const router = Router();

router.get("/", albumController.getAll);
router.get("/:id", albumController.getById);
router.post("/", authenticate, validate(createAlbumSchema), albumController.create);
router.put("/:id", authenticate, validate(updateAlbumSchema), albumController.update);
router.delete("/:id", authenticate, albumController.remove);

export default router;
