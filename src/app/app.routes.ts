// Trigger rebuild
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'catalogo',
        loadComponent: () => import('./features/libros/libros.component').then(m => m.LibrosComponent)
      },
      {
        path: 'visitantes',
        loadComponent: () => import('./features/visitantes/visitantes.component').then(m => m.VisitantesComponent)
      },
      {
        path: 'penalizaciones',
        loadComponent: () => import('./features/sanciones/sanciones.component').then(m => m.SancionesComponent)
      },
      {
        path: 'prestamos',
        loadComponent: () => import('./features/prestamos/prestamos.component').then(m => m.PrestamosComponent)
      },
      {
        path: 'ventas',
        loadComponent: () => import('./features/ventas/ventas').then(m => m.Ventas)
      },
      {
        path: 'reportes',
        loadComponent: () => import('./features/reportes/reportes').then(m => m.Reportes)
      },
      {
        path: 'auditoria',
        loadComponent: () => import('./features/auditoria/auditoria').then(m => m.Auditoria)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
