export enum BannerStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

export interface Banner {
  _id: string;
  title?: string;
  subtitle?: string;
  imageUrl: string;
  redirectTo: string;
  priority: number;
  status: BannerStatus;
  createdAt: string;
  updatedAt: string;
}

export interface BannerFormData {
  title?: string;
  subtitle?: string;
  imageUrl: string;
  redirectTo: string;
  priority: number;
  status: BannerStatus;
}

export interface BannerListResponse {
  success: boolean;
  data: Banner[];
  message?: string;
}

export interface BannerResponse {
  success: boolean;
  data: Banner;
  message?: string;
}
