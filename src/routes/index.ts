import { Router } from "express";
import healthRoutes from "./healthRoutes";
import artistRoutes from "./artistRoutes";
import albumRoutes from "./albumRoutes";
import songRoutes from "./songRoutes";
import genreRoutes from "./genreRoutes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/artists", artistRoutes);
router.use("/albums", albumRoutes);
router.use("/songs", songRoutes);
router.use("/genres", genreRoutes);

export default router;
