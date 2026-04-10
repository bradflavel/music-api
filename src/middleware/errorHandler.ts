import { Request, Response, NextFunction } from "express";

// catch-all so unhandled errors don't crash the server
export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(err.stack);

  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    error: err.message || "Internal Server Error",
  });
};
