import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, LayoutDashboard, BookOpen, Users, LogOut, ArrowRightLeft, ShieldAlert, ShoppingCart, PieChart, ClipboardList } from 'lucide-angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <aside class="w-64 h-screen bg-surface-color border-r border-border-color flex flex-col transition-colors duration-300">
      <!-- Logo Area -->
      <div class="h-20 flex items-center px-6 border-b border-border-color">
        <div class="flex items-center gap-3 text-brand-blue dark:text-brand-cyan">
          <lucide-icon name="book-open" [size]="28" [strokeWidth]="2.5"></lucide-icon>
          <span class="text-2xl font-bold font-outfit tracking-tight text-text-main">SIGEBI</span>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 px-4 py-6 space-y-2 overflow-y-auto" *ngIf="authService.currentUser$ | async as user">
        <a *ngIf="user.rol !== 'Lector'" routerLink="/dashboard" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="layout-dashboard" [size]="20"></lucide-icon>
          <span>Dashboard</span>
        </a>
        
        <a routerLink="/catalogo" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="book-open" [size]="20"></lucide-icon>
          <span>Catálogo</span>
        </a>

        <a *ngIf="user.rol !== 'Lector'" routerLink="/prestamos" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="arrow-right-left" [size]="20"></lucide-icon>
          <span>Préstamos</span>
        </a>

        <a *ngIf="user.rol !== 'Lector'" routerLink="/visitantes" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="users" [size]="20"></lucide-icon>
          <span>Visitantes</span>
        </a>

        <a *ngIf="user.rol !== 'Lector'" routerLink="/penalizaciones" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="shield-alert" [size]="20"></lucide-icon>
          <span>Sanciones</span>
        </a>

        <a *ngIf="user.rol !== 'Lector'" routerLink="/ventas" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="shopping-cart" [size]="20"></lucide-icon>
          <span>Movimientos</span>
        </a>

        <a *ngIf="user.rol !== 'Lector'" routerLink="/reportes" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="pie-chart" [size]="20"></lucide-icon>
          <span>Reportes</span>
        </a>

        <a *ngIf="user.rol !== 'Lector'" routerLink="/auditoria" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="clipboard-list" [size]="20"></lucide-icon>
          <span>Auditoría</span>
        </a>

        <a *ngIf="user.rol !== 'Lector'" routerLink="/solicitudes/admin" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="clipboard-list" [size]="20"></lucide-icon>
          <span>Solicitudes</span>
        </a>

        <a *ngIf="user.rol === 'Lector'" routerLink="/solicitudes/mis-solicitudes" routerLinkActive="bg-primary-light text-brand-blue dark:bg-surface-hover dark:text-brand-cyan" 
           class="flex items-center gap-3 px-4 py-3 rounded-xl text-text-muted hover:bg-surface-hover hover:text-text-main transition-all font-medium">
          <lucide-icon name="clipboard-list" [size]="20"></lucide-icon>
          <span>Mis Solicitudes</span>
        </a>
      </nav>

      <!-- Bottom Actions -->
      <div class="p-4 border-t border-border-color space-y-2">
        <button (click)="logout()" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-danger-color hover:bg-danger-color hover:bg-opacity-10 transition-all font-medium">
          <lucide-icon name="log-out" [size]="20"></lucide-icon>
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class SidebarComponent {
  readonly LayoutDashboard = LayoutDashboard;
  readonly BookOpen = BookOpen;
  readonly Users = Users;
  readonly LogOut = LogOut;
  readonly ArrowRightLeft = ArrowRightLeft;
  readonly ShieldAlert = ShieldAlert;
  readonly ShoppingCart = ShoppingCart;
  readonly PieChart = PieChart;
  readonly ClipboardList = ClipboardList;

  public authService = inject(AuthService);

  constructor() {}

  logout() {
    this.authService.logout();
    window.location.href = '/login';
  }
}
