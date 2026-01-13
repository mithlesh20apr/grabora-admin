import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Category, CategoryCreateDto, CategoryUpdateDto } from '../models/categories.model';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
	private apiUrl = environment.apiUrl + 'categories';

	constructor(private http: HttpClient) {}

	// Create category (multipart: supports optional image file and imageUrl string)
	createCategory(
		form: FormData
	): Observable<Category> {
		return this.http.post<any>(`${this.apiUrl}`, form).pipe(
			map((res: any) => (res?.data?.category || res?.data || res) as Category)
		);
	}

	// Get all categories
	getAllCategories(): Observable<Category[]> {
		return this.http.get<any>(`${this.apiUrl}`).pipe(
			map((res: any) => (res?.data?.categories || res?.data || res) as Category[])
		);
	}

	// Get category by ID
	getCategoryById(id: string): Observable<Category> {
		return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
			map((res: any) => (res?.data?.category || res?.data || res) as Category)
		);
	}

	// Update category by ID (multipart: supports optional image file and imageUrl string)
	updateCategory(
		id: string,
		form: FormData
	): Observable<Category> {
		return this.http.put<any>(`${this.apiUrl}/${id}`, form).pipe(
			map((res: any) => (res?.data?.category || res?.data || res) as Category)
		);
	}

	// Delete category by ID
	deleteCategory(id: string): Observable<{ success: boolean } | any> {
		return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
			map((res: any) => res)
		);
	}

}

