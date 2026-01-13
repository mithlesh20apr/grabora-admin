import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Product, ProductCreateDto, ProductUpdateDto } from '../models/products.model';

@Injectable({
  providedIn: 'root'
})
export class ProductsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}products`;

  /**
   * Map API response to Product model (normalize field names)
   */
  private mapApiResponseToProduct(apiProduct: any): Product {
    return {
      ...apiProduct,
      isFlashSale: apiProduct.flashSale ?? apiProduct.isFlashSale,
      isFeatured: apiProduct.isFeatured
    };
  }

  /**
   * Create a new product with images (multipart: supports multiple images up to 5)
   * @param formData - FormData containing product details and images
   * @returns Observable<Product>
   */
  createProduct(formData: FormData): Observable<Product> {
    return this.http.post<any>(this.apiUrl, formData).pipe(
      map((res: any) => {
        const product = res?.data?.product || res?.data || res;
        return this.mapApiResponseToProduct(product);
      })
    );
  }

  /**
   * Get all products
   * @returns Observable<Product[]>
   */
  getAllProducts(): Observable<Product[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      map((res: any) => {
        const products = res?.data?.products || res?.data || res;
        return products.map((p: any) => this.mapApiResponseToProduct(p));
      })
    );
  }

  /**
   * Get product by ID
   * @param id - Product ID
   * @returns Observable<Product>
   */
  getProductById(id: string): Observable<Product> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map((res: any) => {
        const product = res?.data?.product || res?.data || res;
        return this.mapApiResponseToProduct(product);
      })
    );
  }

  /**
   * Update product by ID (multipart: supports multiple images)
   * @param id - Product ID
   * @param formData - FormData containing updated product details
   * @returns Observable<Product>
   */
  updateProduct(id: string, formData: FormData): Observable<Product> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, formData).pipe(
      map((res: any) => {
        const product = res?.data?.product || res?.data || res;
        return this.mapApiResponseToProduct(product);
      })
    );
  }

  /**
   * Delete product by ID
   * @param id - Product ID
   * @returns Observable<any>
   */
  deleteProduct(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
      map((res: any) => res)
    );
  }
}
