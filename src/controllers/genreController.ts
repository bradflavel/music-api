import { Request, Response, NextFunction } from "express";
import * as genreService from "../services/genreService";

export const getAll = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const genres = await genreService.getAll();
    res.json(genres);
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const genre = await genreService.getById(req.params.id as string);
    if (!genre) {
      res.status(404).json({ error: "Genre not found" });
      return;
    }
    res.json(genre);
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const genre = await genreService.create(req.body);
    res.status(201).json(genre);
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const genre = await genreService.update(req.params.id as string, req.body);
    if (!genre) {
      res.status(404).json({ error: "Genre not found" });
      return;
    }
    res.json(genre);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await genreService.remove(req.params.id as string);
    if (!result) {
      res.status(404).json({ error: "Genre not found" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
