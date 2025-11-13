import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SaleItem {
  id: string;
  saleId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  userId: string;
  saleDate: string;
  total: number;
  remarks: string;
  user: any | null;
  saleItems: SaleItem[];
  createdDate: string;
  modificationDate?: string | null;
}

export interface CreateSaleItemRequest {
  productId: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface CreateSaleRequest {
  userId: string;
  saleDate: string;
  total: number;
  remarks: string;
  saleItems: CreateSaleItemRequest[];
}

export interface CreateSaleResponse {
  id: string;
  userId: string;
  saleDate: string;
  total: number;
  remarks: string;
}

@Injectable({
  providedIn: 'root',
})
export class SaleService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSales(): Observable<Sale[]> {
    return this.http
      .get<Sale[]>(`${this.apiUrl}/sales`)
      .pipe(catchError(this.handleError));
  }

  getSaleById(id: string): Observable<Sale> {
    return this.http
      .get<Sale>(`${this.apiUrl}/sales/${id}`)
      .pipe(catchError(this.handleError));
  }

  createSale(request: CreateSaleRequest): Observable<CreateSaleResponse> {
    return this.http
      .post<CreateSaleResponse>(`${this.apiUrl}/sales`, request)
      .pipe(catchError(this.handleError));
  }

  deleteSale(id: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/sales/${id}`)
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

    console.error('Error en ventas:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
