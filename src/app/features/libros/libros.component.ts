import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { LucideAngularModule, Search, Plus, Filter, BookOpen, Layers, X } from 'lucide-angular';
import { LibroService, LibroResponseDto, PaginatedList } from '../../core/services/libro.service';
import { NgSelectModule } from '@ng-select/ng-select';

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
        
        <div class="flex items-center gap-3">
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
                {{ libro.nombre }}
              </h3>
              <p class="text-sm text-text-muted mb-4">{{ libro.autor?.nombre }}</p>
              
              <div class="mt-auto pt-4 border-t border-border-color flex items-center justify-between">
                <div class="flex flex-col gap-1">
                  <div class="flex items-center text-xs text-text-muted gap-1.5 font-medium" title="ISBN">
                    <lucide-icon name="book-open" [size]="14"></lucide-icon>
                    {{ libro.isbn || 'N/A' }}
                  </div>
                  <div class="flex items-center text-xs text-text-muted gap-1.5 font-medium" title="Páginas">
                    <lucide-icon name="layers" [size]="14"></lucide-icon>
                    {{ libro.paginas }} p.
                  </div>
                </div>
                
                <div class="flex gap-2">
                  <button (click)="editarLibro(libro)" class="p-1.5 text-text-muted hover:text-brand-blue bg-surface-hover rounded-lg transition-colors" title="Editar">
                    <lucide-icon name="edit" [size]="16"></lucide-icon>
                  </button>
                  <button (click)="eliminarLibro(libro.id)" class="p-1.5 text-text-muted hover:text-danger-color bg-surface-hover rounded-lg transition-colors" title="Eliminar">
                    <lucide-icon name="trash-2" [size]="16"></lucide-icon>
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
            <button (click)="abrirModal()" class="mt-6 flex items-center gap-2 bg-brand-blue hover:bg-brand-dark text-white px-6 py-3 rounded-xl transition-all font-medium shadow-sm shadow-brand-blue/30">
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
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" (click)="cerrarModal()"></div>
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
              <input type="text" formControlName="isbn" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue" placeholder="Ej. 978-3-16-148410-0">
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
              <label class="block text-sm font-medium text-text-main mb-1" title="Se crearán estos ejemplares">Ejemplares a Inicializar</label>
              <input type="number" formControlName="cantidadInicial" class="w-full bg-bg-color border border-border-color rounded-xl px-4 py-2 text-text-main focus:outline-none focus:border-brand-blue focus:ring-1 focus:ring-brand-blue">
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
  `
})
export class LibrosComponent implements OnInit {
  private libroService = inject(LibroService);
  private fb = inject(FormBuilder);
  
  paginatedResult: PaginatedList<LibroResponseDto> | null = null;
  isLoading = true;
  isSaving = false;
  mostrarModal = false;
  errorMessage = '';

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
    this.libroService.obtenerTodos(page, 20).subscribe({
      next: (data) => {
        this.paginatedResult = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar libros:', err);
        this.isLoading = false;
      }
    });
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
    const term = event.target.value.toLowerCase();
    if (!term) {
      this.cargarLibros(); // Reload original page if empty
      return;
    }
    // Simple client-side filter for demonstration
    if (this.paginatedResult && this.paginatedResult.items) {
      this.paginatedResult.items = this.paginatedResult.items.filter(l => 
        l.nombre?.toLowerCase().includes(term) || 
        l.isbn?.toLowerCase().includes(term) || 
        l.autor?.nombre?.toLowerCase().includes(term)
      );
    }
  }

  getCategoriasText(libro: LibroResponseDto): string {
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
        error: (err) => {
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
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Ocurrió un error al guardar el libro.';
        }
      });
    }
  }

  libroIdEditando: number | null = null;

  editarLibro(libro: LibroResponseDto) {
    this.libroIdEditando = libro.id;
    this.libroForm.patchValue({
      nombre: libro.nombre,
      autorId: libro.autor?.id,
      editorialId: libro.editorial?.id,
      categoriaIds: libro.categorias ? [...libro.categorias] : [],
      isbn: libro.isbn,
      paginas: libro.paginas,
      precio: libro.precio,
      cantidadInicial: libro.cantidadDisponible,
      sinopsis: libro.sinopsis,
      portadaBase64: libro.portadaBase64
    });
    this.errorMessage = '';
    this.mostrarModal = true;
  }

  eliminarLibro(id: number) {
    if (confirm('¿Está seguro de que desea eliminar este libro? Esta acción no se puede deshacer.')) {
      this.libroService.eliminar(id).subscribe({
        next: () => {
          this.cargarLibros();
        },
        error: (err) => {
          console.error('Error al eliminar libro', err);
        }
      });
    }
  }

  addAutorFn = (name: string) => {
    return new Promise((resolve, reject) => {
      this.libroService.crearAutor(name).subscribe({
        next: (created) => {
          this.autores = [...this.autores, created];
          resolve(created);
        },
        error: (err) => {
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
        error: (err) => {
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
        error: (err) => {
          console.error('Error creando categoria', err);
          reject(err);
        }
      });
    });
  }
}
