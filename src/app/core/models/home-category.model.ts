export interface HomeCategory {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  priority: number;
  status: 'active' | 'inactive';
  productsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface HomeCategoryFormData {
  name: string;
  slug?: string;
  description?: string;
  imageUrl?: string;
  priority: number;
  status: 'active' | 'inactive';
}

export interface HomeCategoryListResponse {
  success: boolean;
  data: HomeCategory[];
  message?: string;
}

export interface HomeCategoryResponse {
  success: boolean;
  data: HomeCategory;
  message?: string;
}
