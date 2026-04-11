import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes";
import { errorHandler } from "./middleware/errorHandler";
import { globalLimiter } from "./middleware/rateLimiter";

// keeping app creation separate from listening makes testing way easier
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(globalLimiter);
app.use(morgan("dev"));

app.use("/api", routes);

// error handler goes last so it catches anything the routes miss
app.use(errorHandler);

export default app;
