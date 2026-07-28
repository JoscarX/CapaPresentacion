import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

export interface LibroPopular {
  id: number;
  nombre: string;
  portadaBase64: string | null;
  totalPrestamos: number;
}

export interface Actividad {
  tipo: string;
  mensaje: string;
  fecha: string;
}

export interface DashboardMetrics {
  totalLibros: number;
  totalEjemplares: number;
  totalVisitantes: number;
  prestamosActivos: number;
  prestamosVencidos: number;
  visitantesActuales: number;
  ingresosTotales: number;
  sancionesActivas: number;
  librosPopulares: LibroPopular[];
  actividadReciente: Actividad[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private api = inject(ApiService);

  getMetrics(): Observable<DashboardMetrics> {
    return this.api.get<DashboardMetrics>('/Dashboard/metricas');
  }
}
