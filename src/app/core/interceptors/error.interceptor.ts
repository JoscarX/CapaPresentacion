import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMsg = 'Ocurrió un error inesperado.';

      if (error.error instanceof ErrorEvent) {
        // Error de lado del cliente
        errorMsg = `Error: ${error.error.message}`;
      } else {
        // Error del backend
        if (error.error && error.error.message) {
          errorMsg = error.error.message;
        } else if (error.error && error.error.Errors && error.error.Errors.length > 0) {
          errorMsg = error.error.Errors.join('\n');
        } else {
          errorMsg = `Código de Error: ${error.status}\nMensaje: ${error.message}`;
        }

        switch (error.status) {
          case 401:
            errorMsg = 'Sesión expirada o no autorizada. Por favor, inicie sesión nuevamente.';
            authService.logout();
            router.navigate(['/login']);
            break;
          case 403:
            errorMsg = 'No tiene permisos suficientes para realizar esta acción.';
            break;
          case 404:
            errorMsg = 'El recurso solicitado no fue encontrado.';
            break;
          case 422:
            // errorMsg ya tiene el texto del backend
            break;
          case 500:
            console.error('BACKEND 500 ERROR DETAILS:', error);
            errorMsg = 'Error interno: ' + (error.error?.message || 'Detalles en consola.');
            break;
        }
      }

      // Mostrar alerta al usuario para no fallar silenciosamente
      alert(errorMsg);

      return throwError(() => new Error(errorMsg));
    })
  );
};
