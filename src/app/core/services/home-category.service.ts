import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HomeCategory, HomeCategoryFormData, HomeCategoryListResponse, HomeCategoryResponse } from '../models/home-category.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HomeCategoryService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}home-categories`;

  /**
   * Get all home categories
   */
  getHomeCategories(): Observable<HomeCategoryListResponse> {
    return this.http.get<HomeCategoryListResponse>(this.apiUrl);
  }

  /**
   * Get home category by ID
   */
  getHomeCategoryById(id: string): Observable<HomeCategoryResponse> {
    return this.http.get<HomeCategoryResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Update home category
   */
  updateHomeCategory(id: string, categoryData: Partial<HomeCategoryFormData> | FormData): Observable<HomeCategoryResponse> {
    return this.http.put<HomeCategoryResponse>(`${this.apiUrl}/${id}`, categoryData);
  }

  /**
   * Update category priority for sorting
   */
  updateCategoryPriority(id: string, priority: number): Observable<HomeCategoryResponse> {
    return this.http.put<HomeCategoryResponse>(`${this.apiUrl}/${id}`, { priority });
  }
}
