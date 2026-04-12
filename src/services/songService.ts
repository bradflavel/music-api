// services don't know anything about HTTP — they just deal with data

import { prisma } from "../config/db";

interface CreateSongInput {
  title: string;
  duration: number;
  trackNumber?: number;
  artistId: string;
  albumId?: string;
  genreIds?: string[];
}

interface UpdateSongInput {
  title?: string;
  duration?: number;
  trackNumber?: number;
  albumId?: string | null;
  genreIds?: string[];
}

interface GetAllSongsParams {
  skip: number;
  take: number;
  orderBy: Record<string, "asc" | "desc">;
  artistId?: string;
  albumId?: string;
  genre?: string;
}

export const getAll = async (params: GetAllSongsParams) => {
  const where: any = {};

  if (params.artistId) {
    where.artistId = params.artistId;
  }
  if (params.albumId) {
    where.albumId = params.albumId;
  }
  if (params.genre) {
    where.genres = { some: { id: params.genre } };
  }

  const [data, total] = await Promise.all([
    prisma.song.findMany({
      where,
      include: { artist: true, album: true, genres: true },
      orderBy: params.orderBy,
      skip: params.skip,
      take: params.take,
    }),
    prisma.song.count({ where }),
  ]);

  return { data, total };
};

export const getById = async (id: string) => {
  return prisma.song.findUnique({
    where: { id },
    include: { artist: true, album: true, genres: true },
  });
};

export const create = async (data: CreateSongInput) => {
  const { artistId, albumId, genreIds, ...fields } = data;

  return prisma.song.create({
    data: {
      ...fields,
      artist: { connect: { id: artistId } },
      // album is optional — only connect if one was passed
      album: albumId ? { connect: { id: albumId } } : undefined,
      genres: genreIds?.length
        ? { connect: genreIds.map((id) => ({ id })) }
        : undefined,
    },
    include: { artist: true, album: true, genres: true },
  });
};

export const update = async (id: string, data: UpdateSongInput) => {
  const existing = await prisma.song.findUnique({ where: { id } });
  if (!existing) return null;

  const { albumId, genreIds, ...fields } = data;

  return prisma.song.update({
    where: { id },
    data: {
      ...fields,
      // null means disconnect the album, undefined means leave it alone
      album: albumId === null
        ? { disconnect: true }
        : albumId
          ? { connect: { id: albumId } }
          : undefined,
      genres: genreIds ? { set: genreIds.map((id) => ({ id })) } : undefined,
    },
    include: { artist: true, album: true, genres: true },
  });
};

export const remove = async (id: string) => {
  const existing = await prisma.song.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.song.delete({ where: { id } });
};
