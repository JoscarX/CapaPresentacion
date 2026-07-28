import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-visitantes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './visitantes.html',
  styleUrl: './visitantes.scss'
})
export class Visitantes implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  
  visitantes = signal<any[]>([]);
  isLoading = signal(true);
  showModal = signal(false);

  visitanteForm = this.fb.group({
    nombreCompleto: ['', Validators.required],
    cedula: ['', Validators.required],
    telefono: ['', Validators.required],
    direccion: ['', Validators.required],
    tipo: [1, Validators.required],
    correo: ['']
  });

  ngOnInit() {
    this.cargarVisitantes();
  }

  cargarVisitantes() {
    this.isLoading.set(true);
    this.api.get<any>('/Visitantes').subscribe({
      next: (res) => {
        if (res.success) {
          this.visitantes.set(res.data);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  abrirModal() {
    this.visitanteForm.reset({ tipo: 1 });
    this.showModal.set(true);
  }

  cerrarModal() {
    this.showModal.set(false);
  }

  guardarVisitante() {
    if (this.visitanteForm.invalid) return;

    const payload = {
      ...this.visitanteForm.value,
      tipo: Number(this.visitanteForm.value.tipo)
    };

    this.api.post<any>('/Visitantes', payload).subscribe({
      next: (res) => {
        if (res.success) {
          this.cerrarModal();
          this.cargarVisitantes();
        }
      },
      error: (err) => {
        console.error(err);
        alert(err.error?.message || 'Error de validación al guardar el visitante');
      }
    });
  }

  eliminarVisitante(id: number) {
    if (confirm('¿Estás seguro de eliminar este visitante?')) {
      this.api.delete<any>(`/Visitantes/${id}`).subscribe({
        next: (res) => {
          if (res.success) this.cargarVisitantes();
        },
        error: (err) => alert(err.error?.message || 'Error al eliminar')
      });
    }
  }
}
