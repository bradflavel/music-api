import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import routes from "./routes";
import { errorHandler } from "./middleware/errorHandler";
import { globalLimiter } from "./middleware/rateLimiter";
import { swaggerSpec } from "./config/swagger";

// keeping app creation separate from listening makes testing way easier
const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// skip rate limiting and logging during tests
if (process.env.NODE_ENV !== "test") {
  app.use(globalLimiter);
  app.use(morgan("dev"));
}

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api", routes);

// anything that gets here didn't match a route
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// error handler goes last so it catches anything the routes miss
app.use(errorHandler);

export default app;
