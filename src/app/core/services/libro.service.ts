import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface LibroResponseDto {
  id: number;
  nombre: string;
  sinopsis?: string;
  paginas: number;
  cantidadDisponible: number;
  precio: number;
  isbn?: string;
  portadaBase64?: string;
  autor: any;
  editorial: any;
  categorias: any[];
}

export interface PaginatedList<T> {
  items: T[];
  pageNumber: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class LibroService {
  private api = inject(ApiService);
  private readonly PATH = '/Libros';

  obtenerTodos(page: number = 1, size: number = 20): Observable<PaginatedList<LibroResponseDto>> {
    // The backend returns an ApiResponse<IEnumerable<LibroResponseDto>>
    return this.api.get<any>(`${this.PATH}?pageNumber=${page}&pageSize=${size}`).pipe(
      map(res => {
        const items = res.data || [];
        return {
          items: items,
          pageNumber: page,
          totalPages: 1,
          totalCount: items.length,
          hasPreviousPage: false,
          hasNextPage: false
        } as PaginatedList<LibroResponseDto>;
      })
    );
  }

  obtenerPorId(id: number): Observable<LibroResponseDto> {
    return this.api.get<any>(`${this.PATH}/${id}`).pipe(map(res => res.data));
  }

  crear(libro: any): Observable<any> {
    return this.api.post(this.PATH, libro);
  }

  actualizar(id: number, libro: any): Observable<any> {
    return this.api.put(`${this.PATH}/${id}`, libro);
  }

  eliminar(id: number): Observable<any> {
    return this.api.delete(`${this.PATH}/${id}`);
  }

  // --- Auxiliares para Selectores ---
  obtenerAutores(): Observable<any> {
    return this.api.get<any>('/Autores?pageSize=100').pipe(
      map(res => ({ items: res.data || [] }))
    );
  }

  obtenerCategorias(): Observable<any> {
    return this.api.get<any>('/Categorias?pageSize=100').pipe(
      map(res => ({ items: res.data || [] }))
    );
  }

  obtenerEditoriales(): Observable<any> {
    return this.api.get<any>('/Editoriales?pageSize=100').pipe(
      map(res => ({ items: res.data || [] }))
    );
  }

  crearAutor(nombre: string): Observable<any> {
    return this.api.post('/Autores', { nombre }).pipe(map((res: any) => res.data));
  }

  crearEditorial(nombre: string): Observable<any> {
    return this.api.post('/Editoriales', { nombre }).pipe(map((res: any) => res.data));
  }

  crearCategoria(nombre: string): Observable<any> {
    return this.api.post('/Categorias', { nombre }).pipe(map((res: any) => res.data));
  }
}
