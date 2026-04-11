// services don't know anything about HTTP — they just deal with data

import { prisma } from "../config/db";

interface GetAllGenresParams {
  skip: number;
  take: number;
  orderBy: Record<string, "asc" | "desc">;
}

export const getAll = async (params: GetAllGenresParams) => {
  const [data, total] = await Promise.all([
    prisma.genre.findMany({
      skip: params.skip,
      take: params.take,
      orderBy: params.orderBy,
    }),
    prisma.genre.count(),
  ]);

  return { data, total };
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
