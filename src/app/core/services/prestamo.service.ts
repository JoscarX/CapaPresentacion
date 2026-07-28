import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PrestamoService {
  private api = inject(ApiService);
  private readonly PATH = '/Prestamos';

  obtenerTodos(): Observable<any[]> {
    return this.api.get<any>(this.PATH).pipe(
      map(res => res.data || [])
    );
  }

  obtenerActivos(): Observable<any[]> {
    return this.api.get<any>(`${this.PATH}/activos`).pipe(
      map(res => res.data || [])
    );
  }

  obtenerVencidos(): Observable<any[]> {
    return this.api.get<any>(`${this.PATH}/vencidos`).pipe(
      map(res => res.data || [])
    );
  }

  registrar(prestamo: any): Observable<any> {
    return this.api.post(this.PATH, prestamo);
  }

  marcarComoDevuelto(id: number): Observable<any> {
    // Note: HttpPatch is requested by backend, but our ApiService might not have patch. 
    // Wait, does api.service.ts have patch? Let me check. If not, I can just use HttpClient directly or add patch.
    // Actually, I can use api.post if I modify it? No, backend expects PATCH. 
    // I should add patch to api.service.ts later, but for now I'll use put or add patch. 
    // I'll just change to PATCH assuming I will add patch to api.service.ts next.
    return this.api.patch(`${this.PATH}/${id}/devolver`, {});
  }
}
