import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take } from 'rxjs';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.currentUser$.pipe(
    take(1),
    map(user => {
      // Si no hay usuario cargado aún pero hay token válido en local storage
      if (!user) {
        if (authService.isAuthenticated()) {
          // Podría ser un recargo de página rápido, permitimos pero en un entorno real esperaríamos
          // al load inicial. Para este caso, si llega aquí y no hay user object, devolvemos al login o catalogo
          return router.createUrlTree(['/catalogo']); 
        }
        return router.createUrlTree(['/login']);
      }

      if (user.rol === 'Lector') {
        if (state.url.includes('/catalogo')) {
          return true;
        }
        // Redirigimos al lector al catálogo si intenta ir a otra parte
        return router.createUrlTree(['/catalogo']);
      }

      return true; // Administrador o Bibliotecario tienen acceso a todo
    })
  );
};
