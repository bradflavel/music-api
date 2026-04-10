import { Router } from "express";
import * as songController from "../controllers/songController";

const router = Router();

router.get("/", songController.getAll);
router.get("/:id", songController.getById);
router.post("/", songController.create);
router.put("/:id", songController.update);
router.delete("/:id", songController.remove);

export default router;
