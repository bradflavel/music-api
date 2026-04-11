import { Router } from "express";
import * as artistController from "../controllers/artistController";
import { validate } from "../middleware/validate";
import { createArtistSchema, updateArtistSchema } from "../schemas";

const router = Router();

router.get("/", artistController.getAll);
router.get("/:id", artistController.getById);
router.post("/", validate(createArtistSchema), artistController.create);
router.put("/:id", validate(updateArtistSchema), artistController.update);
router.delete("/:id", artistController.remove);

export default router;
