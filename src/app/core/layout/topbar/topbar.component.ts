import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Bell, Search, Menu } from 'lucide-angular';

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

        <!-- Search Bar -->
        <div class="hidden md:flex items-center bg-bg-color rounded-xl px-4 py-2.5 w-96 border border-border-color focus-within:border-brand-blue focus-within:shadow-sm transition-all">
          <lucide-icon name="search" [size]="18" class="text-text-muted mr-3"></lucide-icon>
          <input type="text" placeholder="Buscar libros, visitantes o préstamos..." 
                 class="bg-transparent border-none outline-none text-sm w-full text-text-main placeholder-text-muted font-inter" />
        </div>
      </div>

      <div class="flex items-center gap-6">
        <!-- Notifications -->
        <button class="relative text-text-muted hover:text-brand-blue transition-colors">
          <lucide-icon name="bell" [size]="22"></lucide-icon>
          <span class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-danger-color rounded-full border-2 border-surface-color"></span>
        </button>

        <div class="w-px h-8 bg-border-color"></div>

        <!-- User Profile -->
        <div class="flex items-center gap-3 cursor-pointer group">
          <div class="text-right hidden sm:block">
            <p class="text-sm font-semibold text-text-main group-hover:text-brand-blue transition-colors">Ana Rodríguez</p>
            <p class="text-xs text-text-muted">Bibliotecaria</p>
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
  readonly Bell = Bell;
  readonly Search = Search;
  readonly Menu = Menu;
}
