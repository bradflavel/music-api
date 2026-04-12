// lets us attach the user to req without TypeScript complaining
import "express";

declare module "express" {
  interface Request {
    user?: {
      userId: string;
    };
  }
}
