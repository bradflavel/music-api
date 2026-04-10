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

export const getAll = async () => {
  return prisma.song.findMany({
    include: { artist: true, album: true, genres: true },
    orderBy: { title: "asc" },
  });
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
