import { Request, Response, NextFunction } from "express";
import * as artistService from "../services/artistService";
import { parsePagination, buildPaginatedResponse } from "../utils/pagination";

// controllers are the boundary between HTTP and business logic

const SORT_FIELDS = ["name", "country", "createdAt"];

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { skip, take, orderBy, page, limit } = parsePagination(req.query, SORT_FIELDS);
    const genre = req.query.genre as string | undefined;
    const country = req.query.country as string | undefined;

    const { data, total } = await artistService.getAll({ skip, take, orderBy, genre, country });
    res.json(buildPaginatedResponse(data, total, page, limit));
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
