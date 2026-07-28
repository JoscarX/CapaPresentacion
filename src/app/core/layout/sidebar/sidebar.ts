import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {
  private authService = inject(AuthService);
  
  menuItems = [
    { label: 'Dashboard', icon: 'dashboard', route: '/dashboard' },
    { label: 'Inventario de Libros', icon: 'menu_book', route: '/libros' },
    { label: 'Préstamos', icon: 'swap_horiz', route: '/prestamos' },
    { label: 'Ventas y Compras', icon: 'shopping_cart', route: '/ventas' },
    { label: 'Visitantes', icon: 'people', route: '/visitantes' },
    { label: 'Penalizaciones', icon: 'gavel', route: '/penalizaciones' },
    { label: 'Reportes', icon: 'bar_chart', route: '/reportes', adminOnly: true },
  ];

  currentUser$ = this.authService.currentUser$;

  get isAdministrador(): boolean {
    let isAdmin = false;
    this.currentUser$.subscribe(user => {
      isAdmin = user?.rol === 'Administrador';
    }).unsubscribe();
    return isAdmin;
  }
}
