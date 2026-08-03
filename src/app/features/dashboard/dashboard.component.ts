import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { 
  LucideAngularModule, 
  Library, Users, BookMarked, AlertCircle, TrendingUp, Trophy, Activity, Bell, ShieldAlert,
  BarChart2, BookOpen, Inbox, PackageX, Wrench, CalendarCheck, Clock, UserX, Database, Zap, Plus, Undo2, UserPlus
} from 'lucide-angular';
import { DashboardService, DashboardGeneral } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="space-y-6">
      <div class="page-header flex justify-between items-center">
        <div>
          <h1 class="text-3xl font-outfit font-bold text-text-main tracking-tight">Dashboard General</h1>
          <p class="text-text-muted mt-1">Resumen ejecutivo y operativo de SIGEBI.</p>
        </div>
        <button (click)="navegar('/reportes')" class="px-4 py-2 bg-brand-blue text-white rounded-xl text-sm font-semibold hover:bg-brand-dark transition-colors flex items-center gap-2">
          <lucide-icon name="bar-chart-2" [size]="16"></lucide-icon>
          Ir a Reportes
        </button>
      </div>

      <!-- Skeleton Loader -->
      <ng-container *ngIf="!data && !error">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div *ngFor="let s of [1,2,3,4,5,6]" class="bg-surface-color p-5 rounded-2xl border border-border-color animate-pulse">
            <div class="h-3 bg-border-color rounded w-2/3 mb-3"></div>
            <div class="h-7 bg-border-color rounded w-1/2 mb-2"></div>
            <div class="h-2 bg-border-color rounded w-3/4"></div>
          </div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="bg-surface-color p-6 rounded-2xl border border-border-color h-72 animate-pulse">
            <div class="h-4 bg-border-color rounded w-1/3 mb-4"></div>
            <div class="h-40 bg-border-color rounded"></div>
          </div>
          <div class="bg-surface-color p-6 rounded-2xl border border-border-color h-72 animate-pulse">
            <div class="h-4 bg-border-color rounded w-1/3 mb-4"></div>
            <div class="h-40 bg-border-color rounded"></div>
          </div>
        </div>
      </ng-container>

      <!-- Error State -->
      <div *ngIf="error" class="bg-danger-color/10 border border-danger-color/20 rounded-2xl p-8 text-center">
        <lucide-icon name="alert-circle" [size]="32" class="text-danger-color mb-3 mx-auto"></lucide-icon>
        <p class="text-danger-color font-semibold mb-2">Error al cargar el dashboard</p>
        <p class="text-text-muted text-sm mb-4">{{ error }}</p>
        <button (click)="cargarDatos()" class="px-4 py-2 bg-danger-color text-white rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity">Reintentar</button>
      </div>

      <ng-container *ngIf="data">

        <!-- ═══════════ FILA 1: Tarjetas Principales ═══════════ -->
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <!-- Obras registradas -->
          <div class="bg-surface-color p-5 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden cursor-pointer" (click)="navegar('/catalogo')">
            <div class="absolute -right-4 -top-4 w-16 h-16 bg-brand-blue opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-9 h-9 rounded-lg bg-brand-light flex items-center justify-center text-brand-blue group-hover:bg-brand-blue group-hover:text-white transition-colors duration-300">
                <lucide-icon name="library" [size]="18"></lucide-icon>
              </div>
              <p class="text-xs font-medium text-text-muted">Obras registradas</p>
            </div>
            <h3 class="text-2xl font-bold font-outfit text-text-main">{{ data.resumen.obrasRegistradas }}</h3>
            <p class="text-xs text-text-muted mt-1">{{ data.resumen.edicionesRegistradas }} ediciones</p>
          </div>

          <!-- Ejemplares disponibles -->
          <div class="bg-surface-color p-5 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden cursor-pointer" (click)="navegar('/reportes', {tipo: 'inventario'})">
            <div class="absolute -right-4 -top-4 w-16 h-16 bg-brand-cyan opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-9 h-9 rounded-lg bg-brand-light flex items-center justify-center text-brand-cyan group-hover:bg-brand-cyan group-hover:text-white transition-colors duration-300">
                <lucide-icon name="book-open" [size]="18"></lucide-icon>
              </div>
              <p class="text-xs font-medium text-text-muted">Ejemplares disponibles</p>
            </div>
            <h3 class="text-2xl font-bold font-outfit text-text-main">{{ data.resumen.ejemplaresDisponibles }}</h3>
            <p class="text-xs text-text-muted mt-1">{{ data.resumen.totalEjemplares }} totales</p>
          </div>

          <!-- Préstamos activos -->
          <div class="bg-surface-color p-5 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden cursor-pointer" (click)="navegar('/reportes', {tipo: 'prestamos', estado: 'activo'})">
            <div class="absolute -right-4 -top-4 w-16 h-16 bg-success-color opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-9 h-9 rounded-lg bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-success-color group-hover:bg-success-color group-hover:text-white transition-colors duration-300">
                <lucide-icon name="book-marked" [size]="18"></lucide-icon>
              </div>
              <p class="text-xs font-medium text-text-muted">Préstamos activos</p>
            </div>
            <h3 class="text-2xl font-bold font-outfit text-text-main">{{ data.resumen.prestamosActivos }}</h3>
            <p class="text-xs text-text-muted mt-1" *ngIf="data.resumen.proximosAVencer > 0">{{ data.resumen.proximosAVencer }} próximo(s) a vencer</p>
          </div>

          <!-- En mora -->
          <div class="bg-surface-color p-5 rounded-2xl border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden cursor-pointer" [ngClass]="data.resumen.prestamosEnMora > 0 ? 'border-danger-color/30' : 'border-border-color'" (click)="navegar('/reportes', {tipo: 'prestamos', estado: 'mora'})">
            <div class="absolute -right-4 -top-4 w-16 h-16 bg-danger-color opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-danger-color group-hover:bg-danger-color group-hover:text-white transition-colors duration-300">
                <lucide-icon name="alert-circle" [size]="18"></lucide-icon>
              </div>
              <p class="text-xs font-medium text-text-muted">En mora</p>
            </div>
            <h3 class="text-2xl font-bold font-outfit" [ngClass]="data.resumen.prestamosEnMora > 0 ? 'text-danger-color' : 'text-text-main'">{{ data.resumen.prestamosEnMora }}</h3>
            <p class="text-xs mt-1" [ngClass]="data.resumen.prestamosEnMora > 0 ? 'text-danger-color font-medium' : 'text-success-color'">{{ data.resumen.prestamosEnMora > 0 ? 'Requiere atención' : 'Todo en orden' }}</p>
          </div>

          <!-- Sanciones activas -->
          <div class="bg-surface-color p-5 rounded-2xl border shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden cursor-pointer" [ngClass]="data.resumen.sancionesActivas > 0 ? 'border-orange-500/30' : 'border-border-color'" (click)="navegar('/reportes', {tipo: 'sanciones', estado: 'activa'})">
            <div class="absolute -right-4 -top-4 w-16 h-16 bg-orange-500 opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-9 h-9 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300">
                <lucide-icon name="shield-alert" [size]="18"></lucide-icon>
              </div>
              <p class="text-xs font-medium text-text-muted">Sanciones activas</p>
            </div>
            <h3 class="text-2xl font-bold font-outfit" [ngClass]="data.resumen.sancionesActivas > 0 ? 'text-orange-600' : 'text-text-main'">{{ data.resumen.sancionesActivas }}</h3>
            <p class="text-xs mt-1" [ngClass]="data.resumen.sancionesActivas > 0 ? 'text-orange-600 font-medium' : 'text-text-muted'">{{ data.resumen.visitantesBloqueados > 0 ? data.resumen.visitantesBloqueados + ' visitante(s) bloqueado(s)' : 'Ninguna activa' }}</p>
          </div>

          <!-- Solicitudes pendientes -->
          <div class="bg-surface-color p-5 rounded-2xl border border-border-color shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden cursor-pointer" (click)="navegar('/reportes', {tipo: 'solicitudes', estado: 'pendiente'})">
            <div class="absolute -right-4 -top-4 w-16 h-16 bg-violet-500 opacity-5 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
            <div class="flex items-center gap-3 mb-2">
              <div class="w-9 h-9 rounded-lg bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center text-violet-600 group-hover:bg-violet-500 group-hover:text-white transition-colors duration-300">
                <lucide-icon name="inbox" [size]="18"></lucide-icon>
              </div>
              <p class="text-xs font-medium text-text-muted">Solicitudes pendientes</p>
            </div>
            <h3 class="text-2xl font-bold font-outfit text-text-main">{{ data.resumen.solicitudesPendientes }}</h3>
            <p class="text-xs text-text-muted mt-1">Por atender</p>
          </div>
        </div>

        <!-- ═══════════ FILA 2: Indicadores Secundarios ═══════════ -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div class="bg-surface-color px-4 py-3 rounded-xl border border-border-color flex items-center gap-3 cursor-pointer hover:border-brand-blue/30 transition-colors" (click)="navegar('/reportes', {tipo: 'inventario', stockMaximo: '0'})">
            <lucide-icon name="package-x" [size]="16" class="text-danger-color flex-shrink-0"></lucide-icon>
            <div>
              <p class="text-lg font-bold font-outfit text-text-main">{{ data.resumen.librosAgotados }}</p>
              <p class="text-[10px] text-text-muted leading-tight">Libros agotados</p>
            </div>
          </div>
          <div class="bg-surface-color px-4 py-3 rounded-xl border border-border-color flex items-center gap-3 cursor-pointer hover:border-brand-blue/30 transition-colors" (click)="navegar('/reportes', {tipo: 'inventario', fueraServicio: 'true'})">
            <lucide-icon name="wrench" [size]="16" class="text-orange-500 flex-shrink-0"></lucide-icon>
            <div>
              <p class="text-lg font-bold font-outfit text-text-main">{{ data.resumen.ejemplaresFueraDeServicio }}</p>
              <p class="text-[10px] text-text-muted leading-tight">Fuera de servicio</p>
            </div>
          </div>
          <div class="bg-surface-color px-4 py-3 rounded-xl border border-border-color flex items-center gap-3 cursor-pointer hover:border-brand-blue/30 transition-colors" (click)="navegar('/reportes', {tipo: 'prestamos', estado: 'hoy'})">
            <lucide-icon name="calendar-check" [size]="16" class="text-brand-blue flex-shrink-0"></lucide-icon>
            <div>
              <p class="text-lg font-bold font-outfit text-text-main">{{ data.resumen.devolucionesEsperadasHoy }}</p>
              <p class="text-[10px] text-text-muted leading-tight">Devoluciones hoy</p>
            </div>
          </div>
          <div class="bg-surface-color px-4 py-3 rounded-xl border border-border-color flex items-center gap-3 cursor-pointer hover:border-brand-blue/30 transition-colors" (click)="navegar('/reportes', {tipo: 'prestamos', estado: 'proximo'})">
            <lucide-icon name="clock" [size]="16" class="text-amber-500 flex-shrink-0"></lucide-icon>
            <div>
              <p class="text-lg font-bold font-outfit text-text-main">{{ data.resumen.proximosAVencer }}</p>
              <p class="text-[10px] text-text-muted leading-tight">Próximos a vencer</p>
            </div>
          </div>
          <div class="bg-surface-color px-4 py-3 rounded-xl border border-border-color flex items-center gap-3 cursor-pointer hover:border-brand-blue/30 transition-colors" (click)="navegar('/reportes', {tipo: 'sanciones', estado: 'activa'})">
            <lucide-icon name="user-x" [size]="16" class="text-red-500 flex-shrink-0"></lucide-icon>
            <div>
              <p class="text-lg font-bold font-outfit text-text-main">{{ data.resumen.visitantesBloqueados }}</p>
              <p class="text-[10px] text-text-muted leading-tight">Visitantes bloqueados</p>
            </div>
          </div>
          <div class="bg-surface-color px-4 py-3 rounded-xl border border-border-color flex items-center gap-3 cursor-pointer hover:border-brand-blue/30 transition-colors" (click)="navegar('/reportes', {tipo: 'inventario'})">
            <lucide-icon name="database" [size]="16" class="text-brand-cyan flex-shrink-0"></lucide-icon>
            <div>
              <p class="text-lg font-bold font-outfit text-text-main">{{ data.resumen.totalEjemplares }}</p>
              <p class="text-[10px] text-text-muted leading-tight">Ejemplares totales</p>
            </div>
          </div>
        </div>

        <!-- ═══════════ FILA 3: Acciones Rápidas ═══════════ -->
        <div class="bg-surface-color rounded-2xl border border-border-color p-5">
          <h3 class="text-sm font-bold font-outfit text-text-main mb-3 flex items-center gap-2">
            <lucide-icon name="zap" [size]="16" class="text-amber-500"></lucide-icon>
            Acciones Rápidas
          </h3>
          <div class="flex flex-wrap gap-2">
            <button (click)="navegar('/catalogo')" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-xs font-medium text-text-main hover:border-brand-blue hover:text-brand-blue transition-colors flex items-center gap-1.5">
              <lucide-icon name="plus" [size]="14"></lucide-icon> Registrar libro
            </button>
            <button (click)="navegar('/prestamos')" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-xs font-medium text-text-main hover:border-brand-blue hover:text-brand-blue transition-colors flex items-center gap-1.5">
              <lucide-icon name="book-marked" [size]="14"></lucide-icon> Registrar préstamo
            </button>
            <button (click)="navegar('/prestamos')" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-xs font-medium text-text-main hover:border-success-color hover:text-success-color transition-colors flex items-center gap-1.5">
              <lucide-icon name="undo-2" [size]="14"></lucide-icon> Procesar devolución
            </button>
            <button (click)="navegar('/solicitudes')" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-xs font-medium text-text-main hover:border-violet-500 hover:text-violet-500 transition-colors flex items-center gap-1.5">
              <lucide-icon name="inbox" [size]="14"></lucide-icon> Ver solicitudes
            </button>
            <button (click)="navegar('/visitantes')" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-xs font-medium text-text-main hover:border-brand-cyan hover:text-brand-cyan transition-colors flex items-center gap-1.5">
              <lucide-icon name="user-plus" [size]="14"></lucide-icon> Registrar visitante
            </button>
            <button (click)="navegar('/reportes', {tipo: 'inventario', stockMaximo: '0'})" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-xs font-medium text-text-main hover:border-danger-color hover:text-danger-color transition-colors flex items-center gap-1.5">
              <lucide-icon name="package-x" [size]="14"></lucide-icon> Libros agotados
            </button>
            <button (click)="navegar('/reportes')" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-xs font-medium text-text-main hover:border-brand-blue hover:text-brand-blue transition-colors flex items-center gap-1.5">
              <lucide-icon name="bar-chart-3" [size]="14"></lucide-icon> Generar reporte
            </button>
          </div>
        </div>

        <!-- ═══════════ FILA 4: Estado del Inventario + Actividad Mensual ═══════════ -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Estado del Inventario (Gráfico de dona con CSS) -->
          <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm">
            <div class="p-5 border-b border-border-color bg-bg-color rounded-t-2xl flex justify-between items-center">
              <h3 class="text-base font-bold font-outfit text-text-main flex items-center gap-2">
                <lucide-icon name="pie-chart" [size]="18" class="text-brand-blue"></lucide-icon>
                Estado del Inventario
              </h3>
              <button (click)="navegar('/reportes', {tipo: 'inventario'})" class="text-xs text-brand-blue hover:underline">Ver reporte completo</button>
            </div>
            <div class="p-5">
              <div class="flex items-center gap-8">
                <!-- Donut Chart CSS-only -->
                <div class="relative w-36 h-36 flex-shrink-0">
                  <svg viewBox="0 0 36 36" class="w-full h-full transform -rotate-90">
                    <circle cx="18" cy="18" r="15.91549" fill="none" stroke="currentColor" class="text-border-color" stroke-width="3"></circle>
                    <circle cx="18" cy="18" r="15.91549" fill="none" stroke="#22c55e" stroke-width="3"
                      [attr.stroke-dasharray]="getDonutSegment(data.estadoInventario.disponibles)" stroke-dashoffset="0"></circle>
                    <circle cx="18" cy="18" r="15.91549" fill="none" stroke="#3b82f6" stroke-width="3"
                      [attr.stroke-dasharray]="getDonutSegment(data.estadoInventario.prestados)"
                      [attr.stroke-dashoffset]="'-' + getDonutOffset(data.estadoInventario.disponibles)"></circle>
                    <circle cx="18" cy="18" r="15.91549" fill="none" stroke="#f59e0b" stroke-width="3"
                      [attr.stroke-dasharray]="getDonutSegment(data.estadoInventario.mantenimiento)"
                      [attr.stroke-dashoffset]="'-' + getDonutOffset(data.estadoInventario.disponibles + data.estadoInventario.prestados)"></circle>
                    <circle cx="18" cy="18" r="15.91549" fill="none" stroke="#ef4444" stroke-width="3"
                      [attr.stroke-dasharray]="getDonutSegment(data.estadoInventario.extraviados)"
                      [attr.stroke-dashoffset]="'-' + getDonutOffset(data.estadoInventario.disponibles + data.estadoInventario.prestados + data.estadoInventario.mantenimiento)"></circle>
                    <circle cx="18" cy="18" r="15.91549" fill="none" stroke="#6b7280" stroke-width="3"
                      [attr.stroke-dasharray]="getDonutSegment(data.estadoInventario.baja)"
                      [attr.stroke-dashoffset]="'-' + getDonutOffset(data.estadoInventario.disponibles + data.estadoInventario.prestados + data.estadoInventario.mantenimiento + data.estadoInventario.extraviados)"></circle>
                  </svg>
                  <div class="absolute inset-0 flex flex-col items-center justify-center">
                    <span class="text-xl font-bold font-outfit text-text-main">{{ data.estadoInventario.total }}</span>
                    <span class="text-[10px] text-text-muted">Total</span>
                  </div>
                </div>
                <!-- Leyenda -->
                <div class="flex-1 space-y-2 text-sm">
                  <div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-green-500"></span>Disponibles</div><span class="font-bold text-text-main">{{ data.estadoInventario.disponibles }}</span></div>
                  <div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-blue-500"></span>Prestados</div><span class="font-bold text-text-main">{{ data.estadoInventario.prestados }}</span></div>
                  <div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-amber-500"></span>Mantenimiento</div><span class="font-bold text-text-main">{{ data.estadoInventario.mantenimiento }}</span></div>
                  <div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-red-500"></span>Extraviados</div><span class="font-bold text-text-main">{{ data.estadoInventario.extraviados }}</span></div>
                  <div class="flex items-center justify-between"><div class="flex items-center gap-2"><span class="w-3 h-3 rounded-full bg-gray-500"></span>Baja</div><span class="font-bold text-text-main">{{ data.estadoInventario.baja }}</span></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Actividad Mensual (Barras CSS) -->
          <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm">
            <div class="p-5 border-b border-border-color bg-bg-color rounded-t-2xl flex justify-between items-center">
              <h3 class="text-base font-bold font-outfit text-text-main flex items-center gap-2">
                <lucide-icon name="bar-chart-3" [size]="18" class="text-brand-cyan"></lucide-icon>
                Actividad de Préstamos (6 meses)
              </h3>
              <button (click)="navegar('/reportes', {tipo: 'prestamos'})" class="text-xs text-brand-blue hover:underline">Ver reporte completo</button>
            </div>
            <div class="p-5">
              <div class="flex items-end gap-1 h-40">
                <div *ngFor="let mes of data.actividadMensual" class="flex-1 flex flex-col items-center gap-1">
                  <div class="w-full flex flex-col items-center gap-0.5" style="height: 130px; justify-content: flex-end;">
                    <div class="w-full max-w-[20px] bg-brand-blue rounded-t transition-all duration-300" [style.height.px]="getBarHeight(mes.prestamos, maxMensual, 120)" [title]="mes.prestamos + ' préstamos'"></div>
                    <div class="w-full max-w-[20px] bg-success-color rounded-t transition-all duration-300" [style.height.px]="getBarHeight(mes.devoluciones, maxMensual, 120)" [title]="mes.devoluciones + ' devoluciones'"></div>
                  </div>
                  <span class="text-[9px] text-text-muted whitespace-nowrap">{{ mes.mes.substring(0,3) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-4 mt-3 text-xs text-text-muted justify-center">
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-brand-blue"></span>Préstamos</span>
                <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-success-color"></span>Devoluciones</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ═══════════ FILA 5: Libros en Tendencia + Actividad Crítica ═══════════ -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Top Libros Populares -->
          <div class="lg:col-span-2 bg-surface-color rounded-2xl border border-border-color shadow-sm flex flex-col h-[28rem]">
            <div class="p-5 border-b border-border-color flex justify-between items-center bg-bg-color rounded-t-2xl">
              <h3 class="text-base font-bold font-outfit text-text-main flex items-center gap-2">
                <lucide-icon name="trophy" class="text-yellow-500" [size]="18"></lucide-icon>
                Libros en Tendencia
              </h3>
            </div>
            <div class="flex-1 p-5 overflow-y-auto">
              <div *ngIf="data.librosTendencia && data.librosTendencia.length > 0; else noBooks" class="space-y-3">
                <div *ngFor="let libro of data.librosTendencia; let i = index" class="flex items-center gap-4 p-3 hover:bg-surface-hover rounded-xl border border-transparent hover:border-border-color transition-colors">
                  <div class="text-lg font-bold w-7 text-center" [ngClass]="i === 0 ? 'text-yellow-500' : i === 1 ? 'text-gray-400' : i === 2 ? 'text-amber-700' : 'text-text-muted'">{{ i + 1 }}</div>
                  <div class="w-10 h-14 bg-brand-light rounded overflow-hidden shadow-sm flex-shrink-0 flex items-center justify-center">
                    <img *ngIf="libro.portadaBase64" [src]="libro.portadaBase64" class="w-full h-full object-cover">
                    <lucide-icon *ngIf="!libro.portadaBase64" name="book-marked" class="text-brand-blue/30" [size]="18"></lucide-icon>
                  </div>
                  <div class="flex-1 min-w-0">
                    <h4 class="font-bold text-text-main truncate text-sm" [title]="libro.tituloNormalizado">{{ libro.tituloNormalizado }}</h4>
                    <p class="text-xs text-text-muted mt-0.5">{{ libro.autores }}</p>
                    <p class="text-xs text-text-muted mt-0.5">{{ libro.totalPrestamos }} préstamos históricos</p>
                  </div>
                  <div class="hidden sm:flex px-2.5 py-1 bg-brand-light text-brand-blue rounded-full text-[10px] font-bold">Top</div>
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

          <!-- Actividad Crítica -->
          <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm h-[28rem] flex flex-col">
            <div class="p-5 border-b border-border-color bg-bg-color rounded-t-2xl flex items-center gap-2">
              <lucide-icon name="activity" class="text-brand-cyan" [size]="18"></lucide-icon>
              <h3 class="text-base font-bold font-outfit text-text-main">Actividad Crítica</h3>
            </div>
            <div class="flex-1 overflow-y-auto p-4 space-y-3">
              <div *ngIf="data.actividadCritica && data.actividadCritica.length > 0; else noActivity">
                <div *ngFor="let act of data.actividadCritica" class="p-3 rounded-xl border flex gap-3 text-sm transition-all hover:-translate-y-0.5 mb-3"
                     [ngClass]="act.nivel === 'Critico' ? 'bg-danger-color/5 border-danger-color/20' : 'bg-orange-50 dark:bg-orange-900/20 border-orange-500/20'">
                  <lucide-icon [name]="act.nivel === 'Critico' ? 'alert-circle' : 'bell'" [size]="16" class="flex-shrink-0 mt-0.5"
                    [ngClass]="act.nivel === 'Critico' ? 'text-danger-color' : 'text-orange-500'"></lucide-icon>
                  <div class="min-w-0 flex-1">
                    <p class="font-medium leading-tight text-xs line-clamp-2" [title]="act.mensaje"
                      [ngClass]="act.nivel === 'Critico' ? 'text-danger-color' : 'text-orange-600 dark:text-orange-400'">{{ act.mensaje }}</p>
                    <p class="text-[10px] opacity-70 mt-1">{{ act.fecha | date:'short' }}</p>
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

        <!-- ═══════════ FILA 6: Próximas Devoluciones + Solicitudes + Inventario Crítico ═══════════ -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Próximas Devoluciones -->
          <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm flex flex-col">
            <div class="p-4 border-b border-border-color bg-bg-color rounded-t-2xl flex justify-between items-center">
              <h3 class="text-sm font-bold font-outfit text-text-main flex items-center gap-2">
                <lucide-icon name="calendar-clock" [size]="16" class="text-brand-blue"></lucide-icon>
                Próximas Devoluciones
              </h3>
              <button (click)="navegar('/reportes', {tipo: 'prestamos', estado: 'proximo'})" class="text-[10px] text-brand-blue hover:underline">Ver todas</button>
            </div>
            <div class="p-4 flex-1">
              <div *ngIf="data.proximasDevoluciones && data.proximasDevoluciones.length > 0; else noDev" class="space-y-2">
                <div *ngFor="let d of data.proximasDevoluciones" class="p-2.5 rounded-lg border border-border-color hover:border-brand-blue/30 transition-colors text-xs">
                  <div class="flex justify-between items-start">
                    <div class="min-w-0">
                      <p class="font-semibold text-text-main truncate" [title]="d.tituloLibro">{{ d.tituloLibro }}</p>
                      <p class="text-text-muted mt-0.5">{{ d.usuario }}</p>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ml-2"
                      [ngClass]="d.diasRestantes === 0 ? 'bg-danger-color/10 text-danger-color' : d.diasRestantes <= 2 ? 'bg-amber-500/10 text-amber-600' : 'bg-brand-light text-brand-blue'">
                      {{ d.diasRestantes === 0 ? 'Hoy' : d.diasRestantes + 'd' }}
                    </span>
                  </div>
                </div>
              </div>
              <ng-template #noDev>
                <div class="flex flex-col items-center justify-center h-24 text-center text-text-muted">
                  <p class="text-xs">No hay devoluciones próximas.</p>
                </div>
              </ng-template>
            </div>
          </div>

          <!-- Solicitudes Pendientes -->
          <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm flex flex-col">
            <div class="p-4 border-b border-border-color bg-bg-color rounded-t-2xl flex justify-between items-center">
              <h3 class="text-sm font-bold font-outfit text-text-main flex items-center gap-2">
                <lucide-icon name="inbox" [size]="16" class="text-violet-500"></lucide-icon>
                Solicitudes por Atender
              </h3>
              <button (click)="navegar('/solicitudes')" class="text-[10px] text-brand-blue hover:underline">Ver todas</button>
            </div>
            <div class="p-4 flex-1">
              <div *ngIf="data.solicitudesPendientes && data.solicitudesPendientes.length > 0; else noSol" class="space-y-2">
                <div *ngFor="let s of data.solicitudesPendientes" class="p-2.5 rounded-lg border border-border-color hover:border-violet-500/30 transition-colors text-xs">
                  <div class="flex justify-between items-start">
                    <div class="min-w-0">
                      <p class="font-semibold text-text-main truncate" [title]="s.tituloLibro">{{ s.tituloLibro }}</p>
                      <p class="text-text-muted mt-0.5">{{ s.usuario }} · {{ s.tipo }}</p>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ml-2"
                      [ngClass]="s.diasEsperando > 3 ? 'bg-danger-color/10 text-danger-color' : 'bg-violet-500/10 text-violet-600'">
                      {{ s.diasEsperando }}d
                    </span>
                  </div>
                </div>
              </div>
              <ng-template #noSol>
                <div class="flex flex-col items-center justify-center h-24 text-center text-text-muted">
                  <p class="text-xs">No existen solicitudes pendientes.</p>
                </div>
              </ng-template>
            </div>
          </div>

          <!-- Inventario Crítico -->
          <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm flex flex-col">
            <div class="p-4 border-b border-border-color bg-bg-color rounded-t-2xl flex justify-between items-center">
              <h3 class="text-sm font-bold font-outfit text-text-main flex items-center gap-2">
                <lucide-icon name="alert-triangle" [size]="16" class="text-amber-500"></lucide-icon>
                Inventario Crítico
              </h3>
              <button (click)="navegar('/reportes', {tipo: 'inventario', stockMaximo: '2'})" class="text-[10px] text-brand-blue hover:underline">Ver completo</button>
            </div>
            <div class="p-4 flex-1">
              <div *ngIf="data.inventarioCritico && data.inventarioCritico.length > 0; else noInv" class="space-y-2">
                <div *ngFor="let inv of data.inventarioCritico" class="p-2.5 rounded-lg border border-border-color hover:border-amber-500/30 transition-colors text-xs">
                  <div class="flex justify-between items-start">
                    <div class="min-w-0">
                      <p class="font-semibold text-text-main truncate" [title]="inv.tituloNormalizado">{{ inv.tituloNormalizado }}</p>
                      <p class="text-text-muted mt-0.5">{{ inv.disponibles }}/{{ inv.total }} disponibles · {{ inv.prestados }} prestados</p>
                    </div>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold flex-shrink-0 ml-2"
                      [ngClass]="inv.nivelAlerta === 'Agotado' ? 'bg-danger-color/10 text-danger-color' : 'bg-amber-500/10 text-amber-600'">
                      {{ inv.nivelAlerta }}
                    </span>
                  </div>
                </div>
              </div>
              <ng-template #noInv>
                <div class="flex flex-col items-center justify-center h-24 text-center text-text-muted">
                  <p class="text-xs">No hay libros con inventario crítico.</p>
                </div>
              </ng-template>
            </div>
          </div>
        </div>

        <!-- ═══════════ FILA 7: Movimientos Recientes ═══════════ -->
        <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm">
          <div class="p-5 border-b border-border-color bg-bg-color rounded-t-2xl flex justify-between items-center">
            <h3 class="text-base font-bold font-outfit text-text-main flex items-center gap-2">
              <lucide-icon name="scroll-text" [size]="18" class="text-text-muted"></lucide-icon>
              Movimientos Recientes
            </h3>
            <button (click)="navegar('/reportes', {tipo: 'movimientos'})" class="text-xs text-brand-blue hover:underline">Ver actividad completa</button>
          </div>
          <div class="p-5">
            <div *ngIf="data.movimientosRecientes && data.movimientosRecientes.length > 0; else noMov" class="space-y-2">
              <div *ngFor="let m of data.movimientosRecientes" class="flex items-center gap-3 p-2.5 rounded-lg hover:bg-surface-hover transition-colors text-xs">
                <div class="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  [ngClass]="m.tipo === 'Prestamo' ? 'bg-brand-light text-brand-blue' : m.tipo === 'Devolucion' ? 'bg-green-50 text-success-color' : 'bg-orange-50 text-orange-500'">
                  <lucide-icon [name]="m.tipo === 'Prestamo' ? 'book-marked' : m.tipo === 'Devolucion' ? 'undo-2' : 'package'" [size]="14"></lucide-icon>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-semibold text-text-main truncate" [title]="m.tituloLibro">{{ m.tipo }}: {{ m.tituloLibro }}</p>
                  <p class="text-text-muted">{{ m.usuarioResponsable }} · {{ m.fecha | date:'short' }}</p>
                </div>
              </div>
            </div>
            <ng-template #noMov>
              <div class="flex flex-col items-center justify-center h-16 text-center text-text-muted">
                <p class="text-xs">No hay movimientos recientes registrados.</p>
              </div>
            </ng-template>
          </div>
        </div>

      </ng-container>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private router = inject(Router);

  data: DashboardGeneral | null = null;
  error: string | null = null;
  maxMensual = 1;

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
    this.cargarDatos();
  }

  cargarDatos() {
    this.error = null;
    this.data = null;
    this.dashboardService.getDashboardGeneral().subscribe({
      next: (d) => {
        this.data = d;
        // Calcular max para las barras mensuales
        if (d.actividadMensual && d.actividadMensual.length > 0) {
          this.maxMensual = Math.max(1, ...d.actividadMensual.map(m => Math.max(m.prestamos, m.devoluciones)));
        }
      },
      error: (err) => {
        console.error('Error cargando dashboard:', err);
        this.error = err.error?.message || err.message || 'Error desconocido al cargar los datos.';
      }
    });
  }

  navegar(ruta: string, queryParams?: Record<string, string>) {
    this.router.navigate([ruta], { queryParams });
  }

  // Helpers para el gráfico de dona SVG
  getDonutSegment(value: number): string {
    if (!this.data || this.data.estadoInventario.total === 0) return '0 100';
    const pct = (value / this.data.estadoInventario.total) * 100;
    return `${pct} ${100 - pct}`;
  }

  getDonutOffset(cumulativeValue: number): string {
    if (!this.data || this.data.estadoInventario.total === 0) return '0';
    const pct = (cumulativeValue / this.data.estadoInventario.total) * 100;
    return pct.toString();
  }

  getBarHeight(value: number, max: number, maxHeight: number): number {
    if (max === 0) return 2;
    return Math.max(2, (value / max) * maxHeight);
  }
}
