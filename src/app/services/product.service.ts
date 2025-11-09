import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Product {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  stock: number;
  imageUrl: string;
  isActive: boolean;
  createdDate: string;
  modificationDate: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http
      .get<Product[]>(`${this.apiUrl}/products`)
      .pipe(catchError(this.handleError));
  }

  getProductsByCategory(categoryId: string): Observable<Product[]> {
    return this.http
      .get<Product[]>(`${this.apiUrl}/products/category/${categoryId}`)
      .pipe(catchError(this.handleError));
  }

  getProductById(id: string): Observable<Product> {
    return this.http
      .get<Product>(`${this.apiUrl}/products/${id}`)
      .pipe(catchError(this.handleError));
  }

  /**
   * FormData fields for creating a product:
   * - categoryId: string
   * - name: string
   * - price: string (converted from number)
   * - stock: string (converted from number)
   * - image: File
   */
  createProduct(formData: FormData): Observable<Product> {
    return this.http
      .post<Product>(`${this.apiUrl}/products`, formData)
      .pipe(catchError(this.handleError));
  }

  /**
   * FormData fields for creating a product:
   * - categoryId: string
   * - name: string
   * - price: string (converted from number)
   * - stock: string (converted from number)
   * - image?: File
   * - isActive: boolean
   * - modificationDate: string (current date)
   * - createdDate: string (current date)
   */
  updateProduct(id: string, formData: FormData): Observable<void> {
    return this.http
      .put<void>(`${this.apiUrl}/products/${id}`, formData)
      .pipe(catchError(this.handleError));
  }

  deleteProduct(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/products/${id}`)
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

    console.error('Error en productos:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
