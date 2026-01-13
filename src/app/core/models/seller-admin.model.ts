// ============================================
// SELLER ADMIN MODELS (Basic Admin Module)
// API: /api/v2/seller/admin/*
// Basic CRUD operations for seller management
// ============================================

// ============================================
// ENUMS & TYPES
// ============================================

export type SellerAdminStatus = 'active' | 'suspended' | 'pending' | 'rejected';
export type BadgeType = 'fassured' | 'top_seller' | 'fast_shipper' | 'trusted_seller' | 'verified';
export type KycDocumentStatus = 'pending' | 'verified' | 'rejected';
export type BusinessType = 'individual' | 'company' | 'partnership' | 'proprietorship';

// ============================================
// BASIC INTERFACES
// ============================================

export interface SellerAdminAddress {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
}

export interface SellerAdminBankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  isVerified: boolean;
}

export interface SellerAdminKycDocument {
  _id: string;
  type: string;
  documentNumber: string;
  documentUrl?: string;
  status: KycDocumentStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  rejectionReason?: string;
}

export interface SellerAdminBadge {
  type: BadgeType;
  name: string;
  awardedAt: string;
  awardedBy?: string;
  expiresAt?: string;
  isActive: boolean;
}

export interface SellerAdminMetrics {
  totalOrders: number;
  totalRevenue: number;
  averageRating: number;
  totalProducts: number;
}

// ============================================
// SELLER INTERFACES
// ============================================

// Seller item in list response
export interface SellerAdminListItem {
  _id: string;
  sellerId: string;
  name: string;
  email: string;
  mobile: string;
  storeName: string;
  businessType: BusinessType;
  isApproved: boolean;
  status: SellerAdminStatus;
  isKycCompleted: boolean;
  createdAt: string;
}

// Full seller detail
export interface SellerAdminDetail {
  _id: string;
  sellerId: string;
  name: string;
  email: string;
  mobile: string;
  storeName: string;
  storeDescription?: string;
  businessType: BusinessType;
  isApproved: boolean;
  status: SellerAdminStatus;
  isKycCompleted: boolean;
  kycDocuments: SellerAdminKycDocument[];
  bankDetails?: SellerAdminBankDetails;
  metrics: SellerAdminMetrics;
  badges: SellerAdminBadge[];
  commissionRate?: number;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  suspendedAt?: string;
  suspensionReason?: string;
  reactivatedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

// ============================================
// STATISTICS INTERFACE
// ============================================

export interface SellerAdminStatusCount {
  pending: number;
  active: number;
  suspended: number;
  rejected: number;
}

export interface SellerAdminStats {
  total: number;
  byStatus: SellerAdminStatusCount;
  approved: number;
  pendingApproval: number;
  kycCompleted: number;
  kycPending: number;
  newThisMonth: number;
  newThisWeek: number;
  topSellers: number;
  fassuredSellers: number;
}

// ============================================
// PAGINATION INTERFACE
// ============================================

export interface SellerAdminPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// ============================================
// REQUEST DTOs
// ============================================

export interface SellerAdminListFilters {
  page?: number;
  limit?: number;
  status?: SellerAdminStatus;
  isApproved?: boolean;
  isKycCompleted?: boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: number; // 1 (asc) or -1 (desc)
}

export interface RejectSellerAdminRequest {
  reason: string;
}

export interface SuspendSellerAdminRequest {
  reason: string;
}

export interface VerifyKycAdminRequest {
  status: 'verified' | 'rejected';
  rejectionReason?: string;
}

export interface AwardBadgeAdminRequest {
  badgeType: BadgeType;
  expiresInDays?: number; // 1-365 days, null = permanent
}

// ============================================
// RESPONSE INTERFACES
// ============================================

export interface SellerAdminApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data: T;
}

// List Response Data
export interface SellerAdminListData {
  sellers: SellerAdminListItem[];
  pagination: SellerAdminPagination;
}

// Stats Response Data
export interface SellerAdminStatsData extends SellerAdminStats {}

// Single Seller Response Data
export interface SellerAdminDetailData {
  seller: SellerAdminDetail;
}

// Approve Response Data
export interface ApproveSellerAdminData {
  seller: {
    _id: string;
    sellerId: string;
    storeName: string;
    isApproved: boolean;
    status: SellerAdminStatus;
    approvedAt: string;
  };
}

// Reject Response Data
export interface RejectSellerAdminData {
  seller: {
    _id: string;
    sellerId: string;
    storeName: string;
    isApproved: boolean;
    status: 'rejected';
    rejectionReason: string;
  };
}

// Suspend Response Data
export interface SuspendSellerAdminData {
  seller: {
    _id: string;
    sellerId: string;
    storeName: string;
    status: 'suspended';
    suspendedAt: string;
    suspensionReason: string;
  };
}

// Reactivate Response Data
export interface ReactivateSellerAdminData {
  seller: {
    _id: string;
    sellerId: string;
    storeName: string;
    status: 'active';
    reactivatedAt: string;
  };
}

// KYC Verify Response Data
export interface KycVerifyAdminData {
  kycDocuments: SellerAdminKycDocument[];
  isKycCompleted: boolean;
}

// Badge Award Response Data
export interface BadgeAwardAdminData {
  badges: SellerAdminBadge[];
}

// ============================================
// ERROR RESPONSE INTERFACES
// ============================================

export interface SellerAdminFieldError {
  field: string;
  message: string;
}

export interface SellerAdminErrorResponse {
  statusCode: number;
  success: false;
  message: string;
  errors?: SellerAdminFieldError[];
  data: null;
}

// ============================================
// TYPE ALIASES FOR API RESPONSES
// ============================================

export type SellerAdminListResponse = SellerAdminApiResponse<SellerAdminListData>;
export type SellerAdminStatsResponse = SellerAdminApiResponse<SellerAdminStatsData>;
export type SellerAdminDetailResponse = SellerAdminApiResponse<SellerAdminDetailData>;
export type ApproveSellerAdminResponse = SellerAdminApiResponse<ApproveSellerAdminData>;
export type RejectSellerAdminResponse = SellerAdminApiResponse<RejectSellerAdminData>;
export type SuspendSellerAdminResponse = SellerAdminApiResponse<SuspendSellerAdminData>;
export type ReactivateSellerAdminResponse = SellerAdminApiResponse<ReactivateSellerAdminData>;
export type KycVerifyAdminResponse = SellerAdminApiResponse<KycVerifyAdminData>;
export type BadgeAwardAdminResponse = SellerAdminApiResponse<BadgeAwardAdminData>;
