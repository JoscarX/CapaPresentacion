import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent, TopbarComponent],
  template: `
    <div class="flex h-screen bg-bg-color overflow-hidden">
      <!-- Sidebar -->
      <app-sidebar class="hidden lg:block z-20"></app-sidebar>
      
      <div class="flex-1 flex flex-col h-screen overflow-hidden relative">
        <!-- Background Decorative Blur (Glassmorphism effect) -->
        <div class="absolute top-0 right-0 w-96 h-96 bg-brand-blue opacity-[0.03] rounded-full blur-3xl pointer-events-none -z-10"></div>
        <div class="absolute bottom-0 left-10 w-72 h-72 bg-brand-cyan opacity-[0.03] rounded-full blur-3xl pointer-events-none -z-10"></div>

        <!-- Topbar -->
        <app-topbar class="z-10"></app-topbar>
        
        <!-- Main Content -->
        <main class="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8 z-0">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      width: 100vw;
    }
  `]
})
export class MainLayoutComponent {
}
