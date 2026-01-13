// Question Status Type
export type QuestionStatus = 'pending' | 'approved' | 'rejected' | 'answered';

// Answer Interface (for answers array)
export interface Answer {
  _id: string;
  userId: string;
  answer: string;
  isSellerAnswer: boolean;
  helpfulCount?: number;
  createdAt: Date | string;
}

// Question Interface
export interface Question {
  _id: string;
  productId: string | {
    _id: string;
    title: string;
    slug?: string;
    images?: string[];
  };
  userId: string | {
    _id: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    avatar?: string;
  };
  question: string;
  // Single answer field (legacy/fallback)
  answer?: string;
  isSellerAnswer?: boolean;
  answeredBy?: string | {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  answeredAt?: Date | string;
  // Answers array (new structure from API)
  answers?: Answer[];
  answersCount?: number;
  status: QuestionStatus;
  isAnswered?: boolean;
  isPurchaseVerified?: boolean;
  helpfulCount?: number;
  notHelpfulCount?: number;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// Question List Response
export interface QuestionListResponse {
  success: boolean;
  message: string;
  data: {
    questions: Question[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      pages: number;
    };
  };
}

// Answer Question Request
export interface AnswerQuestionRequest {
  answer: string;
}

// Question Filter Params
export interface QuestionFilterParams {
  page?: number;
  limit?: number;
  status?: QuestionStatus | string;
  answered?: boolean | string;
  productId?: string;
  userId?: string;
  search?: string;
  sort?: string;
}
