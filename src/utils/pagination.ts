// reusable pagination/sorting parser for list endpoints

interface PaginationOptions {
  skip: number;
  take: number;
  orderBy: Record<string, "asc" | "desc">;
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function parsePagination(
  query: Record<string, any>,
  allowedSortFields: string[]
): PaginationOptions {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));

  // only allow sorting on fields we've whitelisted
  const sort = allowedSortFields.includes(query.sort)
    ? query.sort
    : allowedSortFields[0];

  const order = query.order === "desc" ? "desc" : "asc";

  return {
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { [sort]: order },
    page,
    limit,
  };
}

export function buildPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResult<T> {
  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
