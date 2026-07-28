import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';

interface Resumen {
  totalLibros: number;
  totalVisitantes: number;
  prestamosActivos: number;
  penalizacionesActivas: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private api = inject(ApiService);
  
  resumen = signal<Resumen>({
    totalLibros: 0,
    totalVisitantes: 0,
    prestamosActivos: 0,
    penalizacionesActivas: 0
  });

  isLoading = signal(true);

  ngOnInit(): void {
    // Para simplificar, llamamos a los endpoints individuales y armamos el resumen.
    // Lo ideal sería un endpoint dedicado en el backend (ej. /api/Reportes/dashboard).
    this.cargarDatos();
  }

  private cargarDatos() {
    // Como no tenemos endpoint consolidado, simulamos los contadores 
    // basados en la metadata que el backend debería devolver.
    this.api.get<any>('/Reportes/estado-inventario').subscribe({
      next: (res) => {
        if(res.success && res.data) {
          const totalLibros = res.data.reduce((acc: number, val: any) => acc + val.cantidadTotal, 0);
          
          // Actualizar resumen
          this.resumen.update(r => ({ ...r, totalLibros }));
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }
}
