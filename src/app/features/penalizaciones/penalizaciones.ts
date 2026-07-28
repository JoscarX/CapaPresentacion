import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-penalizaciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './penalizaciones.html',
  styleUrl: './penalizaciones.scss'
})
export class Penalizaciones implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  
  penalizaciones = signal<any[]>([]);
  visitantes = signal<any[]>([]);
  isLoading = signal(true);
  showModal = signal(false);

  penalizacionForm = this.fb.group({
    visitanteId: ['', Validators.required],
    motivo: ['', Validators.required],
    fechaFin: ['', Validators.required]
  });

  ngOnInit() {
    this.cargarPenalizaciones();
    this.cargarVisitantes();
  }

  cargarVisitantes() {
    this.api.get<any>('/Visitantes').subscribe({
      next: (res) => {
        if (res.success) this.visitantes.set(res.data);
      }
    });
  }

  cargarPenalizaciones() {
    this.isLoading.set(true);
    // Para simplificar, obtenemos todos los visitantes y extraemos sus penalizaciones (o usamos un endpoint si existe).
    // Asumiendo que /Visitantes las incluye, o usamos un endpoint especifico:
    this.api.get<any>('/Visitantes').subscribe({
      next: (res) => {
        if (res.success) {
          const todasPenalizaciones: any[] = [];
          res.data.forEach((v: any) => {
            if (v.penalizaciones) {
              v.penalizaciones.forEach((p: any) => {
                todasPenalizaciones.push({ ...p, visitante: v });
              });
            }
          });
          this.penalizaciones.set(todasPenalizaciones);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  resolverPenalizacion(id: number) {
    if (confirm('¿Marcar penalización como resuelta?')) {
      this.api.put<any>(`/Penalizaciones/${id}/resolver`).subscribe({
        next: (res) => {
          if (res.success) {
            alert('Penalización resuelta');
            this.cargarPenalizaciones();
          }
        },
        error: (err) => alert('Error al resolver: ' + (err.error?.message || ''))
      });
    }
  }

  abrirModal() {
    this.penalizacionForm.reset();
    this.showModal.set(true);
  }

  cerrarModal() {
    this.showModal.set(false);
  }

  guardarPenalizacion() {
    if (this.penalizacionForm.invalid) return;

    const payload = {
      ...this.penalizacionForm.value,
      visitanteId: Number(this.penalizacionForm.value.visitanteId)
    };

    this.api.post<any>('/Penalizaciones', payload).subscribe({
      next: (res) => {
        if (res.success) {
          this.cerrarModal();
          this.cargarPenalizaciones();
        }
      },
      error: (err) => alert(err.error?.message || 'Error al guardar penalización')
    });
  }
}
