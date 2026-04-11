// services don't know anything about HTTP — they just deal with data

import { prisma } from "../config/db";

interface CreateAlbumInput {
  title: string;
  releaseDate?: string;
  coverImageUrl?: string;
  artistId: string;
}

interface UpdateAlbumInput {
  title?: string;
  releaseDate?: string;
  coverImageUrl?: string;
}

interface GetAllAlbumsParams {
  skip: number;
  take: number;
  orderBy: Record<string, "asc" | "desc">;
  artistId?: string;
}

export const getAll = async (params: GetAllAlbumsParams) => {
  const where: any = {};

  if (params.artistId) {
    where.artistId = params.artistId;
  }

  const [data, total] = await Promise.all([
    prisma.album.findMany({
      where,
      include: { artist: true, songs: true },
      orderBy: params.orderBy,
      skip: params.skip,
      take: params.take,
    }),
    prisma.album.count({ where }),
  ]);

  return { data, total };
};

export const getById = async (id: string) => {
  return prisma.album.findUnique({
    where: { id },
    include: { artist: true, songs: true },
  });
};

export const create = async (data: CreateAlbumInput) => {
  return prisma.album.create({
    data: {
      title: data.title,
      releaseDate: data.releaseDate ? new Date(data.releaseDate) : null,
      coverImageUrl: data.coverImageUrl,
      artist: { connect: { id: data.artistId } },
    },
    include: { artist: true },
  });
};

export const update = async (id: string, data: UpdateAlbumInput) => {
  const existing = await prisma.album.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.album.update({
    where: { id },
    data: {
      ...data,
      releaseDate: data.releaseDate ? new Date(data.releaseDate) : undefined,
    },
    include: { artist: true },
  });
};

export const remove = async (id: string) => {
  const existing = await prisma.album.findUnique({ where: { id } });
  if (!existing) return null;

  return prisma.album.delete({ where: { id } });
};
