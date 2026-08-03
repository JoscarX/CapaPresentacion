import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { HttpParams } from '@angular/common/http';

export interface PaginadoDto<T> {
  items: T[];
  totalRegistros: number;
  pagina: number;
  tamanoPagina: number;
  totalPaginas: number;
}

export interface ReporteInventarioFiltro {
  titulo?: string;
  isbn?: string;
  autor?: string;
  editorial?: string;
  categoria?: string;
  estadoEjemplar?: string;
  soloAgotados?: boolean;
  stockMaximo?: number;
  fueraDeServicio?: boolean;
  vistaAgrupada?: string;
  pagina?: number;
  tamanoPagina?: number;
  ordenarPor?: string;
  descendente?: boolean;
}

export interface ReporteInventarioItem {
  titulo: string;
  autor: string;
  editorial: string;
  isbn: string;
  categoria: string;
  precio: number;
  totalEjemplares: number;
  disponibles: number;
  prestados: number;
  mantenimiento: number;
  extraviados: number;
  baja: number;
  estadoGeneral: string;
}

export interface ReporteInventarioMetricas {
  totalObras: number;
  totalEdiciones: number;
  totalEjemplares: number;
  disponibles: number;
  prestados: number;
  mantenimiento: number;
  extraviados: number;
  baja: number;
  obrasAgotadas: number;
}

export interface ReporteInventarioResult {
  metricas: ReporteInventarioMetricas;
  datos: PaginadoDto<ReporteInventarioItem>;
}

export interface ReportePrestamoFiltro {
  fechaInicio?: string;
  fechaFin?: string;
  estado?: string;
  usuario?: string;
  libro?: string;
  isbn?: string;
  pagina?: number;
  tamanoPagina?: number;
  ordenarPor?: string;
  descendente?: boolean;
}

export interface ReportePrestamoItem {
  id: number;
  usuario: string;
  libro: string;
  isbn: string;
  ejemplar: string;
  fechaPrestamo: string;
  fechaEsperada: string;
  fechaReal: string;
  estado: string;
  diasRetraso: number;
  bibliotecario: string;
}

export interface ReportePrestamoMetricas {
  totalDelPeriodo: number;
  activos: number;
  devueltos: number;
  enMora: number;
  promedioDuracionDias: number;
  promedioRetrasoDias: number;
}

export interface ReportePrestamoResult {
  metricas: ReportePrestamoMetricas;
  datos: PaginadoDto<ReportePrestamoItem>;
}

export interface ReporteSolicitudFiltro {
  fechaInicio?: string;
  fechaFin?: string;
  estado?: string;
  usuario?: string;
  libro?: string;
  pagina?: number;
  tamanoPagina?: number;
  ordenarPor?: string;
  descendente?: boolean;
}
export interface ReporteSolicitudResult {
  metricas: any;
  datos: PaginadoDto<any>;
}

export interface ReporteVentaFiltro {
  fechaInicio?: string;
  fechaFin?: string;
  usuario?: string;
  pagina?: number;
  tamanoPagina?: number;
  ordenarPor?: string;
  descendente?: boolean;
}
export interface ReporteVentaResult {
  metricas: any;
  datos: PaginadoDto<any>;
}

export interface ReporteSancionFiltro {
  fechaInicio?: string;
  fechaFin?: string;
  estado?: string;
  usuario?: string;
  pagina?: number;
  tamanoPagina?: number;
  ordenarPor?: string;
  descendente?: boolean;
}
export interface ReporteSancionResult {
  metricas: any;
  datos: PaginadoDto<any>;
}

@Injectable({
  providedIn: 'root'
})
export class ReportesService {
  private api = inject(ApiService);

  private buildParams(filtro: any): HttpParams {
    let params = new HttpParams();
    for (const key in filtro) {
      if (filtro[key] !== null && filtro[key] !== undefined && filtro[key] !== '') {
        params = params.set(key, filtro[key]);
      }
    }
    return params;
  }

  obtenerInventario(filtro: ReporteInventarioFiltro): Observable<ReporteInventarioResult> {
    const params = this.buildParams(filtro);
    return this.api.get<ReporteInventarioResult>('/Reportes/inventario', params);
  }

  obtenerPrestamos(filtro: ReportePrestamoFiltro): Observable<ReportePrestamoResult> {
    const params = this.buildParams(filtro);
    return this.api.get<ReportePrestamoResult>('/Reportes/prestamos', params);
  }

  obtenerSolicitudes(filtro: ReporteSolicitudFiltro): Observable<ReporteSolicitudResult> {
    const params = this.buildParams(filtro);
    return this.api.get<ReporteSolicitudResult>('/Reportes/solicitudes', params);
  }

  obtenerVentas(filtro: ReporteVentaFiltro): Observable<ReporteVentaResult> {
    const params = this.buildParams(filtro);
    return this.api.get<ReporteVentaResult>('/Reportes/ventas', params);
  }

