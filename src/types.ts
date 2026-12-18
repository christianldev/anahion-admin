export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
};

export type Product = {
  id: string;
  sku: string | null;
  slug: string;
  name: string;
  description: string;
  price: number | null;
  stock: number | null;
  images: string[];
  customization: Record<string, unknown>;
  isActive: boolean;
  sortOrder: number;
  categoryId: string;
  category?: Category;
};

export type SiteContent = {
  key: string;
  value: unknown;
  updatedAt: string;
};
