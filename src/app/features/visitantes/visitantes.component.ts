import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { LucideAngularModule, Search, UserPlus, Filter, MoreVertical, Edit, ShieldAlert, X, Trash2 } from 'lucide-angular';
import { VisitanteService } from '../../core/services/visitante.service';

@Component({
  selector: 'app-visitantes',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, ReactiveFormsModule],
  template: `
    <div class="space-y-6">
      
      <!-- Header -->
      <div class="page-header flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-3xl font-outfit font-bold text-text-main tracking-tight">Visitantes</h1>
          <p class="text-text-muted mt-1">Gestión de usuarios y lectores registrados.</p>
        </div>
        
        <div class="flex items-center gap-3">
          <button (click)="abrirModal()" class="flex items-center gap-2 bg-brand-blue hover:bg-brand-dark text-white px-5 py-2.5 rounded-xl transition-all font-medium text-sm shadow-sm shadow-brand-blue/30">
            <lucide-icon name="user-plus" [size]="18"></lucide-icon>
            Registrar Visitante
          </button>
        </div>
      </div>

      <!-- Toolbar -->
      <div class="bg-surface-color p-4 rounded-2xl border border-border-color shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="relative flex-1 max-w-md">
          <lucide-icon name="search" [size]="18" class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"></lucide-icon>
          <input type="text" placeholder="Buscar por nombre, cédula o email..." 
                 (input)="onSearch($event)"
                 class="w-full bg-bg-color border border-border-color rounded-xl py-2 pl-10 pr-4 text-sm text-text-main focus:outline-none focus:border-brand-blue transition-colors" />
        </div>
      </div>

      <!-- Data Table -->
      <div class="bg-surface-color rounded-2xl border border-border-color shadow-sm overflow-hidden relative min-h-[300px]">
        
        <!-- Loading overlay -->
        <div *ngIf="isLoading" class="absolute inset-0 bg-surface-color/80 backdrop-blur-sm z-10 flex items-center justify-center">
          <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-blue"></div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-bg-color border-b border-border-color text-xs uppercase tracking-wider text-text-muted font-semibold">
                <th class="px-6 py-4">Visitante</th>
                <th class="px-6 py-4">Cédula</th>
                <th class="px-6 py-4">Contacto</th>
                <th class="px-6 py-4">Tipo</th>
                <th class="px-6 py-4">Estado</th>
                <th class="px-6 py-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border-color">
              <tr *ngFor="let v of visitantes" class="hover:bg-surface-hover/50 transition-colors group">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-brand-light text-brand-blue flex items-center justify-center font-bold text-sm uppercase">
                      {{ v.nombreCompleto?.substring(0,2) }}
                    </div>
                    <div>
                      <p class="font-bold text-text-main text-sm">{{ v.nombreCompleto }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="text-sm text-text-main font-medium">{{ v.cedula }}</span>
                </td>
                <td class="px-6 py-4">
                  <p class="text-sm text-text-main">{{ v.correo }}</p>
                  <p class="text-xs text-text-muted">{{ v.telefono }}</p>
                </td>
                <td class="px-6 py-4">
                  <span class="badge bg-brand-light text-brand-blue border-brand-blue/20">
                    {{ v.tipo === 1 ? 'Estudiante' : (v.tipo === 2 ? 'Docente' : (v.tipo === 3 ? 'Externo' : v.tipo)) }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="flex items-center gap-1.5 text-sm font-medium" [ngClass]="v.estado === 'Suspendido' ? 'text-danger-color' : 'text-success-color'">
                    <span class="h-2 w-2 rounded-full" [ngClass]="v.estado === 'Suspendido' ? 'bg-danger-color' : 'bg-success-color'"></span>
                    {{ v.estado || 'Habilitado' }}
                  </span>
                  <span *ngIf="v.sancionesActivas > 0" class="text-xs text-danger-color/80 mt-1 block">
                    {{ v.sancionesActivas }} sanción(es)
                  </span>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button (click)="editarVisitante(v)" class="p-1.5 text-text-muted hover:text-brand-blue hover:bg-brand-light rounded-lg transition-colors" title="Editar">
                      <lucide-icon name="edit" [size]="18"></lucide-icon>
                    </button>
                    <button (click)="eliminarVisitante(v.id)" class="p-1.5 text-text-muted hover:text-danger-color hover:bg-danger-color/10 rounded-lg transition-colors" title="Eliminar">
                      <lucide-icon name="trash-2" [size]="18"></lucide-icon>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="visitantes.length === 0 && !isLoading">
                 <td colspan="5" class="px-6 py-8 text-center text-text-muted">No hay visitantes registrados.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal Formulario -->
    <div *ngIf="mostrarModal" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" (click)="cerrarModal()"></div>
      <div class="bg-surface-color w-full max-w-lg rounded-2xl shadow-xl z-10 border border-border-color overflow-hidden flex flex-col max-h-[90vh]">
        
        <div class="flex items-center justify-between p-5 border-b border-border-color bg-bg-color">
          <h2 class="text-xl font-bold font-outfit text-text-main">Registrar Visitante</h2>
          <button (click)="cerrarModal()" class="text-text-muted hover:text-danger-color transition-colors p-1 rounded-lg hover:bg-danger-color/10">
            <lucide-icon name="x" [size]="20"></lucide-icon>
          </button>
        </div>

        <form [formGroup]="visitanteForm" (ngSubmit)="guardar()" class="p-6 overflow-y-auto flex-1 space-y-4">
          
          <div *ngIf="errorMessage" class="p-3 bg-danger-color/10 text-danger-color border border-danger-color/20 rounded-xl text-sm">
            {{ errorMessage }}
          </div>

          <div>
            <label class="block text-sm font-medium text-text-main mb-1">Nombre Completo</label>
            <input type="text" formControlName="nombreCompleto" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Ej. Juan Pérez">
            <span *ngIf="visitanteForm.get('nombreCompleto')?.invalid && visitanteForm.get('nombreCompleto')?.touched" class="text-xs text-danger-color mt-1 block">El nombre es requerido.</span>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Cédula</label>
              <input type="text" formControlName="cedula" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Ej. 12345678">
            </div>
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Teléfono</label>
              <input type="text" formControlName="telefono" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Ej. 809-555-5555">
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-text-main mb-1">Correo Electrónico</label>
            <input type="email" formControlName="correo" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Ej. juan@example.com">
          </div>

          <div>
            <label class="block text-sm font-medium text-text-main mb-1">Dirección</label>
            <textarea formControlName="direccion" rows="2" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Dirección completa..."></textarea>
          </div>

          <div>
            <label class="block text-sm font-medium text-text-main mb-1">Tipo de Visitante</label>
            <select formControlName="tipo" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue">
              <option value="1">Estudiante</option>
              <option value="2">Docente</option>
              <option value="3">Externo</option>
            </select>
          </div>

          <div class="pt-4 border-t border-border-color flex justify-end gap-3 mt-6">
            <button type="button" (click)="cerrarModal()" class="px-5 py-2.5 rounded-xl font-medium text-text-muted hover:text-text-main bg-bg-color border border-border-color hover:bg-surface-hover transition-colors">
              Cancelar
            </button>
            <button type="submit" [disabled]="visitanteForm.invalid || isSaving" class="px-5 py-2.5 rounded-xl font-medium text-white bg-brand-blue hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              <span *ngIf="isSaving" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              {{ isSaving ? 'Guardando...' : 'Guardar Visitante' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class VisitantesComponent implements OnInit {
  private visitanteService = inject(VisitanteService);
  private fb = inject(FormBuilder);
  
  isLoading = false;
  isSaving = false;
  visitantes: any[] = [];
  allVisitantes: any[] = [];
  
  mostrarModal = false;
  errorMessage = '';

  visitanteForm: FormGroup = this.fb.group({
    nombreCompleto: ['', [Validators.required, Validators.maxLength(100)]],
    cedula: ['', [Validators.required, Validators.maxLength(20)]],
    correo: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    telefono: ['', Validators.maxLength(20)],
    direccion: ['', Validators.maxLength(200)],
    tipo: ['1', Validators.required]
  });

  readonly Search = Search;
  readonly UserPlus = UserPlus;
  readonly Filter = Filter;
  readonly MoreVertical = MoreVertical;
  readonly Edit = Edit;
  readonly ShieldAlert = ShieldAlert;
  readonly Trash2 = Trash2;
  readonly X = X;

  ngOnInit() {
    this.cargarVisitantes();
  }

  cargarVisitantes() {
    this.isLoading = true;
    this.visitanteService.obtenerTodos().subscribe({
      next: (data: any) => {
        this.allVisitantes = data.items || [];
        this.visitantes = [...this.allVisitantes];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  onSearch(event: any) {
    const term = event.target.value.toLowerCase();
    if (!term) {
      this.visitantes = [...this.allVisitantes];
      return;
    }
    this.visitantes = this.allVisitantes.filter(v => 
      v.nombreCompleto?.toLowerCase().includes(term) || 
      v.cedula?.toLowerCase().includes(term) || 
      v.correo?.toLowerCase().includes(term)
    );
  }

  visitanteIdEditando: number | null = null;

  abrirModal() {
    this.visitanteIdEditando = null;
    this.visitanteForm.reset({ tipo: '1' });
    this.errorMessage = '';
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
  }

  editarVisitante(visitante: any) {
    this.visitanteIdEditando = visitante.id;
    
    // Map string "Estudiante" to '1' etc.
    let tipoVal = '1';
    if (visitante.tipo === 'Docente') tipoVal = '2';
    if (visitante.tipo === 'Externo') tipoVal = '3';
    
    this.visitanteForm.patchValue({
      nombreCompleto: visitante.nombreCompleto,
      cedula: visitante.cedula,
      correo: visitante.correo,
      telefono: visitante.telefono,
      direccion: visitante.direccion,
      tipo: tipoVal
    });
    this.errorMessage = '';
    this.mostrarModal = true;
  }

  eliminarVisitante(id: number) {
    if (confirm('¿Está seguro de que desea eliminar este visitante? Esta acción no se puede deshacer.')) {
      this.visitanteService.eliminar(id).subscribe({
        next: () => {
          this.cargarVisitantes();
        },
        error: (err) => {
          console.error('Error al eliminar visitante', err);
        }
      });
    }
  }

  guardar() {
    if (this.visitanteForm.invalid) return;
    
    this.isSaving = true;
    this.errorMessage = '';
    
    const requestData = {
      ...this.visitanteForm.value,
      tipo: parseInt(this.visitanteForm.value.tipo, 10)
    };
    
    if (this.visitanteIdEditando) {
      this.visitanteService.actualizar(this.visitanteIdEditando.toString(), requestData).subscribe({
        next: () => {
          this.isSaving = false;
          this.cerrarModal();
          this.cargarVisitantes();
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Ocurrió un error al actualizar el visitante.';
        }
      });
    } else {
      this.visitanteService.registrar(requestData).subscribe({
        next: () => {
          this.isSaving = false;
          this.cerrarModal();
          this.cargarVisitantes();
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Ocurrió un error al guardar el visitante.';
        }
      });
    }
  }
}
