import { Router } from "express";
import * as genreController from "../controllers/genreController";

const router = Router();

router.get("/", genreController.getAll);
router.get("/:id", genreController.getById);
router.post("/", genreController.create);
router.put("/:id", genreController.update);
router.delete("/:id", genreController.remove);

export default router;
