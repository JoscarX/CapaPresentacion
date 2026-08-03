import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, ShieldAlert, CheckCircle, Search, AlertOctagon, User, Clock, HeartHandshake, Plus } from 'lucide-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { PenalizacionService } from '../../core/services/penalizacion.service';
import { VisitanteService } from '../../core/services/visitante.service';

@Component({
  selector: 'app-sanciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule, NgSelectModule],
  template: `
    <div class="h-[calc(100vh-8rem)] flex flex-col gap-6">
      
      <!-- Header & Tabs -->
      <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm overflow-hidden flex-shrink-0">
        <div class="pt-6 px-6 bg-surface-color">
          <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <div>
              <h2 class="text-2xl font-outfit font-bold text-text-main flex items-center gap-2">
                <lucide-icon name="shield-alert" class="text-danger-color" [size]="28"></lucide-icon>
                Sala de Sanciones
              </h2>
              <p class="text-sm text-text-muted mt-1">Administra los castigos y bloqueos automáticos del sistema.</p>
            </div>
            <div class="flex items-center gap-3 w-full sm:w-auto">
              <div class="relative flex items-center flex-1 sm:w-64">
                <lucide-icon name="search" [size]="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"></lucide-icon>
                <input type="text" placeholder="Buscar visitante..." (input)="onSearch($event)" class="w-full pl-9 pr-4 py-2 bg-surface-color border border-border-color rounded-xl text-sm focus:outline-none focus:border-brand-blue transition-colors shadow-sm">
              </div>
              <button (click)="abrirModalCrear()" class="flex-shrink-0 px-4 py-2 bg-danger-color hover:bg-danger-color/90 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm transition-colors">
                <lucide-icon name="plus" [size]="16"></lucide-icon> <span class="hidden sm:inline">Nueva Sanción</span>
              </button>
            </div>
          </div>
          
          <div class="flex gap-2 border-b border-border-color mt-4">
            <button (click)="setTab('Activa')" 
                    [ngClass]="activeTab === 'Activa' ? 'border-danger-color text-danger-color' : 'border-transparent text-text-muted hover:text-text-main'" 
                    class="px-4 py-3 border-b-2 font-medium text-sm transition-colors flex items-center gap-2">
              <lucide-icon name="alert-octagon" [size]="16"></lucide-icon> Activas
            </button>
            <button (click)="setTab('Resuelta')" 
                    [ngClass]="activeTab === 'Resuelta' ? 'border-success-color text-success-color' : 'border-transparent text-text-muted hover:text-text-main'" 
                    class="px-4 py-3 border-b-2 font-medium text-sm transition-colors flex items-center gap-2">
              <lucide-icon name="check-circle" [size]="16"></lucide-icon> Resueltas
            </button>
            <button (click)="setTab('Cancelada')" 
                    [ngClass]="activeTab === 'Cancelada' ? 'border-brand-blue text-brand-blue' : 'border-transparent text-text-muted hover:text-text-main'" 
                    class="px-4 py-3 border-b-2 font-medium text-sm transition-colors flex items-center gap-2">
              <lucide-icon name="heart-handshake" [size]="16"></lucide-icon> Canceladas
            </button>
          </div>
        </div>
      </div>

      <!-- Content Grid -->
      <div class="flex-1 overflow-y-auto">
        <ng-container *ngIf="!isLoading; else loading">
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div *ngFor="let sancion of filtradas" class="bg-surface-color rounded-2xl border transition-all overflow-hidden relative"
                 [ngClass]="sancion.estado === 'Activa' ? 'border-danger-color/40 shadow-[0_4px_20px_-4px_rgba(239,68,68,0.1)]' : 'border-border-color shadow-sm opacity-80'">
              
              <!-- Red Header if Active -->
              <div *ngIf="sancion.estado === 'Activa'" class="h-2 w-full bg-gradient-to-r from-danger-color to-orange-500"></div>
              <div *ngIf="sancion.estado !== 'Activa'" class="h-2 w-full bg-border-color"></div>

              <div class="p-6">
                <div class="flex justify-between items-start mb-4">
                  <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-full bg-bg-color flex items-center justify-center border border-border-color font-bold text-lg"
                         [ngClass]="sancion.estado === 'Activa' ? 'text-danger-color border-danger-color/20' : 'text-text-muted'">
                      {{ (sancion.nombreVisitante?.charAt(0) || '?').toUpperCase() }}
                    </div>
                    <div>
                      <h3 class="font-bold text-text-main leading-tight">{{ sancion.nombreVisitante || 'Visitante Desconocido' }}</h3>
                    </div>
                  </div>
                  <span class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border"
                        [ngClass]="{
                          'bg-danger-color/10 text-danger-color border-danger-color/20': sancion.estado === 'Activa',
                          'bg-brand-blue/10 text-brand-blue border-brand-blue/20': sancion.estado === 'Cancelada',
                          'bg-success-color/10 text-success-color border-success-color/20': sancion.estado === 'Resuelta'
                        }">
                    {{ sancion.estado }}
                  </span>
                </div>

                <div class="p-4 bg-bg-color rounded-xl border border-border-color mb-5">
                  <p class="text-sm font-medium text-text-main mb-1">Motivo ({{ sancion.tipo }})</p>
                  <p class="text-sm text-text-muted italic">"{{ sancion.motivo }}"</p>
                </div>

                <div class="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p class="text-xs font-semibold text-text-muted uppercase mb-1 flex items-center gap-1"><lucide-icon name="clock" [size]="12"></lucide-icon> Inicio</p>
                    <p class="text-sm font-bold text-text-main">{{ sancion.fechaInicio | date:'shortDate' }}</p>
                  </div>
                  <div>
                    <p class="text-xs font-semibold text-text-muted uppercase mb-1 flex items-center gap-1"><lucide-icon name="clock" [size]="12"></lucide-icon> Vencimiento</p>
                    <p class="text-sm font-bold" [ngClass]="sancion.estado === 'Activa' ? 'text-danger-color' : 'text-text-main'">{{ sancion.fechaFin ? (sancion.fechaFin | date:'shortDate') : 'Indefinido' }}</p>
                  </div>
                </div>

                <div class="flex gap-2" *ngIf="sancion.estado === 'Activa'">
                  <button (click)="abrirModalCancelar(sancion)" class="flex-1 py-2.5 bg-brand-light text-brand-blue font-bold text-sm rounded-xl hover:bg-brand-blue hover:text-white transition-colors flex items-center justify-center gap-2">
                    <lucide-icon name="heart-handshake" [size]="16"></lucide-icon> Cancelar
                  </button>
                  <button (click)="abrirModalResolver(sancion)" class="flex-1 py-2.5 bg-surface-hover text-text-main font-bold text-sm rounded-xl border border-border-color hover:border-success-color hover:text-success-color transition-colors flex items-center justify-center gap-2">
                    <lucide-icon name="check-circle" [size]="16"></lucide-icon> Resolver
                  </button>
                </div>
              </div>
            </div>
            
          </div>

          <div *ngIf="filtradas.length === 0" class="py-20 flex flex-col items-center justify-center text-center">
            <div class="w-24 h-24 bg-surface-color rounded-full flex items-center justify-center text-text-muted mb-4 shadow-sm border border-border-color">
              <lucide-icon name="check-circle" [size]="40" [class]="activeTab === 'Activa' ? 'text-success-color' : 'text-text-muted'"></lucide-icon>
            </div>
            <h3 class="text-xl font-bold text-text-main mb-2">
              {{ activeTab === 'Activa' ? '¡Todo limpio!' : 'Sin registros' }}
            </h3>
            <p class="text-text-muted max-w-md">
              {{ activeTab === 'Activa' ? 'Actualmente no hay ningún visitante bloqueado o con sanciones activas en el sistema.' : 'No se encontraron sanciones en esta categoría.' }}
            </p>
          </div>

        </ng-container>
      </div>

    </div>

    <!-- Modal Acción (Resolver/Cancelar) -->
    <div *ngIf="sancionSeleccionada" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
      <div class="bg-surface-color w-full max-w-md rounded-2xl shadow-2xl border border-border-color overflow-hidden transform transition-all scale-100">
        
        <div class="p-6 border-b border-border-color flex justify-between items-center">
          <h3 class="text-lg font-bold text-text-main flex items-center gap-2">
            <lucide-icon [name]="accionTipo === 'Resolver' ? 'check-circle' : 'heart-handshake'" [class]="accionTipo === 'Resolver' ? 'text-success-color' : 'text-brand-blue'" [size]="20"></lucide-icon>
            {{ accionTipo }} Sanción
          </h3>
          <button (click)="cerrarModalAccion()" class="text-text-muted hover:text-text-main">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div class="p-6">
          <div class="p-4 rounded-xl border mb-6 flex gap-3 items-start" [ngClass]="accionTipo === 'Resolver' ? 'bg-success-color/10 border-success-color/20' : 'bg-brand-light border-brand-blue/20'">
             <lucide-icon name="alert-octagon" [class]="accionTipo === 'Resolver' ? 'text-success-color' : 'text-brand-blue'" class="mt-0.5" [size]="18"></lucide-icon>
             <p class="text-sm text-brand-dark leading-relaxed">
               Estás a punto de {{ accionTipo.toLowerCase() }} la sanción de <strong>{{ sancionSeleccionada.visitante?.nombreCompleto }}</strong>. Esto requiere justificación.
             </p>
          </div>

          <form [formGroup]="accionForm" (ngSubmit)="confirmarAccion()">
            <label class="block text-sm font-bold text-text-main mb-2">Justificación</label>
            <textarea formControlName="justificacion" rows="4" 
                      class="w-full bg-bg-color border border-border-color rounded-xl p-3 text-sm focus:outline-none focus:border-brand-blue transition-colors"
                      placeholder="Ej. Devolvió el libro con retraso, pagó multa..."></textarea>
            
            <div class="flex justify-end gap-3 mt-6">
              <button type="button" (click)="cerrarModalAccion()" class="px-5 py-2.5 rounded-xl font-bold text-text-muted hover:text-text-main transition-colors">Cerrar</button>
              <button type="submit" [disabled]="accionForm.invalid || isSaving" class="px-5 py-2.5 rounded-xl font-bold text-white transition-all disabled:opacity-50 flex items-center gap-2" [ngClass]="accionTipo === 'Resolver' ? 'bg-success-color hover:bg-success-color/80' : 'bg-brand-blue hover:bg-brand-dark'">
                <span *ngIf="isSaving" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                Confirmar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Crear Sanción Manual -->
    <div *ngIf="isModalCrearOpen" class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
      <div class="bg-surface-color w-full max-w-lg rounded-2xl shadow-2xl border border-border-color overflow-hidden transform transition-all scale-100">
        
        <div class="p-6 border-b border-border-color flex justify-between items-center bg-danger-color/5">
          <h3 class="text-lg font-bold text-danger-color flex items-center gap-2">
            <lucide-icon name="shield-alert" [size]="20"></lucide-icon>
            Crear Sanción Manual
          </h3>
          <button (click)="cerrarModalCrear()" class="text-text-muted hover:text-text-main">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div class="p-6">
          <form [formGroup]="crearForm" (ngSubmit)="confirmarCrear()">
            <div class="space-y-4">
              <!-- Visitante -->
              <div>
                <label class="block text-sm font-bold text-text-main mb-2">Visitante</label>
                <ng-select [items]="visitantes" bindLabel="nombreCompleto" bindValue="id" formControlName="visitanteId" placeholder="Buscar visitante..." class="custom-ng-select">
                  <ng-template ng-option-tmp let-item="item">
                    <div class="flex flex-col">
                      <span class="font-medium">{{ item.nombreCompleto }}</span>
                      <span class="text-xs text-text-muted">{{ item.cedula }}</span>
                    </div>
                  </ng-template>
                </ng-select>
              </div>

              <!-- Tipo -->
              <div>
                <label class="block text-sm font-bold text-text-main mb-2">Tipo de Sanción</label>
                <select formControlName="tipo" class="w-full bg-bg-color border border-border-color rounded-xl p-3 text-sm focus:outline-none focus:border-brand-blue">
                  <option [ngValue]="3">Conducta (3)</option>
                  <option [ngValue]="2">Libro Dañado (2)</option>
                  <option [ngValue]="1">Libro Perdido (1)</option>
                  <option [ngValue]="4">Otro (4)</option>
                </select>
              </div>

              <!-- Motivo -->
              <div>
                <label class="block text-sm font-bold text-text-main mb-2">Motivo / Descripción</label>
                <textarea formControlName="motivo" rows="3" 
                          class="w-full bg-bg-color border border-border-color rounded-xl p-3 text-sm focus:outline-none focus:border-brand-blue"
                          placeholder="Describe la razón de la sanción..."></textarea>
              </div>
            </div>
            
            <div class="flex justify-end gap-3 mt-6">
              <button type="button" (click)="cerrarModalCrear()" class="px-5 py-2.5 rounded-xl font-bold text-text-muted hover:text-text-main transition-colors">Cancelar</button>
              <button type="submit" [disabled]="crearForm.invalid || isSaving" class="px-5 py-2.5 rounded-xl font-bold bg-danger-color text-white hover:bg-danger-color/90 transition-all disabled:opacity-50 flex items-center gap-2">
                <span *ngIf="isSaving" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                Aplicar Sanción
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <ng-template #loading>
      <div class="flex flex-col justify-center items-center h-40">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-blue"></div>
      </div>
    </ng-template>
  `
})
export class SancionesComponent implements OnInit {
  private penalizacionService = inject(PenalizacionService);
  private visitanteService = inject(VisitanteService);
  private fb = inject(FormBuilder);

