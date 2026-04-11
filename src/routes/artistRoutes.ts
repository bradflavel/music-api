import { Router } from "express";
import * as artistController from "../controllers/artistController";
import { validate } from "../middleware/validate";
import { authenticate } from "../middleware/authenticate";
import { createArtistSchema, updateArtistSchema } from "../schemas";

const router = Router();

router.get("/", artistController.getAll);
router.get("/:id", artistController.getById);
router.post("/", authenticate, validate(createArtistSchema), artistController.create);
router.put("/:id", authenticate, validate(updateArtistSchema), artistController.update);
router.delete("/:id", authenticate, artistController.remove);

export default router;
