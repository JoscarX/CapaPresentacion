import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class VisitanteService {
  private api = inject(ApiService);
  private readonly PATH = '/Visitantes';

  obtenerTodos(page: number = 1, size: number = 20): Observable<any> {
    return this.api.get<any>(`${this.PATH}?pageNumber=${page}&pageSize=${size}`).pipe(
      map(res => ({ items: res.data || [] }))
    );
  }

  registrar(visitante: any): Observable<any> {
    return this.api.post(this.PATH, visitante);
  }

  actualizar(id: string, visitante: any): Observable<any> {
    return this.api.put(`${this.PATH}/${id}`, visitante);
  }

  eliminar(id: string | number): Observable<any> {
    return this.api.delete(`${this.PATH}/${id}`);
  }
}
