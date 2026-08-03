import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';

export interface Solicitud {
  id: number;
  visitanteId: number;
  visitanteNombre: string;
  libroId: number;
  libroTitulo: string;
  tipo: string;
  estado: string;
  diasSolicitados?: number;
  montoCalculado: number;
  fechaCreacion: string;
  fechaAprobacionRechazo?: string;
  fechaPago?: string;
}

export interface CrearSolicitud {
  visitanteId: number;
  libroId?: number;
  grupoCatalogoId?: string;
  tipo: number; // 1 = Prestamo, 2 = Compra
  diasSolicitados?: number;
}

@Injectable({
  providedIn: 'root'
})
export class SolicitudService {
  private api = inject(ApiService);
  private basePath = '/solicitudes';

  getPendientes(): Observable<Solicitud[]> {
    return this.api.get<any>(`${this.basePath}/pendientes`).pipe(
      map(res => res.data || [])
    );
  }

  getPorVisitante(visitanteId: number): Observable<Solicitud[]> {
    return this.api.get<any>(`${this.basePath}/visitante/${visitanteId}`).pipe(
      map(res => res.data || [])
    );
  }

  crear(dto: CrearSolicitud): Observable<Solicitud> {
    return this.api.post<any>(this.basePath, dto).pipe(
      map(res => res.data)
    );
  }

  aprobar(id: number): Observable<any> {
    return this.api.patch(`${this.basePath}/${id}/aprobar`);
  }

  rechazar(id: number, motivo: string): Observable<any> {
    return this.api.patch(`${this.basePath}/${id}/rechazar`, { motivo });
  }

  pagar(id: number): Observable<any> {
    return this.api.post(`${this.basePath}/${id}/pagar`);
  }

  cancelar(id: number): Observable<any> {
    return this.api.patch(`${this.basePath}/${id}/cancelar`);
  }
}
