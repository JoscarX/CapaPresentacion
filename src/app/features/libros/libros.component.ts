import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { LucideAngularModule, Search, Plus, Filter, BookOpen, Layers, X } from 'lucide-angular';
import { LibroService, LibroResponseDto, LibroCatalogoLectorDto, PaginatedList } from '../../core/services/libro.service';
import { AuthService } from '../../core/services/auth.service';
import { SolicitudService } from '../../core/services/solicitud.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of, firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-libros',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, ReactiveFormsModule, FormsModule, NgSelectModule],
  template: `
    <div class="space-y-6">
      
      <!-- Header -->
      <div class="page-header flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-outfit font-bold text-text-main tracking-tight">Catálogo de Libros</h1>
          <p class="text-text-muted mt-1">Gestión del inventario y ejemplares de la biblioteca.</p>
        </div>
        
        <div class="flex items-center gap-3" *ngIf="(authService.currentUser$ | async)?.rol !== 'Lector'">
          <button (click)="abrirModal()" class="flex items-center gap-2 bg-brand-blue hover:bg-brand-dark text-white px-5 py-2.5 rounded-xl transition-all font-medium text-sm shadow-sm shadow-brand-blue/30">
            <lucide-icon name="plus" [size]="18"></lucide-icon>
            Nuevo Libro
          </button>
        </div>
      </div>

      <!-- Search and Loading State -->
      <div class="bg-surface-color p-2 rounded-2xl border border-border-color shadow-sm flex items-center mb-6">
        <lucide-icon name="search" [size]="20" class="text-text-muted ml-4 mr-2"></lucide-icon>
        <input type="text" placeholder="Buscar por título, autor o ISBN..." 
               (input)="onSearch($event)"
               class="flex-1 bg-transparent border-none outline-none py-3 text-text-main font-inter placeholder-text-muted" />
      </div>

      <ng-container *ngIf="isLoading; else content">
        <div class="flex justify-center items-center h-64">
           <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue"></div>
        </div>
      </ng-container>

      <ng-template #content>
        <!-- Books Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          <div *ngFor="let libro of paginatedResult?.items" class="bg-surface-color rounded-2xl border border-border-color shadow-sm hover:shadow-lg transition-all duration-300 group overflow-hidden flex flex-col">
            
            <!-- Book Cover Area -->
            <div class="h-48 bg-bg-color relative overflow-hidden flex items-center justify-center p-4">
              <!-- Background Blur -->
              <div class="absolute inset-0 bg-brand-blue/5 group-hover:bg-brand-blue/10 transition-colors"></div>
              
              <!-- Imagen Mockup / Base64 -->
              <img [src]="libro.portadaBase64 || 'assets/images/book-cover.jpg'" alt="Portada" class="h-full w-auto object-contain rounded shadow-md z-10 group-hover:scale-105 transition-transform duration-500" />
              
              <!-- Badges -->
              <div class="absolute top-3 right-3 z-20 flex flex-col gap-2">
                <span *ngIf="libro.cantidadDisponible > 0" class="badge badge-success shadow-sm backdrop-blur-md bg-white/90 dark:bg-black/50">
                  {{ libro.cantidadDisponible }} Disponibles
                </span>
                <span *ngIf="libro.cantidadDisponible === 0" class="badge badge-danger shadow-sm backdrop-blur-md bg-white/90 dark:bg-black/50">
                  Agotado
                </span>
                <span *ngIf="libro.cantidadEdiciones > 1" class="badge badge-info shadow-sm backdrop-blur-md bg-white/90 dark:bg-black/50 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full font-semibold">
                  {{ libro.cantidadEdiciones }} Ediciones
                </span>
              </div>
            </div>

            <!-- Book Info Area -->
            <div class="p-5 flex flex-col flex-1">
              <div class="mb-2">
                <span class="text-xs font-semibold tracking-wider text-brand-blue uppercase">
                  {{ getCategoriasText(libro) }}
                </span>
              </div>
              <h3 class="font-outfit font-bold text-lg text-text-main leading-tight mb-1 line-clamp-2 group-hover:text-brand-blue transition-colors">
                {{ libro.nombre || libro.titulo }}
              </h3>
              <p class="text-sm text-text-muted mb-4">
                <span *ngIf="libro.tieneMultiplesAutores">Varios autores</span>
                <span *ngIf="!libro.tieneMultiplesAutores">{{ (libro.autores && libro.autores.length > 0) ? libro.autores[0] : libro.autor?.nombre }}</span>
              </p>
              
              <div class="mt-auto pt-4 border-t border-border-color flex items-center justify-between">
                <div class="flex flex-col gap-1">
                  <div *ngIf="libro.isbn || (!libro.tieneMultiplesEdiciones && (authService.currentUser$ | async)?.rol === 'Lector')" class="flex items-center text-xs text-text-muted gap-1.5 font-medium" title="ISBN">
                    <lucide-icon name="book-open" [size]="14"></lucide-icon>
                    {{ libro.isbn || 'N/A' }}
                  </div>
                  <div *ngIf="libro.paginas" class="flex items-center text-xs text-text-muted gap-1.5 font-medium" title="Páginas">
                    <lucide-icon name="layers" [size]="14"></lucide-icon>
                    {{ libro.paginas }} p.
                  </div>
                  <div *ngIf="libro.precioMaximo !== undefined" class="flex items-center text-xs text-brand-blue gap-1.5 font-bold" title="Precio">
                    RD$ {{ !libro.tieneMultiplesPrecios ? libro.precioMinimo : ('Desde ' + libro.precioMinimo) }}
                  </div>
                  <div *ngIf="libro.precio !== undefined && libro.precioMaximo === undefined" class="flex items-center text-xs text-brand-blue gap-1.5 font-bold" title="Precio">
                    RD$ {{ libro.precio }}
                  </div>
                </div>
                
                <div class="flex flex-wrap gap-2" *ngIf="(authService.currentUser$ | async)?.rol !== 'Lector'">
                  <button (click)="gestionarEdiciones(libro)" class="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1" title="Gestionar Ediciones">
                    <lucide-icon name="layers" [size]="14"></lucide-icon>
                    Ediciones
                  </button>
                  <button (click)="nuevaEdicion(libro)" class="px-3 py-1.5 bg-brand-blue/10 hover:bg-brand-blue/20 text-brand-blue rounded-lg text-xs font-semibold transition-colors flex items-center gap-1" title="Agregar Nueva Edición">
                    <lucide-icon name="plus" [size]="14"></lucide-icon>
                    Nueva Edición
                  </button>
                </div>
                
                <div class="flex gap-2" *ngIf="(authService.currentUser$ | async)?.rol === 'Lector'">
                  <button (click)="solicitar(libro, 1)" [disabled]="libro.cantidadDisponible === 0" class="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Préstamo
                  </button>
                  <button (click)="solicitar(libro, 2)" [disabled]="libro.cantidadDisponible === 0" class="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    Comprar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty State (No books) -->
          <div *ngIf="paginatedResult?.items?.length === 0" class="col-span-full py-16 flex flex-col items-center justify-center text-center">
            <div class="w-20 h-20 bg-surface-hover rounded-full flex items-center justify-center text-text-muted mb-4">
              <lucide-icon name="book-open" [size]="40"></lucide-icon>
            </div>
            <h3 class="text-xl font-outfit font-bold text-text-main mb-2">No hay libros registrados</h3>
            <p class="text-text-muted max-w-md">Comienza agregando el primer libro al catálogo para iniciar la gestión del inventario.</p>
            <button *ngIf="(authService.currentUser$ | async)?.rol !== 'Lector'" (click)="abrirModal()" class="mt-6 flex items-center gap-2 bg-brand-blue hover:bg-brand-dark text-white px-6 py-3 rounded-xl transition-all font-medium shadow-sm shadow-brand-blue/30">
              <lucide-icon name="plus" [size]="18"></lucide-icon>
              Registrar Libro
            </button>
          </div>
        </div>

        <!-- Pagination -->
        <div *ngIf="paginatedResult?.totalPages! > 1" class="flex justify-center mt-10">
          <div class="flex items-center gap-2 bg-surface-color p-1.5 rounded-xl border border-border-color shadow-sm">
            <button (click)="cargarLibros(paginatedResult!.pageNumber - 1)" class="px-4 py-2 text-sm font-medium text-text-muted hover:text-text-main hover:bg-surface-hover rounded-lg transition-colors" [disabled]="!paginatedResult?.hasPreviousPage">
              Anterior
            </button>
            <div class="px-4 py-2 text-sm font-bold text-brand-blue bg-brand-light rounded-lg">
              {{ paginatedResult?.pageNumber }}
            </div>
            <button (click)="cargarLibros(paginatedResult!.pageNumber + 1)" class="px-4 py-2 text-sm font-medium text-text-muted hover:text-text-main hover:bg-surface-hover rounded-lg transition-colors" [disabled]="!paginatedResult?.hasNextPage">
              Siguiente
            </button>
          </div>
        </div>
      </ng-template>
    </div>

    <!-- Modal Formulario -->
    <div *ngIf="mostrarModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" (click)="cerrarModal()"></div>
      <div class="bg-surface-color w-full max-w-2xl rounded-2xl shadow-xl z-10 border border-border-color overflow-hidden flex flex-col max-h-[90vh]">
        
        <div class="flex items-center justify-between p-5 border-b border-border-color bg-bg-color">
          <h2 class="text-xl font-bold font-outfit text-text-main">{{ libroIdEditando ? 'Editar Libro' : 'Registrar Nuevo Libro' }}</h2>
          <button (click)="cerrarModal()" class="text-text-muted hover:text-danger-color transition-colors p-1 rounded-lg hover:bg-danger-color/10">
            <lucide-icon name="x" [size]="20"></lucide-icon>
          </button>
        </div>

        <form [formGroup]="libroForm" (ngSubmit)="guardar()" class="p-6 overflow-y-auto flex-1 space-y-4">
          <div *ngIf="errorMessage" class="p-3 bg-danger-color/10 text-danger-color border border-danger-color/20 rounded-xl text-sm">
            {{ errorMessage }}
          </div>

          <div>
            <label class="block text-sm font-medium text-text-main mb-1">Título del Libro</label>
            <input type="text" formControlName="nombre" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Ej. El Señor de los Anillos">
            <span *ngIf="libroForm.get('nombre')?.invalid && libroForm.get('nombre')?.touched" class="text-xs text-danger-color mt-1 block">El título es requerido.</span>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Autor</label>
              <ng-select [items]="autores" bindLabel="nombre" bindValue="id" formControlName="autorId"
                [addTag]="addAutorFn" addTagText="Añadir nuevo autor:" placeholder="Buscar o crear autor..."></ng-select>
            </div>
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Editorial</label>
              <ng-select [items]="editoriales" bindLabel="nombre" bindValue="id" formControlName="editorialId"
                [addTag]="addEditorialFn" addTagText="Añadir nueva editorial:" placeholder="Buscar o crear editorial..."></ng-select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Categorías</label>
              <ng-select [items]="categorias" bindLabel="nombre" formControlName="categoriaIds"
                [multiple]="true" [addTag]="addCategoriaFn" addTagText="Añadir nueva categoría:" placeholder="Buscar o crear categorías..."></ng-select>
            </div>
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">ISBN</label>
              <input type="text" formControlName="isbn" 
                     class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Ej. 978-3-16-148410-0">
            </div>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Páginas</label>
              <input type="number" formControlName="paginas" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue">
            </div>
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Precio</label>
              <input type="number" formControlName="precio" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue">
            </div>
            <div>
              <label class="block text-sm font-medium text-text-main mb-1" [title]="libroIdEditando ? 'Para modificar el stock, utiliza la opción Agregar Existencias.' : 'Se crearán estos ejemplares'">
                {{ libroIdEditando ? 'Disponibles (Solo Lectura)' : 'Ejemplares a Inicializar' }}
              </label>
              <input type="number" formControlName="cantidadInicial" [readonly]="libroIdEditando !== null" [class.opacity-60]="libroIdEditando !== null" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue disabled:opacity-50">
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Sinopsis</label>
              <textarea formControlName="sinopsis" rows="3" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Breve resumen del libro..."></textarea>
            </div>
            <div>
              <label class="block text-sm font-medium text-text-main mb-1">Portada del Libro</label>
              <input type="file" accept="image/*" (change)="onFileSelected($event)" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-blue/10 file:text-brand-blue hover:file:bg-brand-blue/20">
              <span *ngIf="libroForm.get('portadaBase64')?.invalid && libroForm.get('portadaBase64')?.touched" class="text-xs text-danger-color mt-1 block">La portada es obligatoria.</span>
              
              <div *ngIf="libroForm.get('portadaBase64')?.value" class="mt-3">
                <img [src]="libroForm.get('portadaBase64')?.value" alt="Vista previa de portada" class="h-24 w-auto object-contain rounded border border-border-color shadow-sm">
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-border-color flex justify-end gap-3 mt-6">
            <button type="button" (click)="cerrarModal()" class="px-5 py-2.5 rounded-xl font-medium text-text-muted hover:text-text-main bg-bg-color border border-border-color hover:bg-surface-hover transition-colors">
              Cancelar
            </button>
            <button type="submit" [disabled]="libroForm.invalid || isSaving" class="px-5 py-2.5 rounded-xl font-medium text-white bg-brand-blue hover:bg-brand-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              <span *ngIf="isSaving" class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              {{ isSaving ? 'Guardando...' : (libroIdEditando ? 'Guardar Cambios' : 'Registrar Libro') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Selector de Ediciones -->
    <div *ngIf="mostrarModalEdiciones" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" (click)="cerrarModalEdiciones()"></div>
      <div class="bg-surface-color w-full max-w-3xl rounded-2xl shadow-xl z-10 border border-border-color overflow-hidden flex flex-col max-h-[90vh]">
        
        <div class="flex items-center justify-between p-5 border-b border-border-color bg-bg-color">
          <div>
            <h2 class="text-xl font-bold font-outfit text-text-main">Seleccionar Edición</h2>
            <p class="text-sm text-text-muted">Selecciona la edición que deseas comprar.</p>
          </div>
          <button (click)="cerrarModalEdiciones()" class="text-text-muted hover:text-danger-color transition-colors p-1 rounded-lg hover:bg-danger-color/10">
            <lucide-icon name="x" [size]="20"></lucide-icon>
          </button>
        </div>

        <div class="p-6 overflow-y-auto flex-1 space-y-4">
          <div *ngIf="cargandoEdiciones" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-blue"></div>
          </div>
          
          <div *ngIf="!cargandoEdiciones && edicionesDisponibles.length === 0" class="text-center py-8 text-text-muted">
            No hay ediciones disponibles.
          </div>

          <div *ngFor="let edicion of edicionesDisponibles" class="flex flex-col sm:flex-row gap-4 p-4 border border-border-color rounded-xl hover:border-brand-blue/50 transition-colors bg-bg-color">
            <img [src]="edicion.portadaBase64 || 'assets/images/book-cover.jpg'" alt="Portada" class="h-24 w-16 object-cover rounded shadow-sm">
            <div class="flex-1 flex flex-col justify-center">
              <h4 class="font-bold text-text-main">{{ edicion.autor }}</h4>
              <div class="text-sm text-text-muted flex items-center gap-3 mt-1">
                <span title="Editorial"><lucide-icon name="book-open" [size]="14" class="inline mr-1"></lucide-icon>{{ edicion.editorial }}</span>
                <span title="ISBN"><lucide-icon name="layers" [size]="14" class="inline mr-1"></lucide-icon>{{ edicion.isbn || 'N/A' }}</span>
              </div>
            </div>
            <div class="flex flex-col items-end justify-center gap-2 border-t sm:border-t-0 sm:border-l border-border-color pt-3 sm:pt-0 sm:pl-4">
              <div class="font-bold text-brand-blue text-lg">RD$ {{ edicion.precio }}</div>
              <div class="text-xs text-text-muted">{{ edicion.cantidadDisponible }} disponibles</div>
              <button (click)="confirmarCompraEdicion(edicion)" class="mt-1 px-4 py-1.5 bg-brand-blue hover:bg-brand-dark text-white rounded-lg text-sm font-semibold transition-colors">
                Comprar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Gestión de Ediciones (Admin) -->
    <div *ngIf="mostrarModalGestionEdiciones" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" (click)="cerrarModalGestionEdiciones()"></div>
      <div class="bg-surface-color w-full max-w-4xl rounded-2xl shadow-xl z-10 border border-border-color overflow-hidden flex flex-col max-h-[90vh]">
        
        <div class="flex items-center justify-between p-5 border-b border-border-color bg-bg-color">
          <div>
            <h2 class="text-xl font-bold font-outfit text-text-main">Gestionar Ediciones</h2>
            <p class="text-sm text-text-muted">Administra las ediciones de esta obra.</p>
          </div>
          <button (click)="cerrarModalGestionEdiciones()" class="text-text-muted hover:text-danger-color transition-colors p-1 rounded-lg hover:bg-danger-color/10">
            <lucide-icon name="x" [size]="20"></lucide-icon>
          </button>
        </div>

        <div class="p-6 overflow-y-auto flex-1 space-y-4">
          <div *ngIf="cargandoEdicionesAdmin" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-blue"></div>
          </div>
          
          <div *ngIf="!cargandoEdicionesAdmin && edicionesAdmin.length === 0" class="text-center py-8 text-text-muted">
            No hay ediciones registradas para esta obra.
          </div>

          <div *ngFor="let edicion of edicionesAdmin" class="flex flex-col sm:flex-row gap-4 p-4 border border-border-color rounded-xl hover:border-brand-blue/50 transition-colors bg-bg-color items-center">
            <img [src]="edicion.portadaBase64 || 'assets/images/book-cover.jpg'" alt="Portada" class="h-24 w-16 object-cover rounded shadow-sm">
            <div class="flex-1 flex flex-col justify-center">
              <h4 class="font-bold text-text-main">{{ edicion.autor }}</h4>
              <div class="text-sm text-text-muted flex items-center gap-3 mt-1">
                <span title="Editorial"><lucide-icon name="book-open" [size]="14" class="inline mr-1"></lucide-icon>{{ edicion.editorial }}</span>
                <span title="ISBN"><lucide-icon name="layers" [size]="14" class="inline mr-1"></lucide-icon>{{ edicion.isbn || 'N/A' }}</span>
              </div>
              <div class="text-xs text-text-muted mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
                <div><span class="font-semibold">Precio:</span> RD$ {{ edicion.precio }}</div>
                <div><span class="font-semibold">Total:</span> {{ edicion.cantidadTotalEjemplares }} ej.</div>
                <div><span class="font-semibold text-green-600">Disponibles:</span> {{ edicion.cantidadDisponible }}</div>
                <div><span class="font-semibold text-orange-500">Prestados:</span> {{ edicion.cantidadPrestada }}</div>
                <div class="col-span-2"><span class="font-semibold text-red-500">Fuera de servicio:</span> {{ edicion.cantidadFueraDeServicio }}</div>
              </div>
            </div>
            <div class="flex flex-col items-stretch justify-center gap-2 border-t sm:border-t-0 sm:border-l border-border-color pt-3 sm:pt-0 sm:pl-4">
              <button (click)="editarLibro(edicion.id)" class="px-3 py-1.5 bg-surface-hover hover:bg-brand-blue/10 text-text-main hover:text-brand-blue rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1">
                <lucide-icon name="edit" [size]="14"></lucide-icon> Editar
              </button>
              <button (click)="abrirModalAgregarExistencias(edicion)" class="px-3 py-1.5 bg-surface-hover hover:bg-emerald-500/10 text-text-main hover:text-emerald-500 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1">
                <lucide-icon name="plus" [size]="14"></lucide-icon> Existencias
              </button>
              <button (click)="eliminarLibro(edicion)" class="px-3 py-1.5 bg-surface-hover hover:bg-danger-color/10 text-text-main hover:text-danger-color rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1">
                <lucide-icon name="trash-2" [size]="14"></lucide-icon> Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LibrosComponent implements OnInit {
  public authService = inject(AuthService);
  private libroService = inject(LibroService);
  private solicitudService = inject(SolicitudService);
  private fb = inject(FormBuilder);
  
  paginatedResult: PaginatedList<any> | null = null;
  isLoading = true;
  isSaving = false;
  mostrarModal = false;
  mostrarModalEdiciones = false;
  cargandoEdiciones = false;
  edicionesDisponibles: any[] = [];
  
  mostrarModalGestionEdiciones = false;
  cargandoEdicionesAdmin = false;
  edicionesAdmin: any[] = [];
  errorMessage = '';
  searchTerm = '';

  autores: any[] = [];
  editoriales: any[] = [];
  categorias: any[] = [];

  libroForm: FormGroup = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(200)]],
    autorId: [null, Validators.required],
    editorialId: [null, Validators.required],
    categoriaIds: [[], Validators.required],
    isbn: ['', Validators.maxLength(20)],
    paginas: [0, [Validators.required, Validators.min(1)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    cantidadInicial: [1, [Validators.required, Validators.min(1)]],
    sinopsis: ['', Validators.maxLength(1000)],
    portadaBase64: ['', Validators.required]
  });

  readonly Search = Search;
  readonly Plus = Plus;
  readonly Filter = Filter;
  readonly BookOpen = BookOpen;
  readonly Layers = Layers;
  readonly X = X;

  ngOnInit() {
    this.cargarLibros();
    this.cargarDependencias();
  }

  cargarDependencias() {
    this.libroService.obtenerAutores().subscribe(data => {
      this.autores = data.items || [];
    });
    this.libroService.obtenerEditoriales().subscribe(data => {
      this.editoriales = data.items || [];
    });
    this.libroService.obtenerCategorias().subscribe(data => {
      this.categorias = data.items || [];
    });
  }

  cargarLibros(page: number = 1) {
    this.isLoading = true;
    const user = this.authService.getCurrentUser();
    
    if (user && user.rol === 'Lector') {
      this.libroService.obtenerCatalogoLector(page, 20, this.searchTerm).subscribe({
        next: (data) => {
          this.paginatedResult = data;
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error('Error al cargar libros:', err);
          this.isLoading = false;
        }
      });
    } else {
      this.libroService.obtenerCatalogoAdmin(page, 20, this.searchTerm).subscribe({
        next: (data) => {
          this.paginatedResult = data;
          this.isLoading = false;
        },
        error: (err: any) => {
          console.error('Error al cargar libros:', err);
          this.isLoading = false;
        }
      });
    }
  }

  abrirModal() {
    this.libroIdEditando = null;
    this.libroForm.reset({ paginas: 0, precio: 0, cantidadInicial: 1, autorId: null, editorialId: null, categoriaIds: [] });
    this.errorMessage = '';
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB
        this.errorMessage = 'La imagen excede el tamaño máximo permitido de 2MB.';
        event.target.value = null;
        return;
      }
      this.errorMessage = '';
      const reader = new FileReader();
      reader.onload = () => {
        this.libroForm.patchValue({ portadaBase64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  }

  onSearch(event: any) {
    this.searchTerm = event.target.value;
    
    // Todos los roles ahora consumen un endpoint que soporta búsqueda del lado del servidor
    this.cargarLibros(1);
  }

  getCategoriasText(libro: any): string {
    if (!libro.categorias || libro.categorias.length === 0) return 'General';
    return libro.categorias.map((c: any) => c.nombre).join(', ');
  }

  guardar() {
    if (this.libroForm.invalid) return;
    
    this.isSaving = true;
    this.errorMessage = '';
    
    const formValue = this.libroForm.value;

    // Mapear los datos al DTO esperado
    const requestData = {
      nombre: formValue.nombre,
      paginas: formValue.paginas,
      cantidadInicial: formValue.cantidadInicial,
      precio: formValue.precio,
      autorId: parseInt(formValue.autorId, 10),
      editorialId: parseInt(formValue.editorialId, 10),
      sinopsis: formValue.sinopsis,
      isbn: formValue.isbn,
      portadaBase64: formValue.portadaBase64,
      categoriaIds: (formValue.categoriaIds || []).map((c: any) => parseInt(c.id || c, 10))
    };
    
    // Si estamos editando (es decir, el form tiene un ID guardado), llamar a actualizar. 
    // Para no complicar el form, usaré this.libroIdEditando
    if (this.libroIdEditando) {
      this.libroService.actualizar(this.libroIdEditando, requestData).subscribe({
        next: () => {
          this.isSaving = false;
          this.cerrarModal();
          this.cargarLibros();
        },
        error: (err: any) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Ocurrió un error al actualizar el libro.';
        }
      });
    } else {
      this.libroService.crear(requestData).subscribe({
        next: () => {
          this.isSaving = false;
          this.cerrarModal();
          this.cargarLibros();
        },
        error: (err: any) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Ocurrió un error al guardar el libro.';
        }
      });
    }
  }

  libroIdEditando: number | null = null;

  editarLibro(id: number) {
    this.libroService.obtenerPorId(id).subscribe({
      next: (libro) => {
        this.libroIdEditando = libro.id;
        this.libroForm.patchValue({
          nombre: libro.nombre,
          autorId: libro.autor?.id,
          editorialId: libro.editorial?.id,
          categoriaIds: libro.categorias ? libro.categorias : [],
          isbn: libro.isbn,
          paginas: libro.paginas,
          precio: libro.precio,
          cantidadInicial: libro.cantidadDisponible,
          sinopsis: libro.sinopsis,
          portadaBase64: libro.portadaBase64
        });
        this.errorMessage = '';
        this.mostrarModal = true;
      },
      error: (err: any) => {
        alert('Error al cargar la información del libro.');
      }
    });
  }

  eliminarLibro(edicion: any) {
    if (confirm(`¿Está seguro de que desea eliminar la edición de la editorial ${edicion.editorial} (ISBN: ${edicion.isbn || 'N/A'})?\n\nADVERTENCIA: Las demás ediciones de esta obra NO serán eliminadas. Esta acción no se puede deshacer.`)) {
      this.libroService.eliminar(edicion.id).subscribe({
        next: () => {
          this.recargarEdicionesAdmin(); // Recargar el modal
          this.cargarLibros(); // Recargar el catálogo
        },
        error: (err: any) => {
          alert(err.error?.message || 'Error al eliminar la edición.');
        }
      });
    }
  }

  nuevaEdicion(libroAgrupado: any) {
    this.abrirModal();
    this.libroForm.patchValue({ nombre: libroAgrupado.titulo });
  }

  grupoCatalogoIdActual: string | null = null;

  gestionarEdiciones(libroAgrupado: any) {
    this.mostrarModalGestionEdiciones = true;
    this.cargandoEdicionesAdmin = true;
    this.edicionesAdmin = [];
    this.grupoCatalogoIdActual = libroAgrupado.grupoCatalogoId;
    
    this.recargarEdicionesAdmin();
  }

  recargarEdicionesAdmin() {
    if (!this.grupoCatalogoIdActual) return;
    this.cargandoEdicionesAdmin = true;
    this.libroService.obtenerEdicionesDeGrupoAdmin(this.grupoCatalogoIdActual).subscribe({
      next: (ediciones) => {
        this.edicionesAdmin = ediciones;
        this.cargandoEdicionesAdmin = false;
        if (ediciones.length === 0) {
          this.cerrarModalGestionEdiciones(); // Si se eliminaron todas
        }
      },
      error: () => {
        this.cargandoEdicionesAdmin = false;
        alert('Error al cargar las ediciones para administrar.');
      }
    });
  }

  cerrarModalGestionEdiciones() {
    this.mostrarModalGestionEdiciones = false;
    this.grupoCatalogoIdActual = null;
  }

  abrirModalAgregarExistencias(edicion: any) {
    const cantidad = prompt(`¿Cuántos ejemplares nuevos de la edición de la editorial ${edicion.editorial} deseas agregar?`);
    if (!cantidad) return;
    const num = parseInt(cantidad, 10);
    if (isNaN(num) || num <= 0) {
      alert('Por favor ingresa un número válido mayor a 0.');
      return;
    }
    
    this.libroService.agregarExistencias(edicion.id, { cantidad: num }).subscribe({
      next: () => {
        alert('Ejemplares agregados correctamente.');
        this.recargarEdicionesAdmin();
        this.cargarLibros();
      },
      error: (err) => {
        alert(err.error?.message || 'Ocurrió un error al agregar existencias.');
      }
    });
  }

  addAutorFn = (name: string) => {
    return new Promise((resolve, reject) => {
      this.libroService.crearAutor(name).subscribe({
        next: (created) => {
          this.autores = [...this.autores, created];
          resolve(created);
        },
        error: (err: any) => {
          console.error('Error creando autor', err);
          reject(err);
        }
      });
    });
  }

  addEditorialFn = (name: string) => {
    return new Promise((resolve, reject) => {
      this.libroService.crearEditorial(name).subscribe({
        next: (created) => {
          this.editoriales = [...this.editoriales, created];
          resolve(created);
        },
        error: (err: any) => {
          console.error('Error creando editorial', err);
          reject(err);
        }
      });
    });
  }

  addCategoriaFn = (name: string) => {
    return new Promise((resolve, reject) => {
      this.libroService.crearCategoria(name).subscribe({
        next: (created) => {
          this.categorias = [...this.categorias, created];
          resolve(created);
        },
        error: (err: any) => {
          console.error('Error creando categoria', err);
          reject(err);
        }
      });
    });
  }

  solicitar(libro: any, tipo: number) {
    const user = this.authService.getCurrentUser();
    if (!user) return;

    let diasSolicitados = 0;
    if (tipo === 1) { // Prestamo
      const diasStr = prompt('¿Cuántos días necesitas el libro? (Máximo 30 días)');
      if (!diasStr) return; // Canceló
      diasSolicitados = parseInt(diasStr, 10);
      if (isNaN(diasSolicitados) || diasSolicitados <= 0 || diasSolicitados > 30) {
        alert('Por favor ingresa un número válido entre 1 y 30 días.');
        return;
      }
    } else { // Compra
      if (libro.grupoCatalogoId && libro.tieneMultiplesEdiciones) {
        // Abrir modal de ediciones
        this.mostrarModalEdiciones = true;
        this.cargandoEdiciones = true;
        this.edicionesDisponibles = [];
        this.libroService.obtenerEdicionesDeGrupo(libro.grupoCatalogoId).subscribe({
          next: (ediciones) => {
            this.edicionesDisponibles = ediciones;
            this.cargandoEdiciones = false;
          },
          error: () => {
            this.cargandoEdiciones = false;
            alert('Error al cargar las ediciones disponibles.');
            this.cerrarModalEdiciones();
          }
        });
        return;
      }
      
      const precioMostrar = libro.precioMinimo !== undefined ? libro.precioMinimo : libro.precio;
      if (!confirm(`¿Confirmas la solicitud de compra por RD$ ${precioMostrar}?`)) {
        return;
      }
    }

    this.ejecutarSolicitud({
      visitanteId: user.id,
      tipo: tipo,
      diasSolicitados: tipo === 1 ? diasSolicitados : undefined,
      grupoCatalogoId: libro.grupoCatalogoId,
      libroId: libro.grupoCatalogoId ? undefined : libro.id
    });
  }

  confirmarCompraEdicion(edicion: any) {
    if (!confirm(`¿Confirmas la compra de esta edición por RD$ ${edicion.precio}?`)) {
      return;
    }
    
    const user = this.authService.getCurrentUser();
    if (!user) return;

    this.cerrarModalEdiciones();

    this.ejecutarSolicitud({
      visitanteId: user.id,
      tipo: 2,
      libroId: edicion.id
    });
  }

  cerrarModalEdiciones() {
    this.mostrarModalEdiciones = false;
  }

  private ejecutarSolicitud(payload: any) {
    this.solicitudService.crear(payload).subscribe({
      next: () => {
        alert('Solicitud enviada correctamente. Revisa la sección de "Mis Solicitudes".');
      },
      error: (err: any) => {
        if (err.error?.code === 'EDITION_REQUIRED_FOR_PURCHASE') {
          alert('Debes seleccionar una edición específica para comprar esta obra. Por favor recarga e inténtalo de nuevo.');
        } else {
          alert(err.error?.message || 'Error al procesar la solicitud.');
        }
      }
    });
  }
}
