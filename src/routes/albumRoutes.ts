import { Router } from "express";
import * as albumController from "../controllers/albumController";

const router = Router();

router.get("/", albumController.getAll);
router.get("/:id", albumController.getById);
router.post("/", albumController.create);
router.put("/:id", albumController.update);
router.delete("/:id", albumController.remove);

export default router;
