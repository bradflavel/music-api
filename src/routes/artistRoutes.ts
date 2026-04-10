import { Router } from "express";
import * as artistController from "../controllers/artistController";

const router = Router();

// we'll flesh these out once the Prisma schema is ready
router.get("/", artistController.getAll);
router.get("/:id", artistController.getById);
router.post("/", artistController.create);
router.put("/:id", artistController.update);
router.delete("/:id", artistController.remove);

export default router;
