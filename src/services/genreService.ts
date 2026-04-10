// services don't know anything about HTTP — they just deal with data

import { prisma } from "../config/db";

export const getAll = async () => {
  return prisma.genre.findMany({
    orderBy: { name: "asc" },
  });
};

export const getById = async (id: string) => {
  return prisma.genre.findUnique({
    where: { id },
    include: { artists: true, songs: true },
  });
};

export const create = async (data: { name: string }) => {
  return prisma.genre.create({
    data: { name: data.name },
  });
};

export const update = async (id: string, data: { name?: string }) => {
  // check it exists first so we can return null for 404s
  const existing = await prisma.genre.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.genre.update({
    where: { id },
    data,
  });
};

export const remove = async (id: string) => {
  const existing = await prisma.genre.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.genre.delete({ where: { id } });
};
