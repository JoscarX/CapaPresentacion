import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { LucideAngularModule, ScanLine, ArrowRightLeft, AlertTriangle, CheckCircle, Search, User, BookOpen, Clock, Calendar, ShieldAlert } from 'lucide-angular';
import { PrestamoService } from '../../core/services/prestamo.service';
import { VisitanteService } from '../../core/services/visitante.service';
import { LibroService } from '../../core/services/libro.service';

import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LucideAngularModule, NgSelectModule],
  template: `
    <div class="h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6">
      
      <!-- Left Column: List of Loans -->
      <div class="w-full md:w-2/3 flex flex-col bg-surface-color rounded-2xl border border-border-color shadow-sm overflow-hidden">
        
        <!-- Header -->
        <div class="pt-6 px-6 bg-surface-color z-10">
          <div class="flex justify-between items-center mb-4">
            <div>
              <h2 class="text-2xl font-outfit font-bold text-text-main">Control de Préstamos</h2>
              <p class="text-sm text-text-muted mt-1">Supervisa y gestiona los préstamos de la biblioteca.</p>
            </div>
            <div class="flex flex-col sm:flex-row items-end sm:items-center gap-3">
              <!-- Date Range Filter -->
              <div class="flex items-center gap-2">
                <span class="text-xs font-semibold text-text-muted hidden md:inline">Devolución:</span>
                <input type="date" [(ngModel)]="fechaDesde" (ngModelChange)="aplicarFiltro()" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-sm focus:outline-none focus:border-brand-blue transition-colors">
                <span class="text-xs text-text-muted">-</span>
                <input type="date" [(ngModel)]="fechaHasta" (ngModelChange)="aplicarFiltro()" class="px-3 py-2 bg-bg-color border border-border-color rounded-xl text-sm focus:outline-none focus:border-brand-blue transition-colors">
              </div>
              
              <!-- Search Filter -->
              <div class="relative">
                <lucide-icon name="search" [size]="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"></lucide-icon>
                <input type="text" [(ngModel)]="searchTerm" (ngModelChange)="aplicarFiltro()" placeholder="Buscar por libro o visitante..." class="pl-9 pr-4 py-2 bg-bg-color border border-border-color rounded-xl text-sm focus:outline-none focus:border-brand-blue transition-colors">
              </div>
            </div>
          </div>
          
          <!-- Tabs -->
          <div class="flex gap-2 border-b border-border-color">
            <button (click)="setTab('activos')" 
                    [ngClass]="activeTab === 'activos' ? 'border-brand-blue text-brand-blue' : 'border-transparent text-text-muted hover:text-text-main'" 
                    class="px-4 py-3 border-b-2 font-medium text-sm transition-colors flex items-center gap-2">
              <lucide-icon name="clock" [size]="16"></lucide-icon> Activos
            </button>
            <button (click)="setTab('vencidos')" 
                    [ngClass]="activeTab === 'vencidos' ? 'border-danger-color text-danger-color' : 'border-transparent text-text-muted hover:text-text-main'" 
                    class="px-4 py-3 border-b-2 font-medium text-sm transition-colors flex items-center gap-2">
              <lucide-icon name="alert-triangle" [size]="16"></lucide-icon> Vencidos
            </button>
            <button (click)="setTab('devueltos')" 
                    [ngClass]="activeTab === 'devueltos' ? 'border-brand-blue text-brand-blue' : 'border-transparent text-text-muted hover:text-text-main'" 
                    class="px-4 py-3 border-b-2 font-medium text-sm transition-colors flex items-center gap-2">
              <lucide-icon name="check-circle" [size]="16"></lucide-icon> Devueltos
            </button>
            <button (click)="setTab('todos')" 
                    [ngClass]="activeTab === 'todos' ? 'border-brand-blue text-brand-blue' : 'border-transparent text-text-muted hover:text-text-main'" 
                    class="px-4 py-3 border-b-2 font-medium text-sm transition-colors flex items-center gap-2">
              <lucide-icon name="book-open" [size]="16"></lucide-icon> Todos
            </button>
          </div>
        </div>

        <!-- List Content -->
        <div class="flex-1 overflow-y-auto p-6 space-y-4">
          <ng-container *ngIf="!isLoading; else loading">
            
            <div *ngFor="let prestamo of prestamosFiltrados" class="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border transition-all group" 
                 [ngClass]="prestamo.estado === 'Vencido' ? 'border-danger-color/30 bg-danger-color/5' : (prestamo.estado === 'Devuelto' ? 'border-border-color bg-bg-color opacity-80' : 'border-border-color hover:border-brand-blue/30 bg-surface-color')">
              
              <div class="w-16 h-24 bg-brand-light rounded-lg overflow-hidden flex-shrink-0 relative flex items-center justify-center border border-border-color">
                 <img *ngIf="prestamo.portadaBase64" [src]="prestamo.portadaBase64" class="w-full h-full object-cover" />
                 <lucide-icon *ngIf="!prestamo.portadaBase64" name="book-open" class="text-brand-blue/30" [size]="24"></lucide-icon>
              </div>
              
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between">
                  <div>
                    <h4 class="font-bold text-text-main text-lg">{{ prestamo.tituloLibro || 'Libro Desconocido' }}</h4>
                    <p class="text-sm text-text-muted flex items-center gap-1.5 mt-0.5">
                      <lucide-icon name="user" [size]="14"></lucide-icon> {{ prestamo.nombreVisitante || ('Visitante #' + prestamo.visitanteId) }}
                    </p>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider"
                        [ngClass]="{
                          'bg-danger-color/10 text-danger-color border border-danger-color/20': prestamo.estado === 'Vencido',
                          'bg-success-color/10 text-success-color border border-success-color/20': prestamo.estado === 'Devuelto',
                          'bg-brand-light text-brand-blue border border-brand-blue/20': prestamo.estado === 'Activo'
                        }">
                    {{ prestamo.estado }}
                  </span>
                </div>
                
                <div class="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <p class="text-xs font-medium text-text-muted uppercase tracking-wider">Préstamo</p>
                    <p class="text-sm font-semibold text-text-main flex items-center gap-1 mt-0.5"><lucide-icon name="calendar" [size]="14" class="text-text-muted"></lucide-icon> {{ prestamo.fechaInicio | date:'mediumDate' }}</p>
                  </div>
                  <div>
                    <p class="text-xs font-medium text-text-muted uppercase tracking-wider">Devolución Esperada</p>
                    <p class="text-sm font-semibold flex items-center gap-1 mt-0.5" [ngClass]="prestamo.estado === 'Vencido' ? 'text-danger-color' : 'text-text-main'">
                      <lucide-icon name="calendar" [size]="14" [class]="prestamo.estado === 'Vencido' ? 'text-danger-color' : 'text-text-muted'"></lucide-icon> 
                      {{ prestamo.fechaEntrega | date:'mediumDate' }}
                    </p>
                  </div>
                </div>
              </div>
              
              <!-- Quick Actions -->
              <div class="sm:border-l border-t sm:border-t-0 border-border-color sm:pl-4 pt-4 sm:pt-0 flex sm:flex-col items-center justify-center gap-2">
                <button *ngIf="prestamo.estado !== 'Devuelto'" (click)="devolverLibro(prestamo.id)" 
                        class="w-full sm:w-10 h-10 rounded-xl flex items-center justify-center transition-colors" 
                        [ngClass]="prestamo.estado === 'Vencido' ? 'bg-danger-color/10 text-danger-color hover:bg-danger-color hover:text-white' : 'bg-brand-light text-brand-blue hover:bg-brand-blue hover:text-white'" 
                        title="Registrar Devolución">
                  <lucide-icon name="check-circle" [size]="18"></lucide-icon>
                  <span class="ml-2 sm:hidden text-sm font-medium">Devolver</span>
                </button>
                <button class="w-full sm:w-10 h-10 rounded-xl bg-surface-hover text-text-muted hover:text-brand-blue hover:bg-brand-light flex items-center justify-center transition-colors" title="Ver Detalles">
                  <lucide-icon name="search" [size]="18"></lucide-icon>
                  <span class="ml-2 sm:hidden text-sm font-medium">Detalles</span>
                </button>
              </div>
            </div>

            <!-- Empty State -->
            <div *ngIf="prestamosFiltrados.length === 0" class="py-16 flex flex-col items-center justify-center text-center">
              <div class="w-20 h-20 bg-bg-color rounded-full flex items-center justify-center text-border-color mb-4 border-2 border-dashed border-border-color">
                <lucide-icon name="book-open" [size]="32"></lucide-icon>
              </div>
              <h3 class="text-lg font-bold text-text-main mb-1">No hay préstamos</h3>
              <p class="text-text-muted max-w-sm">No se encontraron préstamos en esta categoría actualmente.</p>
            </div>

          </ng-container>

          <ng-template #loading>
            <div class="flex flex-col justify-center items-center h-40">
              <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-blue"></div>
              <p class="text-sm text-text-muted mt-4">Cargando datos...</p>
            </div>
          </ng-template>
        </div>
      </div>

      <!-- Right Column: Quick Action -->
      <div class="w-full md:w-1/3 flex flex-col gap-6">
        
        <div class="bg-surface-color p-6 rounded-2xl border border-border-color shadow-sm">
          <div class="flex items-center gap-3 mb-6">
            <div class="w-12 h-12 rounded-xl bg-brand-light flex items-center justify-center text-brand-blue">
              <lucide-icon name="scan-line" [size]="24"></lucide-icon>
            </div>
            <div>
              <h3 class="text-xl font-outfit font-bold text-text-main leading-tight">Nuevo Préstamo</h3>
              <p class="text-xs text-text-muted mt-0.5">Autoriza un nuevo retiro</p>
            </div>
          </div>

          <form [formGroup]="prestamoForm" (ngSubmit)="registrarPrestamo()" class="space-y-5">
            
            <div *ngIf="errorMessage" class="p-4 bg-danger-color/10 text-danger-color border border-danger-color/20 rounded-xl text-sm flex gap-3 items-start">
              <lucide-icon name="shield-alert" [size]="18" class="mt-0.5 shrink-0"></lucide-icon>
              <span class="font-medium leading-relaxed">{{ errorMessage }}</span>
            </div>

            <!-- Visitante -->
            <div class="space-y-1.5">
              <label class="text-xs font-semibold text-text-main uppercase tracking-wider ml-1">Visitante Seleccionado</label>
              <ng-select [items]="visitantes" bindLabel="nombreCompleto" bindValue="id" formControlName="visitanteId" (change)="onVisitanteChange($event)" placeholder="Buscar Visitante por Nombre o Cédula..." class="custom-ng-select">
                <ng-template ng-option-tmp let-item="item">
                  <div class="flex flex-col">
                    <span class="font-medium">{{ item.nombreCompleto }}</span>
                    <span class="text-xs text-text-muted">{{ item.cedula }}</span>
                  </div>
                </ng-template>
              </ng-select>
              
              <div *ngIf="visitanteSeleccionado" class="mt-2 p-3 bg-bg-color rounded-xl border flex flex-col gap-3 animate-fade-in"
                   [ngClass]="visitanteSeleccionado.estado === 'Suspendido' ? 'border-danger-color/50 bg-danger-color/5' : 'border-border-color'">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-inner"
                       [ngClass]="visitanteSeleccionado.estado === 'Suspendido' ? 'bg-danger-color/20 text-danger-color' : 'bg-brand-light text-brand-blue'">
                    {{ visitanteSeleccionado.nombreCompleto.charAt(0) }}
                  </div>
                  <div>
                    <p class="text-sm font-bold text-text-main">{{ visitanteSeleccionado.nombreCompleto }}</p>
                    <p class="text-xs text-text-muted">{{ visitanteSeleccionado.correo }}</p>
                  </div>
                </div>
                <div class="flex justify-between items-center text-sm pt-2 border-t" [ngClass]="visitanteSeleccionado.estado === 'Suspendido' ? 'border-danger-color/20' : 'border-border-color'">
                  <div class="flex items-center gap-2">
                    <span class="flex h-2.5 w-2.5 rounded-full" [ngClass]="visitanteSeleccionado.estado === 'Suspendido' ? 'bg-danger-color' : 'bg-success-color'"></span>
                    <span [ngClass]="visitanteSeleccionado.estado === 'Suspendido' ? 'text-danger-color font-bold' : 'text-success-color font-bold'">
                      {{ visitanteSeleccionado.estado || 'Habilitado' }}
                    </span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-xs font-medium" [ngClass]="visitanteSeleccionado.estado === 'Suspendido' ? 'text-danger-color' : 'text-text-muted'">
                      Sanciones activas: {{ visitanteSeleccionado.sancionesActivas || 0 }}
                    </span>
                    <span class="text-xs font-medium text-text-muted border-l border-border-color pl-3 hidden sm:inline">
                      Libros prestados: {{ visitanteSeleccionado.librosPrestados || 0 }}
                    </span>
                    <span class="text-xs font-medium text-text-muted border-l border-border-color pl-3 hidden sm:inline">
                      Préstamos activos: {{ visitanteSeleccionado.prestamosActivos || 0 }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Libro -->
            <div class="space-y-1.5">
              <label class="text-xs font-semibold text-text-main uppercase tracking-wider ml-1">Libro a Retirar</label>
              <ng-select [items]="libros" bindLabel="nombre" bindValue="id" formControlName="libroId" (change)="onLibroChange($event)" placeholder="Buscar Libro Disponible..." class="custom-ng-select">
                <ng-template ng-option-tmp let-item="item">
                  <div class="flex flex-col">
                    <span class="font-medium">{{ item.nombre }}</span>
                    <span class="text-xs text-brand-blue">{{ item.cantidadDisponible }} disponibles</span>
                  </div>
                </ng-template>
              </ng-select>
              
              <div *ngIf="libroSeleccionado" class="mt-2 p-3 bg-bg-color rounded-xl border border-border-color flex items-center gap-3 animate-fade-in">
                <div class="w-8 h-12 bg-surface-hover rounded overflow-hidden shadow-sm flex-shrink-0">
                  <img *ngIf="libroSeleccionado.portadaBase64" [src]="libroSeleccionado.portadaBase64" class="w-full h-full object-cover" />
                  <div *ngIf="!libroSeleccionado.portadaBase64" class="w-full h-full flex items-center justify-center text-text-muted">
                    <lucide-icon name="book-open" [size]="16"></lucide-icon>
                  </div>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-bold text-text-main truncate">{{ libroSeleccionado.nombre }}</p>
                  <p class="text-xs text-text-muted truncate">ISBN: {{ libroSeleccionado.isbn }}</p>
                </div>
              </div>
            </div>

            <!-- Días -->
            <div class="space-y-1.5">
              <label class="text-xs font-semibold text-text-main uppercase tracking-wider ml-1">Días de Préstamo (Máx. 30)</label>
              <input type="number" min="1" max="30" formControlName="dias" class="w-full bg-bg-color border border-border-color rounded-xl py-3 px-4 text-sm font-medium text-text-main focus:outline-none focus:border-brand-blue transition-all" placeholder="Ej: 7" />
            </div>

            <!-- Consola de Pago -->
            <div *ngIf="consoleMessages.length > 0" class="mt-4 p-4 bg-slate-800 rounded-xl border border-slate-700 animate-fade-in">
              <h4 class="text-xs font-semibold text-slate-300 mb-2">Simulación de Pago:</h4>
              <div class="space-y-1">
                <p *ngFor="let msg of consoleMessages" class="text-xs text-green-400 font-mono">> {{ msg }}</p>
              </div>
            </div>

            <button type="submit" [disabled]="prestamoForm.invalid || isSaving || visitanteSeleccionado?.estado === 'Suspendido'" 
                    class="w-full mt-4 flex items-center justify-center gap-2 rounded-xl py-3.5 font-bold transition-all shadow-md hover:shadow-brand-blue/40 disabled:opacity-50 disabled:cursor-not-allowed"
                    [ngClass]="visitanteSeleccionado?.estado === 'Suspendido' ? 'bg-danger-color text-white cursor-not-allowed opacity-50' : 'bg-brand-blue hover:bg-brand-dark text-white'">
              <span *ngIf="isSaving" class="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></span>
              <lucide-icon *ngIf="!isSaving" name="arrow-right-left" [size]="20"></lucide-icon>
              {{ isSaving ? 'Autorizando...' : (visitanteSeleccionado?.estado === 'Suspendido' ? 'Visitante Suspendido' : 'Autorizar Préstamo') }}
            </button>
          </form>
        </div>

      </div>

    </div>
  `
})
export class PrestamosComponent implements OnInit {
  private prestamoService = inject(PrestamoService);
  private visitanteService = inject(VisitanteService);
  private libroService = inject(LibroService);
  private fb = inject(FormBuilder);

