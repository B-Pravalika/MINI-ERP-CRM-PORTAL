export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export const getPagination = (pageStr?: string, limitStr?: string): PaginationParams => {
  const page = Math.max(1, parseInt(pageStr || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(limitStr || "10", 10)));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};
