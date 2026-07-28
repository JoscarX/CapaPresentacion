import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-prestamos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './prestamos.html',
  styleUrl: './prestamos.scss'
})
export class Prestamos implements OnInit {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  
  prestamos = signal<any[]>([]);
  libros = signal<any[]>([]);
  visitantes = signal<any[]>([]);
  
  isLoading = signal(true);
  showForm = signal(false);

  prestamoForm = this.fb.group({
    libroId: ['', Validators.required],
    visitanteId: ['', Validators.required],
    diasPrestamo: [7, [Validators.required, Validators.min(1)]]
  });

  ngOnInit() {
    this.cargarPrestamos();
    this.cargarDatosFormulario();
  }

  cargarPrestamos() {
    this.isLoading.set(true);
    this.api.get<any>('/Prestamos').subscribe({
      next: (res) => {
        if (res.success) this.prestamos.set(res.data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  cargarDatosFormulario() {
    this.api.get<any>('/Libros').subscribe(res => { if (res.success) this.libros.set(res.data); });
    this.api.get<any>('/Visitantes').subscribe(res => { if (res.success) this.visitantes.set(res.data); });
  }

  toggleForm() {
    this.showForm.update(v => !v);
  }

  registrarPrestamo() {
    if (this.prestamoForm.invalid) return;
    
    const { libroId, visitanteId, diasPrestamo } = this.prestamoForm.value;
    const payload = {
      libroId: Number(libroId),
      visitanteId: Number(visitanteId),
      fechaDevolucionEsperada: new Date(Date.now() + (diasPrestamo! * 24 * 60 * 60 * 1000)).toISOString()
    };

    this.api.post<any>('/Prestamos', payload).subscribe({
      next: (res) => {
        if (res.success) {
          alert('Préstamo registrado');
          this.toggleForm();
          this.cargarPrestamos();
          this.prestamoForm.reset({ diasPrestamo: 7 });
        }
      },
      error: (err) => alert(err.error?.message || 'Error al registrar préstamo')
    });
  }

  devolverLibro(id: number) {
    if (confirm('¿Confirmar devolución del libro?')) {
      this.api.post<any>(`/Prestamos/${id}/devolucion`).subscribe({
        next: (res) => {
          if (res.success) {
            alert('Libro devuelto con éxito');
            this.cargarPrestamos();
          }
        },
        error: (err) => alert(err.error?.message || 'Error en devolución')
      });
    }
  }
}
