export type Category = "electronics" | "clothing" | "food" | "other";

export interface ProductDTO {
  id: number;
  name: string;
  price: number;
  category: Category;
  description?: string;
  imageUrl?: string;
  archived: boolean;
  createdAt: string;
  accountEmail: string;
}

export type ErrorWithCode = Error & { code?: string | number };

export interface BaseEntity {
  id: number;
}

export interface DataWithMeta<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}