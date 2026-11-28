import { PaginatedResponse, Pageable, SearchParams } from '../../shared/models';

export type ListResponse<T> = T[] | PaginatedResponse<T>;

export function normalizeListResponse<T>(
  response: ListResponse<T>,
  pageable?: Pageable,
  filters?: SearchParams
): PaginatedResponse<T> {
  if (!Array.isArray(response) && Array.isArray(response.content)) {
    return response;
  }

  const search = filters?.search?.toString().trim().toLocaleLowerCase();
  let items = (Array.isArray(response) ? response : []) as T[];

  if (search) {
    items = items.filter(item =>
      Object.values(item as Record<string, unknown>)
        .some(value => (typeof value === 'string' || typeof value === 'number')
          && value.toString().toLocaleLowerCase().includes(search))
    );
  }

  const sort = pageable?.sort ?? filters?.sort;
  if (sort) {
    const [property, direction] = sort.split(',');
    const multiplier = direction?.toLocaleLowerCase() === 'desc' ? -1 : 1;
    items = [...items].sort((left, right) => {
      const leftValue = (left as Record<string, unknown>)[property];
      const rightValue = (right as Record<string, unknown>)[property];
      if (leftValue === rightValue) {
        return 0;
      }
      if (leftValue === undefined || leftValue === null) {
        return -1 * multiplier;
      }
      if (rightValue === undefined || rightValue === null) {
        return multiplier;
      }
      if (typeof leftValue === 'number' && typeof rightValue === 'number') {
        return (leftValue - rightValue) * multiplier;
      }
      return leftValue.toString().localeCompare(rightValue.toString(), undefined, {
        numeric: true,
        sensitivity: 'base'
      }) * multiplier;
    });
  }

  const page = Math.max(0, pageable?.page ?? filters?.page ?? 0);
  const requestedSize = pageable?.size ?? filters?.size;
  const size = requestedSize && requestedSize > 0 ? requestedSize : Math.max(items.length, 1);
  const totalElements = items.length;
  const content = items.slice(page * size, (page + 1) * size);
  const totalPages = Math.ceil(totalElements / size);

  return {
    content,
    totalElements,
    totalPages,
    size,
    number: page,
    first: page === 0,
    last: page >= totalPages - 1,
    numberOfElements: content.length,
    empty: content.length === 0
  };
}
