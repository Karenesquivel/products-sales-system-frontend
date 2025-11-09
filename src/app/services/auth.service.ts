import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface User {
  userId: string;
  userName: string;
  email: string;
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  userName: string;
  email: string;
  role: string;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiration: string;
  refreshTokenExpiration: string;
}

export interface LogoutRequest {
  RefreshToken: string;
}

export interface RegisterRequest {
  userName: string;
  email: string;
  password: string;
  role: 'Admin' | 'Usuario';
}

export interface RegisterResponse {
  userId: string;
  userName: string;
  email: string;
  role: string;
  message?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private currentUser = signal<User | null>(null);
  private isAuthenticatedSignal = signal<boolean>(false);
  private apiUrl = environment.apiUrl;

  // Exposing readonly signals
  readonly user = this.currentUser.asReadonly();
  readonly isAuthenticated = this.isAuthenticatedSignal.asReadonly();

  constructor(private router: Router, private http: HttpClient) {
    this.checkStoredSession();
  }

  private checkStoredSession(): void {
    const storedUser = localStorage.getItem('currentUser');
    const accessToken = localStorage.getItem('accessToken');

    if (storedUser && accessToken) {
      try {
        const user = JSON.parse(storedUser);
        this.currentUser.set(user);
        this.isAuthenticatedSignal.set(true);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        this.clearSession();
      }
    }
  }

  login(email: string, password: string): Observable<LoginResponse> {
    const loginRequest: LoginRequest = { email, password };

    return this.http
      .post<LoginResponse>(`${this.apiUrl}/auth/login`, loginRequest)
      .pipe(
        map((response: LoginResponse) => {
          // Store user data
          const user: User = {
            userId: response.userId,
            userName: response.userName,
            email: response.email,
            role: response.role,
          };

          this.currentUser.set(user);
          this.isAuthenticatedSignal.set(true);

          // Store in localStorage
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('accessToken', response.accessToken);
          localStorage.setItem('refreshToken', response.refreshToken);
          localStorage.setItem(
            'accessTokenExpiration',
            response.accessTokenExpiration
          );
          localStorage.setItem(
            'refreshTokenExpiration',
            response.refreshTokenExpiration
          );

          return response;
        }),
        catchError(this.handleError)
      );
  }

  logout(callBackend: boolean = true): void {
    const refreshToken = localStorage.getItem('refreshToken');

    if (refreshToken && callBackend) {
      // Llamar al endpoint de logout del backend
      const logoutRequest: LogoutRequest = {
        RefreshToken: refreshToken,
      };

      this.http.post(`${this.apiUrl}/auth/logout`, logoutRequest).subscribe({
        next: () => {
          console.log('Logout exitoso en el servidor');
          this.performLogout();
        },
        error: (error) => {
          console.error('Error al hacer logout en el servidor:', error);
          // Aunque falle el logout en el servidor, limpiamos la sesión local
          this.performLogout();
        },
      });
    } else {
      // Si no hay refresh token o no se debe llamar al backend, solo limpiamos la sesión local
      this.performLogout();
    }
  }

  private performLogout(): void {
    this.currentUser.set(null);
    this.isAuthenticatedSignal.set(false);
    this.clearSession();
    this.router.navigate(['/login']);
  }

  register(
    userName: string,
    email: string,
    password: string,
    role: 'Admin' | 'Usuario'
  ): Observable<RegisterResponse> {
    const registerRequest: RegisterRequest = {
      userName,
      email,
      password,
      role,
    };

    return this.http
      .post<RegisterResponse>(`${this.apiUrl}/auth/register`, registerRequest)
      .pipe(catchError(this.handleError));
  }

  private clearSession(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('accessTokenExpiration');
    localStorage.removeItem('refreshTokenExpiration');
  }

  getCurrentUser(): User | null {
    return this.currentUser();
  }

  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Error desconocido';

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      errorMessage =
        error.error?.message ||
        error.error?.title ||
        `Error ${error.status}: ${error.statusText}`;
    }

    console.error('Error en la autenticación:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
