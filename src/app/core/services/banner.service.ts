import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Banner, BannerFormData, BannerListResponse, BannerResponse } from '../models/banner.model';
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class BannerService {
  private http = inject(HttpClient);
  
  private apiUrl = `${environment.apiUrl}banners`;

  /**
   * Get all banners
   */
  getBanners(): Observable<BannerListResponse> {
    return this.http.get<BannerListResponse>(this.apiUrl);
  }

  /**
   * Get banner by ID
   */
  getBannerById(id: string): Observable<BannerResponse> {
    return this.http.get<BannerResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new banner
   */
  createBanner(bannerData: BannerFormData | FormData): Observable<BannerResponse> {
    return this.http.post<BannerResponse>(this.apiUrl, bannerData);
  }

  /**
   * Update banner
   */
  updateBanner(id: string, bannerData: Partial<BannerFormData> | FormData): Observable<BannerResponse> {
    return this.http.put<BannerResponse>(`${this.apiUrl}/${id}`, bannerData);
  }

  /**
   * Delete banner
   */
  deleteBanner(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.apiUrl}/${id}`);
  }
}
