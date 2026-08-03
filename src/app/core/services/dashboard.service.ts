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

// ── Nuevos tipos para el Dashboard General ──
export interface ResumenDto {
  obrasRegistradas: number;
  edicionesRegistradas: number;
  ejemplaresDisponibles: number;
  prestamosActivos: number;
  prestamosEnMora: number;
  sancionesActivas: number;
  totalEjemplares: number;
  solicitudesPendientes: number;
  ejemplaresFueraDeServicio: number;
  librosAgotados: number;
  devolucionesEsperadasHoy: number;
  proximosAVencer: number;
  visitantesBloqueados: number;
}

export interface EstadoInventarioDto {
  disponibles: number;
  prestados: number;
  mantenimiento: number;
  extraviados: number;
  baja: number;
  total: number;
}

export interface TendenciaLibroDto {
  tituloNormalizado: string;
  autores: string;
  portadaBase64: string | null;
  totalPrestamos: number;
  totalSolicitudes: number;
}

export interface ActividadCriticaDto {
  tipo: string;
  mensaje: string;
  fecha: string;
  nivel: string;
  referenciaUrl: string | null;
}

export interface ProximaDevolucionDto {
  prestamoId: number;
  usuario: string;
  tituloLibro: string;
  fechaEsperada: string;
  estado: string;
  diasRestantes: number;
}

export interface SolicitudPendienteDto {
  solicitudId: number;
  tipo: string;
  usuario: string;
  tituloLibro: string;
  fecha: string;
  diasEsperando: number;
  estado: string;
}

export interface InventarioCriticoDto {
  tituloNormalizado: string;
  disponibles: number;
  prestados: number;
  total: number;
  nivelAlerta: string;
}

export interface MovimientoRecienteDto {
  tipo: string;
  tituloLibro: string;
  cantidad: number;
  usuarioResponsable: string;
  fecha: string;
}

export interface SerieMensualDto {
  mes: string;
  prestamos: number;
  devoluciones: number;
  compras: number;
}

export interface DashboardGeneral {
  resumen: ResumenDto;
  estadoInventario: EstadoInventarioDto;
  librosTendencia: TendenciaLibroDto[];
  actividadCritica: ActividadCriticaDto[];
  proximasDevoluciones: ProximaDevolucionDto[];
  solicitudesPendientes: SolicitudPendienteDto[];
  inventarioCritico: InventarioCriticoDto[];
  movimientosRecientes: MovimientoRecienteDto[];
  actividadMensual: SerieMensualDto[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private api = inject(ApiService);

  getMetrics(): Observable<DashboardMetrics> {
    return this.api.get<DashboardMetrics>('/Dashboard/metricas');
  }

  getDashboardGeneral(): Observable<DashboardGeneral> {
    return this.api.get<DashboardGeneral>('/Dashboard/general');
  }
}