  todas: any[] = [];
  filtradas: any[] = [];
  visitantes: any[] = [];
  activeTab: string = 'Activa';
  isLoading = true;

  sancionSeleccionada: any = null;
  accionForm: FormGroup;
  accionTipo: 'Resolver' | 'Cancelar' = 'Resolver';
  
  isModalCrearOpen = false;
  crearForm: FormGroup;

  isSaving = false;

  readonly ShieldAlert = ShieldAlert;
  readonly CheckCircle = CheckCircle;
  readonly Search = Search;
  readonly AlertOctagon = AlertOctagon;
  readonly User = User;
  readonly Clock = Clock;
  readonly HeartHandshake = HeartHandshake;
  readonly Plus = Plus;

  constructor() {
    this.accionForm = this.fb.group({
      justificacion: ['', [Validators.required, Validators.minLength(5)]]
    });

    this.crearForm = this.fb.group({
      visitanteId: [null, Validators.required],
      tipo: [3, Validators.required],
      motivo: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  ngOnInit() {
    this.cargarSanciones();
    this.cargarVisitantes();
  }

  cargarVisitantes() {
    this.visitanteService.obtenerTodos(1, 100).subscribe(data => {
      this.visitantes = data.items || [];
    });
  }

  cargarSanciones() {
    this.isLoading = true;
    this.penalizacionService.obtenerTodas().subscribe({
      next: (data) => {
        this.todas = data || [];
        this.aplicarFiltro();
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  setTab(tab: string) {
    this.activeTab = tab;
    this.aplicarFiltro();
  }

  aplicarFiltro() {
    this.filtradas = this.todas.filter(s => s.estado === this.activeTab);
  }

  onSearch(event: any) {
    const term = event.target.value.toLowerCase();
    if (!term) {
      this.aplicarFiltro();
      return;
    }
    this.filtradas = this.todas.filter(s => 
      s.estado === this.activeTab &&
      (s.nombreVisitante?.toLowerCase().includes(term) || 
       s.motivo?.toLowerCase().includes(term))
    );
  }

  abrirModalResolver(sancion: any) {
    this.accionTipo = 'Resolver';
    this.sancionSeleccionada = sancion;
    this.accionForm.reset();
  }

  abrirModalCancelar(sancion: any) {
    this.accionTipo = 'Cancelar';
    this.sancionSeleccionada = sancion;
    this.accionForm.reset();
  }

  cerrarModalAccion() {
    this.sancionSeleccionada = null;
  }

  confirmarAccion() {
    if (this.accionForm.invalid) return;

    this.isSaving = true;
    const justificacion = this.accionForm.value.justificacion;
    const id = this.sancionSeleccionada.id;

    const request$ = this.accionTipo === 'Resolver' 
      ? this.penalizacionService.resolver(id, justificacion)
      : this.penalizacionService.cancelar(id, justificacion);

    request$.subscribe({
      next: () => {
        this.isSaving = false;
        this.cerrarModalAccion();
        this.cargarSanciones();
      },
      error: (err) => {
        this.isSaving = false;
        alert(err.error?.message || `Error al ${this.accionTipo.toLowerCase()} la sanción`);
      }
    });
  }

  abrirModalCrear() {
    this.isModalCrearOpen = true;
    this.crearForm.reset({ tipo: 3 }); // Default a Conducta
  }

  cerrarModalCrear() {
    this.isModalCrearOpen = false;
  }

  confirmarCrear() {
    if (this.crearForm.invalid) return;

    this.isSaving = true;
    const val = this.crearForm.value;
    
    // We omit "dias" as the backend calculates it by rules or sets default.
    // If needed, we could add a days input, but the user requested simplicity.
    const now = new Date();
    const future = new Date();
    future.setDate(now.getDate() + 7); // Default 7 days sanction for manual sanctions

    const data = {
      visitanteId: val.visitanteId,
      tipo: val.tipo,
      motivo: val.motivo,
      fechaInicio: now.toISOString(),
      fechaFin: future.toISOString()
    };

    this.penalizacionService.crear(data).subscribe({
      next: () => {
        this.isSaving = false;
        this.cerrarModalCrear();
        this.cargarSanciones();
      },
      error: (err) => {
        this.isSaving = false;
        alert(err.error?.message || 'Error al crear la sanción manual');
      }
    });
  }
}
