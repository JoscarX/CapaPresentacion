// Trigger rebuild
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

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
        canActivate: [roleGuard],
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'catalogo',
        loadComponent: () => import('./features/libros/libros.component').then(m => m.LibrosComponent)
      },
      {
        path: 'visitantes',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/visitantes/visitantes.component').then(m => m.VisitantesComponent)
      },
      {
        path: 'penalizaciones',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/sanciones/sanciones.component').then(m => m.SancionesComponent)
      },
      {
        path: 'prestamos',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/prestamos/prestamos.component').then(m => m.PrestamosComponent)
      },
      {
        path: 'ventas',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/ventas/ventas').then(m => m.Ventas)
      },
      {
        path: 'reportes',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/reportes/reportes').then(m => m.Reportes)
      },
      {
        path: 'auditoria',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/auditoria/auditoria').then(m => m.Auditoria)
      },
      {
        path: 'solicitudes/admin',
        canActivate: [roleGuard],
        loadComponent: () => import('./features/solicitudes/solicitudes-admin/solicitudes-admin').then(m => m.SolicitudesAdmin)
      },
      {
        path: 'solicitudes/mis-solicitudes',
        loadComponent: () => import('./features/solicitudes/solicitudes-lector/solicitudes-lector').then(m => m.SolicitudesLector)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
