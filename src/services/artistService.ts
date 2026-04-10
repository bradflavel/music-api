// services don't know anything about HTTP — they just deal with data

import { prisma } from "../config/db";

export const getAll = async () => {
  // TODO: flesh out once the Prisma schema is ready
  return [];
};

export const getById = async (id: string) => {
  return null;
};

export const create = async (data: any) => {
  return null;
};

export const update = async (id: string, data: any) => {
  return null;
};

export const remove = async (id: string) => {
  return null;
};
