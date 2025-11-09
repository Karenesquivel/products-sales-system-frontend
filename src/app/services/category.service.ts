import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CreateCategoryRequest {
  name: string;
  description: string;
}

export interface UpdateCategoryRequest {
  name: string;
  description: string;
  isActive: boolean;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdDate: string;
  modificationDate: string;
}

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getCategories(): Observable<Category[]> {
    return this.http
      .get<Category[]>(`${this.apiUrl}/categories`)
      .pipe(catchError(this.handleError));
  }

  getActiveCategories(): Observable<Category[]> {
    return this.http
      .get<Category[]>(`${this.apiUrl}/categories/active`)
      .pipe(catchError(this.handleError));
  }

  createCategory(name: string, description: string): Observable<Category> {
    const request: CreateCategoryRequest = { name, description };

    return this.http
      .post<Category>(`${this.apiUrl}/categories`, request)
      .pipe(catchError(this.handleError));
  }

  updateCategory(
    id: string,
    name: string,
    description: string,
    isActive: boolean
  ): Observable<void> {
    const request: UpdateCategoryRequest = { name, description, isActive };

    return this.http
      .put<void>(`${this.apiUrl}/categories/${id}`, request)
      .pipe(catchError(this.handleError));
  }

  deleteCategory(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/categories/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Error desconocido';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage =
        error.error?.message ||
        error.error?.title ||
        `Error ${error.status}: ${error.statusText}`;
    }

    console.error('Error en categorías:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
