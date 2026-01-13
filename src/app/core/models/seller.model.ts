// ============================================
// SELLER MANAGEMENT MODELS
// Admin Seller Module - Part 1 & 2
// ============================================

// Seller Status Types
export type SellerStatus = 'active' | 'suspended' | 'blocked';
export type KycStatus = 'pending' | 'verified' | 'rejected';
export type KycDocumentType = 'pan' | 'aadhar' | 'gst' | 'bank_statement' | 'address_proof' | 'business_license';
export type DocumentVerificationStatus = 'pending' | 'verified' | 'rejected';

// Address Interface
export interface SellerAddress {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
}

// KYC Document Interface
export interface KycDocument {
  type: KycDocumentType;
  documentNumber: string;
  documentUrl: string;
  verificationStatus: DocumentVerificationStatus;
  verifiedAt?: string;
  verifiedBy?: string;
  remarks?: string;
  rejectionReason?: string;
}

// Bank Details Interface
export interface BankDetails {
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  accountHolderName?: string;
  branchName?: string;
  isVerified: boolean;
  verifiedAt?: string;
}

// Seller Metrics Interface
export interface SellerMetrics {
  rating: number;
  totalOrders: number;
  totalRevenue?: number;
  cancellationRate?: number;
  returnRate?: number;
  avgResponseTime?: number;
  totalProducts?: number;
  activeProducts?: number;
}

// Seller Reference Interface (for embedded references)
export interface SellerReference {
  _id: string;
  sellerId: string;
  storeName: string;
  name?: string;
  email?: string;
  mobile?: string;
}

// Seller Interface
export interface Seller {
  _id: string;
  sellerId: string;
  storeName: string;
  storeDescription?: string;
  storeLogo?: string;
  storeBanner?: string;
  name: string;
  email: string;
  mobile: string;
  status: SellerStatus;
  isApproved: boolean;
  isKycCompleted: boolean;
  kycStatus?: KycStatus;
  kycDocuments?: KycDocument[];
  bankDetails?: BankDetails;
  address?: SellerAddress;
  metrics: SellerMetrics;
  commissionRate?: number;
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
}

// Seller Summary (for lists)
export interface SellerSummary {
  _id: string;
  sellerId: string;
  storeName: string;
  name: string;
  email: string;
  mobile: string;
  status: SellerStatus;
  isApproved: boolean;
  isKycCompleted: boolean;
  metrics: SellerMetrics;
  createdAt: string;
}

// Pagination Interface
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// ============================================
// REQUEST DTOs
// ============================================

// Seller List Filters
export interface SellerFilters {
  page?: number;
  limit?: number;
  status?: SellerStatus;
  isApproved?: boolean;
  kycStatus?: KycStatus;
  search?: string;
  sortBy?: string;
  sortOrder?: number;
}

// Approve Seller Request
export interface ApproveSellerRequest {
  remarks?: string;
}

// Reject Seller Request
export interface RejectSellerRequest {
  reason: string;
}

// Verify KYC Document Request
export interface VerifyKycDocumentRequest {
  status: 'verified' | 'rejected';
  remarks?: string;
}

// Update Seller Status Request
export interface UpdateSellerStatusRequest {
  status: SellerStatus;
  reason?: string;
}

// Update Seller Profile Request
export interface UpdateSellerProfileRequest {
  storeName?: string;
  storeDescription?: string;
  address?: SellerAddress;
  commissionRate?: number;
}

// Update Commission Rate Request
export interface UpdateCommissionRequest {
  commissionRate: number;
  reason?: string;
}

// ============================================
// RESPONSE INTERFACES
// ============================================

// Generic API Response
export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message?: string;
  data: T;
}

// Sellers List Response Data
export interface SellersListData {
  sellers: SellerSummary[];
  pagination: Pagination;
}

// Pending Approval Response Data
export interface PendingApprovalData {
  sellers: Seller[];
  pagination: Pagination;
}

// Single Seller Response Data
export interface SellerData {
  seller: Seller;
}

// Approve/Reject Seller Response Data
export interface ApproveRejectData {
  seller: {
    _id: string;
    sellerId: string;
    isApproved: boolean;
    rejectionReason?: string;
  };
}

// KYC Document Verification Response Data
export interface KycVerificationData {
  document: {
    type: KycDocumentType;
    verificationStatus: DocumentVerificationStatus;
  };
}

// Commission Update Response Data
export interface CommissionUpdateData {
  sellerId: string;
  commissionRate: number;
}

// Seller Status Update Response Data
export interface SellerStatusUpdateData {
  seller: {
    _id: string;
    status: SellerStatus;
  };
}

// ============================================
// TYPE ALIASES FOR RESPONSES
// ============================================

export type SellersListResponse = ApiResponse<SellersListData>;
export type PendingApprovalResponse = ApiResponse<PendingApprovalData>;
export type SellerDetailResponse = ApiResponse<SellerData>;
export type ApproveSellerResponse = ApiResponse<ApproveRejectData>;
export type RejectSellerResponse = ApiResponse<ApproveRejectData>;
export type KycVerificationResponse = ApiResponse<KycVerificationData>;
export type SellerStatusResponse = ApiResponse<SellerStatusUpdateData>;
export type SellerProfileResponse = ApiResponse<SellerData>;
export type CommissionResponse = ApiResponse<CommissionUpdateData>;
