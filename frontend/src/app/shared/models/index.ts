export * from './item.model';
export * from './warehouse.model';
export * from './receipt.model';
export * from './issue.model';
export * from './transfer.model';
export * from './inventory.model';

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface Pageable {
  page: number;
  size: number;
  sort?: string;
}

export interface SearchParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  [key: string]: any;
}