import { Request, Response, NextFunction } from "express";
import * as albumService from "../services/albumService";
import { parsePagination, buildPaginatedResponse } from "../utils/pagination";

const SORT_FIELDS = ["title", "releaseDate", "createdAt"];

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { skip, take, orderBy, page, limit } = parsePagination(req.query, SORT_FIELDS);
    const artistId = req.query.artistId as string | undefined;

    const { data, total } = await albumService.getAll({ skip, take, orderBy, artistId });
    res.json(buildPaginatedResponse(data, total, page, limit));
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const album = await albumService.getById(req.params.id as string);
    if (!album) {
      res.status(404).json({ error: "Album not found" });
      return;
    }
    res.json(album);
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const album = await albumService.create(req.body);
    res.status(201).json(album);
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const album = await albumService.update(req.params.id as string, req.body);
    if (!album) {
      res.status(404).json({ error: "Album not found" });
      return;
    }
    res.json(album);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await albumService.remove(req.params.id as string);
    if (!result) {
      res.status(404).json({ error: "Album not found" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