  prestamos: any[] = [];
  prestamosFiltrados: any[] = [];
  visitantes: any[] = [];
  libros: any[] = [];
  
  searchTerm: string = '';
  fechaDesde: string = '';
  fechaHasta: string = '';

  activeTab: 'todos' | 'activos' | 'vencidos' | 'devueltos' = 'activos';
  
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  consoleMessages: string[] = [];
  
  prestamoForm: FormGroup;
  visitanteSeleccionado: any = null;
  libroSeleccionado: any = null;

  readonly ScanLine = ScanLine;
  readonly ArrowRightLeft = ArrowRightLeft;
  readonly AlertTriangle = AlertTriangle;
  readonly CheckCircle = CheckCircle;
  readonly Search = Search;
  readonly User = User;
  readonly BookOpen = BookOpen;
  readonly Clock = Clock;
  readonly Calendar = Calendar;
  readonly ShieldAlert = ShieldAlert;

  constructor() {
    this.prestamoForm = this.fb.group({
      visitanteId: [null, Validators.required],
      libroId: [null, Validators.required],
      dias: [7, [Validators.required, Validators.min(1), Validators.max(30)]]
    });
  }

  ngOnInit() {
    this.cargarDatosPorTab();
    this.cargarSelects();
  }

  setTab(tab: 'todos' | 'activos' | 'vencidos' | 'devueltos') {
    this.activeTab = tab;
    this.cargarDatosPorTab();
  }

