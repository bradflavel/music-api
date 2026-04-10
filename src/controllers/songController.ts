import { Request, Response, NextFunction } from "express";
import * as songService from "../services/songService";

export const getAll = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const songs = await songService.getAll();
    res.json(songs);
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
