import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PenalizacionService {
  private api = inject(ApiService);
  private readonly PATH = '/Penalizaciones';

  obtenerTodas(): Observable<any[]> {
    return this.api.get<any[]>(this.PATH);
  }

  obtenerPorVisitante(visitanteId: number): Observable<any[]> {
    return this.api.get<any[]>(`${this.PATH}/visitante/${visitanteId}`);
  }

  crear(data: any): Observable<any> {
    return this.api.post(this.PATH, data);
  }

  resolver(id: number, justificacion: string): Observable<any> {
    return this.api.post(`${this.PATH}/${id}/resolver`, { justificacion });
  }

  cancelar(id: number, justificacion: string): Observable<any> {
    return this.api.post(`${this.PATH}/${id}/cancelar`, { justificacion });
  }
}
