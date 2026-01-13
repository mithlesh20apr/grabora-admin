import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductFeatureService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}`;

  /**
   * Toggle flash sale status for a product
   */
  toggleFlashSale(productId: string, isFlashSale: boolean): Observable<any> {
    const formData = new FormData();
    formData.append('flashSale', isFlashSale.toString());
    return this.http.put(`${this.baseUrl}flash-sale/${productId}`, formData);
  }

  /**
   * Toggle homepage featured/boost status for a product
   */
  toggleHomeBoost(productId: string, isFeatured: boolean): Observable<any> {
    const formData = new FormData();
    formData.append('isFeatured', isFeatured.toString());
    return this.http.put(`${this.baseUrl}home-boost/${productId}`, formData);
  }
}
