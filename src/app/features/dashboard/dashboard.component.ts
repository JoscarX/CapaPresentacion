import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Library, Users, BookMarked, AlertCircle, TrendingUp, Trophy, Activity, Bell, ShieldAlert } from 'lucide-angular';
import { DashboardService, DashboardMetrics } from '../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <div class="page-header">
        <div>
          <h1 class="text-3xl font-outfit font-bold text-text-main tracking-tight">Dashboard General</h1>
          <p class="text-text-muted mt-1">Resumen en tiempo real de SIGEBI.</p>
        </div>
      </div>

      <ng-container *ngIf="metrics; else loading">
        <!-- Metrics Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          
          <!-- Total Libros -->
          <div class="bg-surface-color p-6 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div class="absolute -right-6 -top-6 w-24 h-24 bg-brand-blue opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-brand-light flex items-center justify-center text-brand-blue group-hover:bg-brand-blue group-hover:text-white transition-colors duration-300">
                <lucide-icon name="library" [size]="24"></lucide-icon>
              </div>
              <div>
                <p class="text-sm font-medium text-text-muted">Total Libros</p>
                <h3 class="text-2xl font-bold font-outfit text-text-main mt-0.5">{{ metrics.totalLibros }}</h3>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2 text-sm">
              <span class="flex items-center text-success-color font-medium">
                <lucide-icon name="trending-up" [size]="14" class="mr-1"></lucide-icon> Ejemplares: {{ metrics.totalEjemplares }}
              </span>
            </div>
          </div>

          <!-- Visitantes Actuales -->
          <div class="bg-surface-color p-6 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div class="absolute -right-6 -top-6 w-24 h-24 bg-brand-cyan opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-brand-light flex items-center justify-center text-brand-cyan group-hover:bg-brand-cyan group-hover:text-white transition-colors duration-300">
                <lucide-icon name="users" [size]="24"></lucide-icon>
              </div>
              <div>
                <p class="text-sm font-medium text-text-muted">En Biblioteca</p>
                <h3 class="text-2xl font-bold font-outfit text-text-main mt-0.5">{{ metrics.visitantesActuales }}</h3>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2 text-sm">
              <span class="text-text-muted">Total Registrados: {{ metrics.totalVisitantes }}</span>
            </div>
          </div>

          <!-- Préstamos Activos -->
          <div class="bg-surface-color p-6 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div class="absolute -right-6 -top-6 w-24 h-24 bg-success-color opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-success-color group-hover:bg-success-color group-hover:text-white transition-colors duration-300">
                <lucide-icon name="book-marked" [size]="24"></lucide-icon>
              </div>
              <div>
                <p class="text-sm font-medium text-text-muted">Préstamos Activos</p>
                <h3 class="text-2xl font-bold font-outfit text-text-main mt-0.5">{{ metrics.prestamosActivos }}</h3>
              </div>
            </div>
          </div>

          <!-- Préstamos Vencidos (Mora) -->
          <div class="bg-surface-color p-6 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div class="absolute -right-6 -top-6 w-24 h-24 bg-danger-color opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-danger-color group-hover:bg-danger-color group-hover:text-white transition-colors duration-300">
                <lucide-icon name="alert-circle" [size]="24"></lucide-icon>
              </div>
              <div>
                <p class="text-sm font-medium text-text-muted">En Mora</p>
                <h3 class="text-2xl font-bold font-outfit text-text-main mt-0.5 text-danger-color">{{ metrics.prestamosVencidos }}</h3>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2 text-sm">
              <span class="text-danger-color font-medium" *ngIf="metrics.prestamosVencidos > 0">Requiere acción</span>
              <span class="text-success-color font-medium" *ngIf="metrics.prestamosVencidos === 0">Todo en orden</span>
            </div>
          </div>

          <!-- Sanciones Activas -->
          <div class="bg-surface-color p-6 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden">
            <div class="absolute -right-6 -top-6 w-24 h-24 bg-orange-500 opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300">
                <lucide-icon name="shield-alert" [size]="24"></lucide-icon>
              </div>
              <div>
                <p class="text-sm font-medium text-text-muted">Sanciones</p>
                <h3 class="text-2xl font-bold font-outfit text-text-main mt-0.5 text-orange-600">{{ metrics.sancionesActivas }}</h3>
              </div>
            </div>
            <div class="mt-4 flex items-center gap-2 text-sm">
              <span class="text-orange-600 font-medium" *ngIf="metrics.sancionesActivas > 0">Visitantes bloqueados</span>
              <span class="text-text-muted" *ngIf="metrics.sancionesActivas === 0">Ninguna activa</span>
            </div>
          </div>

        </div>
        
        <!-- Advanced Intelligence Content -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          
          <!-- Top Libros Populares -->
          <div class="lg:col-span-2 bg-surface-color rounded-2xl border border-border-color shadow-sm flex flex-col h-[28rem]">
            <div class="p-6 border-b border-border-color flex justify-between items-center bg-bg-color rounded-t-2xl">
              <h3 class="text-lg font-bold font-outfit text-text-main flex items-center gap-2">
                <lucide-icon name="trophy" class="text-yellow-500" [size]="20"></lucide-icon>
                Libros en Tendencia
              </h3>
            </div>
            <div class="flex-1 p-6 overflow-y-auto">
               <div *ngIf="metrics.librosPopulares && metrics.librosPopulares.length > 0; else noBooks" class="space-y-4">
                 <div *ngFor="let libro of metrics.librosPopulares; let i = index" class="flex items-center gap-4 p-3 hover:bg-surface-hover rounded-xl border border-transparent hover:border-border-color transition-colors">
                   <div class="text-xl font-bold text-text-muted w-6 text-center">{{ i + 1 }}</div>
                   <div class="w-12 h-16 bg-brand-light rounded overflow-hidden shadow-sm flex-shrink-0 flex items-center justify-center">
                     <img *ngIf="libro.portadaBase64" [src]="libro.portadaBase64" class="w-full h-full object-cover">
                     <lucide-icon *ngIf="!libro.portadaBase64" name="book-marked" class="text-brand-blue/30" [size]="20"></lucide-icon>
                   </div>
                   <div class="flex-1 min-w-0">
                     <h4 class="font-bold text-text-main truncate">{{ libro.nombre }}</h4>
                     <p class="text-sm text-text-muted mt-1">{{ libro.totalPrestamos }} préstamos históricos</p>
                   </div>
                   <div class="hidden sm:flex px-3 py-1 bg-brand-light text-brand-blue rounded-full text-xs font-bold">
                     Top
                   </div>
                 </div>
               </div>
               <ng-template #noBooks>
                 <div class="flex flex-col items-center justify-center h-full text-center text-text-muted">
                   <lucide-icon name="library" [size]="32" class="mb-3 opacity-50"></lucide-icon>
                   <p class="text-sm">Aún no hay suficientes datos de préstamos para calcular tendencias.</p>
                 </div>
               </ng-template>
            </div>
          </div>
          
          <!-- Actividad Reciente Feed -->
          <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm h-[28rem] flex flex-col">
            <div class="p-6 border-b border-border-color bg-bg-color rounded-t-2xl flex items-center gap-2">
              <lucide-icon name="activity" class="text-brand-cyan" [size]="20"></lucide-icon>
              <h3 class="text-lg font-bold font-outfit text-text-main">Actividad Crítica</h3>
            </div>
            <div class="flex-1 overflow-y-auto p-4 space-y-3">
              
              <div *ngIf="metrics.actividadReciente && metrics.actividadReciente.length > 0; else noActivity">
                <div *ngFor="let act of metrics.actividadReciente" class="p-3 rounded-xl border flex gap-3 text-sm transition-all hover:-translate-y-0.5 mb-3"
                     [ngClass]="act.tipo === 'Sancion' ? 'bg-danger-color/5 border-danger-color/20 text-danger-color' : 'bg-orange-50 dark:bg-orange-900/20 border-orange-500/20 text-orange-600'">
                  <lucide-icon [name]="act.tipo === 'Sancion' ? 'alert-circle' : 'bell'" [size]="18" class="flex-shrink-0 mt-0.5"></lucide-icon>
                  <div>
                    <p class="font-medium leading-tight mb-1" [ngClass]="act.tipo === 'Sancion' ? 'text-danger-color' : 'text-orange-600 dark:text-orange-400'">{{ act.mensaje }}</p>
                    <p class="text-[11px] opacity-70">{{ act.fecha | date:'short' }}</p>
                  </div>
                </div>
              </div>

              <ng-template #noActivity>
                <div class="flex flex-col items-center justify-center h-full text-center text-text-muted pb-8 mt-12">
                  <lucide-icon name="check-circle" [size]="32" class="mb-3 text-success-color opacity-70"></lucide-icon>
                  <p class="text-sm">No hay actividad crítica reciente. Todo está en orden.</p>
                </div>
              </ng-template>
            </div>
          </div>
        </div>

      </ng-container>

      <ng-template #loading>
        <div class="flex justify-center items-center h-64">
           <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue"></div>
        </div>
      </ng-template>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  metrics: DashboardMetrics | null = null;
  
  readonly Library = Library;
  readonly Users = Users;
  readonly BookMarked = BookMarked;
  readonly AlertCircle = AlertCircle;
  readonly TrendingUp = TrendingUp;
  readonly Trophy = Trophy;
  readonly Activity = Activity;
  readonly Bell = Bell;
  readonly ShieldAlert = ShieldAlert;

  ngOnInit() {
    this.dashboardService.getMetrics().subscribe({
      next: (data) => {
        this.metrics = data;
      },
      error: (err) => console.error('Error cargando métricas', err)
    });
  }
}
