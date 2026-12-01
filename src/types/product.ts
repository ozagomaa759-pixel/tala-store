
export type {
  Product,
  ProductColor,
  ProductVariantStock,
} from "@/data/products";

export type ProductCategory =
  | "Dresses"
  | "Tops"
  | "Bottoms"
  | "Outerwear"
  | "Sets"
  | "Jackets";

export type ProductAvailability =
  | "available"
  | "low_stock"
  | "out_of_stock";

export type ProductBadge =
  | "New"
  | "Bestseller"
  | "Sale"
  | "Sold Out";

export type ProductSortOption =
  | "newest"
  | "price_low"
  | "price_high"
  | "name_asc"
  | "name_desc";

export type ProductFilters = {
  category?: ProductCategory | "All";
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sizes?: string[];
  colors?: string[];
  availableOnly?: boolean;
  sort?: ProductSortOption;
};

