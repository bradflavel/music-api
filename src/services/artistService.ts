// services don't know anything about HTTP — they just deal with data

import { prisma } from "../config/db";

interface CreateArtistInput {
  name: string;
  bio?: string;
  country?: string;
  imageUrl?: string;
  genreIds?: string[];
}

interface UpdateArtistInput {
  name?: string;
  bio?: string;
  country?: string;
  imageUrl?: string;
  genreIds?: string[];
}

interface GetAllArtistsParams {
  skip: number;
  take: number;
  orderBy: Record<string, "asc" | "desc">;
  genre?: string;
  country?: string;
}

export const getAll = async (params: GetAllArtistsParams) => {
  const where: any = {};

  if (params.genre) {
    where.genres = { some: { id: params.genre } };
  }
  if (params.country) {
    where.country = { contains: params.country, mode: "insensitive" };
  }

  const [data, total] = await Promise.all([
    prisma.artist.findMany({
      where,
      include: { genres: true },
      orderBy: params.orderBy,
      skip: params.skip,
      take: params.take,
    }),
    prisma.artist.count({ where }),
  ]);

  return { data, total };
};

export const getById = async (id: string) => {
  return prisma.artist.findUnique({
    where: { id },
    include: { albums: true, songs: true, genres: true },
  });
};

export const create = async (data: CreateArtistInput) => {
  const { genreIds, ...fields } = data;

  return prisma.artist.create({
    data: {
      ...fields,
      // connect existing genres by their IDs if any were passed
      genres: genreIds?.length
        ? { connect: genreIds.map((id) => ({ id })) }
        : undefined,
    },
    include: { genres: true },
  });
};

export const update = async (id: string, data: UpdateArtistInput) => {
  const existing = await prisma.artist.findUnique({ where: { id } });
  if (!existing) return null;

  const { genreIds, ...fields } = data;

  return prisma.artist.update({
    where: { id },
    data: {
      ...fields,
      // set replaces the entire genre list — pass all the ones you want
      genres: genreIds ? { set: genreIds.map((id) => ({ id })) } : undefined,
    },
    include: { genres: true },
  });
};

export const remove = async (id: string) => {
  const existing = await prisma.artist.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.artist.delete({ where: { id } });
};
