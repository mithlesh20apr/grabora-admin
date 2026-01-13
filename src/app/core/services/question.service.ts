import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  Question,
  QuestionListResponse,
  QuestionFilterParams,
  AnswerQuestionRequest
} from '../models/question.model';

@Injectable({
  providedIn: 'root'
})
export class QuestionService {
  private apiUrl = `${environment.apiUrl}questions`;

  constructor(private http: HttpClient) {}

  /**
   * Get all questions with filtering and pagination
   */
  getQuestions(params?: QuestionFilterParams): Observable<QuestionListResponse> {
    let queryParams = `page=${params?.page || 1}&limit=${params?.limit || 20}`;

    if (params?.status) queryParams += `&status=${params.status}`;
    if (params?.answered !== undefined) queryParams += `&answered=${params.answered}`;
    if (params?.productId) queryParams += `&productId=${params.productId}`;
    if (params?.userId) queryParams += `&userId=${params.userId}`;
    if (params?.search) queryParams += `&search=${params.search}`;
    if (params?.sort) queryParams += `&sort=${params.sort}`;

    return this.http.get<any>(`${this.apiUrl}?${queryParams}`).pipe(
      map(response => {
        // Handle different response structures
        if (response.data?.questions) {
          // Map pagination - handle both 'pages' and 'totalPages' field names
          const pagination = response.data.pagination || {};
          return {
            success: response.success ?? true,
            message: response.message ?? 'Questions retrieved successfully',
            data: {
              questions: response.data.questions,
              pagination: {
                total: pagination.total || response.data.questions.length,
                page: pagination.page || params?.page || 1,
                limit: pagination.limit || params?.limit || 20,
                pages: pagination.pages || pagination.totalPages || Math.ceil((pagination.total || response.data.questions.length) / (params?.limit || 20))
              }
            }
          };
        } else if (Array.isArray(response.data)) {
          return {
            success: response.success ?? true,
            message: response.message ?? 'Questions retrieved successfully',
            data: {
              questions: response.data,
              pagination: response.meta || {
                total: response.data.length,
                page: params?.page || 1,
                limit: params?.limit || 20,
                pages: 1
              }
            }
          };
        }
        return response;
      })
    );
  }

  /**
   * Get a single question by ID
   */
  getQuestionById(questionId: string): Observable<{ success: boolean; data: Question }> {
    return this.http.get<any>(`${this.apiUrl}/${questionId}`).pipe(
      map(response => ({
        success: response.success ?? true,
        data: response.data?.question || response.data || response
      }))
    );
  }

  /**
   * Answer a question as seller/admin
   */
  answerQuestion(questionId: string, data: AnswerQuestionRequest): Observable<{ success: boolean; data: Question; message: string }> {
    return this.http.patch<any>(`${this.apiUrl}/${questionId}/answer`, data).pipe(
      map(response => ({
        success: response.success ?? true,
        data: response.data?.question || response.data || response,
        message: response.message ?? 'Question answered successfully'
      }))
    );
  }

  /**
   * Delete a question
   */
  deleteQuestion(questionId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<any>(`${this.apiUrl}/${questionId}`).pipe(
      map(response => ({
        success: response.success ?? true,
        message: response.message ?? 'Question deleted successfully'
      }))
    );
  }

  /**
   * Update question status (approve/reject)
   */
  updateQuestionStatus(questionId: string, status: string): Observable<{ success: boolean; data: Question; message: string }> {
    return this.http.patch<any>(`${this.apiUrl}/${questionId}/status`, { status }).pipe(
      map(response => ({
        success: response.success ?? true,
        data: response.data?.question || response.data || response,
        message: response.message ?? 'Question status updated successfully'
      }))
    );
  }
}