  cargarDatosPorTab() {
    this.isLoading = true;
    if (this.activeTab === 'todos' || this.activeTab === 'devueltos') {
      this.prestamoService.obtenerTodos().subscribe({
        next: (data) => {
          let sorted = data.sort((a: any, b: any) => new Date(b.fechaInicio || b.fechaCreacion).getTime() - new Date(a.fechaInicio || a.fechaCreacion).getTime());
          if (this.activeTab === 'devueltos') {
            this.prestamos = sorted.filter((p: any) => p.estado === 'Devuelto');
          } else {
            this.prestamos = sorted;
          }
          this.aplicarFiltro();
          this.isLoading = false;
        },
        error: () => this.isLoading = false
      });
    } else if (this.activeTab === 'activos') {
      this.prestamoService.obtenerActivos().subscribe({
        next: (data) => {
          this.prestamos = data.sort((a: any, b: any) => new Date(b.fechaInicio || b.fechaCreacion).getTime() - new Date(a.fechaInicio || a.fechaCreacion).getTime());
          this.aplicarFiltro();
          this.isLoading = false;
        },
        error: () => this.isLoading = false
      });
    } else if (this.activeTab === 'vencidos') {
      this.prestamoService.obtenerVencidos().subscribe({
        next: (data) => {
          this.prestamos = data.sort((a: any, b: any) => new Date(b.fechaInicio || b.fechaCreacion).getTime() - new Date(a.fechaInicio || a.fechaCreacion).getTime());
          this.aplicarFiltro();
          this.isLoading = false;
        },
        error: () => this.isLoading = false
      });
    }
  }

