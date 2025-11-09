import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../services/auth.service';

// Flag to prevent multiple 401 notifications
let isHandling401 = false;

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Handle 401 Unauthorized errors
      if (error.status === 401 && !isHandling401) {
        isHandling401 = true;

        // Show notification
        snackBar.open(
          'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
          'Cerrar',
          {
            duration: 5000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['error-snackbar'],
          }
        );

        // Logout without calling backend (since token is expired)
        authService.logout(false);

        // Reset flag after a delay
        setTimeout(() => {
          isHandling401 = false;
        }, 1000);
      }

      // Handle 403 Forbidden errors
      if (error.status === 403) {
        snackBar.open(
          'No tienes permisos para realizar esta acción.',
          'Cerrar',
          {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['error-snackbar'],
          }
        );
      }

      // Handle 500+ Server errors
      if (error.status >= 500) {
        snackBar.open(
          'Error del servidor. Por favor, intenta nuevamente más tarde.',
          'Cerrar',
          {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['error-snackbar'],
          }
        );
      }

      // Re-throw the error for component-level handling if needed
      return throwError(() => error);
    })
  );
};
