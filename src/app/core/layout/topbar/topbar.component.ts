import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Search, Menu } from 'lucide-angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <header class="h-20 bg-surface-color border-b border-border-color flex items-center justify-between px-8 transition-colors duration-300">
      <div class="flex items-center gap-4 flex-1">
        <!-- Optional Mobile Menu Toggle -->
        <button class="lg:hidden text-text-muted hover:text-text-main transition-colors">
          <lucide-icon name="menu" [size]="24"></lucide-icon>
        </button>

        <!-- Search Bar (Hidden as requested) -->
        <div class="hidden md:flex items-center rounded-xl px-4 py-2.5 w-96 transition-all">
        </div>
      </div>

      <div class="flex items-center gap-6">
        <!-- Removed Notifications -->

        <!-- User Profile -->
        <div class="flex items-center gap-3 cursor-pointer group" *ngIf="authService.currentUser$ | async as user">
          <div class="text-right hidden sm:block">
            <p class="text-sm font-semibold text-text-main group-hover:text-brand-blue transition-colors">{{ user.nombre || 'Usuario' }}</p>
            <p class="text-xs text-text-muted">{{ user.rol || 'Rol' }}</p>
          </div>
          <img src="assets/images/avatar.jpg" alt="Profile" class="w-10 h-10 rounded-full object-cover border-2 border-border-color group-hover:border-brand-blue transition-colors" />
        </div>
      </div>
    </header>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class TopbarComponent {
  readonly Search = Search;
  readonly Menu = Menu;

  public authService = inject(AuthService);
}
