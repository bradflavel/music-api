import { Request, Response, NextFunction } from "express";
import * as artistService from "../services/artistService";

// controllers are the boundary between HTTP and business logic

export const getAll = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const artists = await artistService.getAll();
    res.json(artists);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const artist = await artistService.getById(req.params.id as string);
    if (!artist) {
      res.status(404).json({ error: "Artist not found" });
      return;
    }
    res.json(artist);
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const artist = await artistService.create(req.body);
    res.status(201).json(artist);
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const artist = await artistService.update(req.params.id as string, req.body);
    if (!artist) {
      res.status(404).json({ error: "Artist not found" });
      return;
    }
    res.json(artist);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await artistService.remove(req.params.id as string);
    if (!result) {
      res.status(404).json({ error: "Artist not found" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
