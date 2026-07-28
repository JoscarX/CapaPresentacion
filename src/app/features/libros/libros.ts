import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-libros',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './libros.html',
  styleUrl: './libros.scss'
})
export class Libros implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  
  libros = signal<any[]>([]);
  isLoading = signal(true);
  showModal = signal(false);

  libroForm = this.fb.group({
    nombre: ['', Validators.required],
    paginas: [100, [Validators.required, Validators.min(1)]],
    cantidadInicial: [1, [Validators.required, Validators.min(1)]],
    precio: [0.0, [Validators.required, Validators.min(0)]],
    autorId: [1, Validators.required],
    editorialId: [1, Validators.required],
    sinopsis: [''],
    isbn: ['']
  });

  ngOnInit() {
    this.cargarLibros();
  }

  cargarLibros() {
    this.isLoading.set(true);
    this.api.get<any>('/Libros').subscribe({
      next: (res) => {
        if (res.success) {
          this.libros.set(res.data);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  abrirModal() {
    this.libroForm.reset({ paginas: 100, cantidadInicial: 1, precio: 0, autorId: 1, editorialId: 1 });
    this.showModal.set(true);
  }

  cerrarModal() {
    this.showModal.set(false);
  }

  guardarLibro() {
    if (this.libroForm.invalid) return;

    const payload = {
      ...this.libroForm.value,
      categoriaIds: [1] // Default for now
    };

    this.api.post<any>('/Libros', payload).subscribe({
      next: (res) => {
        if (res.success) {
          this.cerrarModal();
          this.cargarLibros();
        }
      },
      error: (err) => {
        console.error(err);
        alert(err.error?.message || 'Error de validación al guardar el libro');
      }
    });
  }

  eliminarLibro(id: number) {
    if (confirm('¿Estás seguro de eliminar este libro?')) {
      this.api.delete<any>(`/Libros/${id}`).subscribe({
        next: (res) => {
          if (res.success) this.cargarLibros();
        },
        error: (err) => alert(err.error?.message || 'Error al eliminar')
      });
    }
  }
}