  aplicarFiltro() {
    let filtered = [...this.prestamos];

    // 1. Text Search Filter
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const term = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(p => 
        (p.tituloLibro && p.tituloLibro.toLowerCase().includes(term)) ||
        (p.nombreVisitante && p.nombreVisitante.toLowerCase().includes(term))
      );
    }

    // 2. Date Range Filter
    if (this.fechaDesde) {
      const fd = new Date(this.fechaDesde + 'T00:00:00').setHours(0,0,0,0);
      filtered = filtered.filter(p => {
        if (!p.fechaEntrega) return false;
        const pd = new Date(p.fechaEntrega).setHours(0,0,0,0);
        return pd >= fd;
      });
    }

    if (this.fechaHasta) {
      const fh = new Date(this.fechaHasta + 'T00:00:00').setHours(0,0,0,0);
      filtered = filtered.filter(p => {
        if (!p.fechaEntrega) return false;
        const pd = new Date(p.fechaEntrega).setHours(0,0,0,0);
        return pd <= fh;
      });
    }

    this.prestamosFiltrados = filtered;
  }

  cargarSelects() {
    this.visitanteService.obtenerTodos(1, 100).subscribe(data => {
      this.visitantes = data.items || [];
    });
    this.libroService.obtenerTodos(1, 100).subscribe(data => {
      this.libros = (data.items || []).filter((l: any) => l.cantidadDisponible > 0);
    });
  }

  onVisitanteChange(visitante: any) {
    this.visitanteSeleccionado = visitante || null;
    this.errorMessage = '';
  }

  onLibroChange(libro: any) {
    this.libroSeleccionado = libro || null;
    this.errorMessage = '';
  }

  registrarPrestamo() {
    if (this.prestamoForm.invalid) return;

    this.isSaving = true;
    this.errorMessage = '';
    this.consoleMessages = [];

    const value = this.prestamoForm.value;
    let dias = parseInt(value.dias, 10);
    if (dias > 30) dias = 30;
    if (dias < 1 || isNaN(dias)) dias = 1;

    const fechaEntrega = new Date();
    fechaEntrega.setDate(fechaEntrega.getDate() + dias);

    const req = {
      visitanteId: parseInt(value.visitanteId, 10),
      libroId: parseInt(value.libroId, 10),
      fechaEntrega: fechaEntrega.toISOString()
    };

    let montoDiario = 50;
    if (dias > 7) montoDiario = 40;
    if (dias > 15) montoDiario = 30;
    const monto = dias * montoDiario;

    this.consoleMessages.push(`Iniciando cobro por RD$ ${monto}...`);
    
    setTimeout(() => {
      this.consoleMessages.push(`Pago de RD$ ${monto} recibido exitosamente.`);
      this.consoleMessages.push(`Generando préstamo en el sistema...`);

      this.prestamoService.registrar(req).subscribe({
        next: () => {
          this.isSaving = false;
          this.consoleMessages.push(`¡Préstamo autorizado y creado!`);
          this.prestamoForm.reset({ visitanteId: null, libroId: null, dias: 7 });
          this.visitanteSeleccionado = null;
          this.libroSeleccionado = null;
          this.cargarDatosPorTab();
          this.cargarSelects(); // Actualizar cantidad disponible
          
          setTimeout(() => this.consoleMessages = [], 6000);
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Error al procesar préstamo.';
        }
      });
    }, 1200);
  }

  devolverLibro(id: number) {
    if (confirm('¿Está seguro de marcar este préstamo como devuelto?')) {
      this.prestamoService.marcarComoDevuelto(id).subscribe({
        next: () => {
          this.cargarDatosPorTab();
          this.cargarSelects(); // Actualizar cantidad disponible
        },
        error: (err) => {
          alert(err.error?.message || 'Error al devolver el libro.');
        }
      });
    }
  }
}
