import { Request, Response, NextFunction } from "express";
import * as songService from "../services/songService";
import { parsePagination, buildPaginatedResponse } from "../utils/pagination";

const SORT_FIELDS = ["title", "duration", "trackNumber", "createdAt"];

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { skip, take, orderBy, page, limit } = parsePagination(req.query, SORT_FIELDS);
    const artistId = req.query.artistId as string | undefined;
    const albumId = req.query.albumId as string | undefined;
    const genre = req.query.genre as string | undefined;

    const { data, total } = await songService.getAll({ skip, take, orderBy, artistId, albumId, genre });
    res.json(buildPaginatedResponse(data, total, page, limit));
  } catch (error) {
    next(error);
  }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const song = await songService.getById(req.params.id as string);
    if (!song) {
      res.status(404).json({ error: "Song not found" });
      return;
    }
    res.json(song);
  } catch (error) {
    next(error);
  }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const song = await songService.create(req.body);
    res.status(201).json(song);
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const song = await songService.update(req.params.id as string, req.body);
    if (!song) {
      res.status(404).json({ error: "Song not found" });
      return;
    }
    res.json(song);
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await songService.remove(req.params.id as string);
    if (!result) {
      res.status(404).json({ error: "Song not found" });
      return;
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};