  obtenerSanciones(filtro: ReporteSancionFiltro): Observable<ReporteSancionResult> {
    const params = this.buildParams(filtro);
    return this.api.get<ReporteSancionResult>('/Reportes/sanciones', params);
  }

  private triggerDownload(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

  exportarInventarioExcel(filtro: ReporteInventarioFiltro) {
    this.api.download('/Export/inventario/excel', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'inventario.xlsx'));
  }

  exportarInventarioPdf(filtro: ReporteInventarioFiltro) {
    this.api.download('/Export/inventario/pdf', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'inventario.pdf'));
  }

  exportarPrestamosExcel(filtro: ReportePrestamoFiltro) {
    this.api.download('/Export/prestamos/excel', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'prestamos.xlsx'));
  }

  exportarPrestamosPdf(filtro: ReportePrestamoFiltro) {
    this.api.download('/Export/prestamos/pdf', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'prestamos.pdf'));
  }

  exportarSolicitudesExcel(filtro: ReporteSolicitudFiltro) {
    this.api.download('/Export/solicitudes/excel', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'solicitudes.xlsx'));
  }

  exportarSolicitudesPdf(filtro: ReporteSolicitudFiltro) {
    this.api.download('/Export/solicitudes/pdf', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'solicitudes.pdf'));
  }

  exportarVentasExcel(filtro: ReporteVentaFiltro) {
    this.api.download('/Export/ventas/excel', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'ventas.xlsx'));
  }

  exportarVentasPdf(filtro: ReporteVentaFiltro) {
    this.api.download('/Export/ventas/pdf', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'ventas.pdf'));
  }

  exportarSancionesExcel(filtro: ReporteSancionFiltro) {
    this.api.download('/Export/sanciones/excel', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'sanciones.xlsx'));
  }

  exportarSancionesPdf(filtro: ReporteSancionFiltro) {
    this.api.download('/Export/sanciones/pdf', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'sanciones.pdf'));
  }

  // Fase 4
  obtenerUsuarios(filtro: ReporteUsuariosFiltro): Observable<ReporteUsuarioResult> {
    const params = this.buildParams(filtro);
    return this.api.get<ReporteUsuarioResult>('/Reportes/usuarios', params);
  }

  exportarUsuariosExcel(filtro: ReporteUsuariosFiltro) {
    this.api.download('/Export/usuarios/excel', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'usuarios.xlsx'));
  }

  exportarUsuariosPdf(filtro: ReporteUsuariosFiltro) {
    this.api.download('/Export/usuarios/pdf', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'usuarios.pdf'));
  }

  obtenerActividad(filtro: ReporteActividadFiltro): Observable<ReporteActividadResult> {
    const params = this.buildParams(filtro);
    return this.api.get<ReporteActividadResult>('/Reportes/actividad', params);
  }

  exportarActividadExcel(filtro: ReporteActividadFiltro) {
    this.api.download('/Export/actividad/excel', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'actividad.xlsx'));
  }

  exportarActividadPdf(filtro: ReporteActividadFiltro) {
    this.api.download('/Export/actividad/pdf', this.buildParams(filtro)).subscribe(b => this.triggerDownload(b, 'actividad.pdf'));
  }
}

// Fase 4 Interfaces
export interface ReporteUsuariosFiltro {
  tipo?: string;
  nombre?: string;
  conPenalizaciones?: boolean;
  pagina?: number;
  tamanoPagina?: number;
  ordenarPor?: string;
  descendente?: boolean;
}

export interface ReporteUsuarioMetricas {
  totalUsuarios: number;
  estudiantes: number;
  profesores: number;
  externos: number;
  conPenalizacionesActivas: number;
}

export interface ReporteUsuarioItem {
  id: number;
  nombreCompleto: string;
  cedula: string;
  tipo: string;
  totalPrestamos: number;
  totalVentas: number;
  tienePenalizacionesActivas: boolean;
}

export interface ReporteUsuarioResult {
  metricas: ReporteUsuarioMetricas;
  datos: PaginadoDto<ReporteUsuarioItem>;
}

export interface ReporteActividadFiltro {
  fechaInicio?: string;
  fechaFin?: string;
  tipoMovimiento?: string;
  pagina?: number;
  tamanoPagina?: number;
}

export interface ReporteActividadMetricas {
  totalMovimientos: number;
  entradas: number;
  salidas: number;
  devoluciones: number;
}

export interface ReporteActividadItem {
  idReferencia: string;
  fecha: string;
  tipoMovimiento: string;
  descripcion: string;
  usuario: string;
  origen: string;
}

export interface ReporteActividadResult {
  metricas: ReporteActividadMetricas;
  datos: PaginadoDto<ReporteActividadItem>;
}
