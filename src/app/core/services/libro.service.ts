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

export interface LibroCatalogoLectorDto {
  grupoCatalogoId: string;
  titulo: string;
  portadaBase64: string;
  autores: string[];
  tieneMultiplesAutores: boolean;
  cantidadEdiciones: number;
  cantidadDisponible: number;
  precioMinimo: number;
  precioMaximo: number;
  tieneMultiplesPrecios: boolean;
  isbn?: string;
}

export interface EdicionLectorDto {
  id: number;
  isbn?: string;
  autor: string;
  editorial: string;
  precio: number;
  cantidadDisponible: number;
  portadaBase64: string;
}

export interface LibroCatalogoAdminDto {
  grupoCatalogoId: string;
  titulo: string;
  portadaBase64: string;
  autores: string[];
  tieneMultiplesAutores: boolean;
  cantidadEdiciones: number;
  cantidadTotalEjemplares: number;
  cantidadDisponible: number;
  cantidadPrestada: number;
  cantidadFueraDeServicio: number;
}

export interface EdicionAdminDto {
  id: number;
  isbn?: string;
  autor: string;
  editorial: string;
  precio: number;
  cantidadTotalEjemplares: number;
  cantidadDisponible: number;
  cantidadPrestada: number;
  cantidadFueraDeServicio: number;
  portadaBase64: string;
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

  obtenerCatalogoLector(page: number = 1, size: number = 20, searchTerm: string = ''): Observable<PaginatedList<LibroCatalogoLectorDto>> {
    const searchParam = searchTerm ? `&searchTerm=${encodeURIComponent(searchTerm)}` : '';
    return this.api.get<any>(`${this.PATH}/catalogo-lector?pageNumber=${page}&pageSize=${size}${searchParam}`).pipe(
      map(res => res.data)
    );
  }

  obtenerEdicionesDeGrupo(grupoCatalogoId: string): Observable<EdicionLectorDto[]> {
    return this.api.get<any>(`${this.PATH}/catalogo-lector/${encodeURIComponent(grupoCatalogoId)}/ediciones-disponibles`).pipe(
      map(res => res.data)
    );
  }

  obtenerCatalogoAdmin(page: number = 1, size: number = 20, searchTerm: string = ''): Observable<PaginatedList<LibroCatalogoAdminDto>> {
    const searchParam = searchTerm ? `&searchTerm=${encodeURIComponent(searchTerm)}` : '';
    return this.api.get<any>(`${this.PATH}/catalogo-admin?pageNumber=${page}&pageSize=${size}${searchParam}`).pipe(
      map(res => res.data)
    );
  }

  obtenerEdicionesDeGrupoAdmin(grupoCatalogoId: string): Observable<EdicionAdminDto[]> {
    return this.api.get<any>(`${this.PATH}/catalogo-admin/${encodeURIComponent(grupoCatalogoId)}/ediciones-admin`).pipe(
      map(res => res.data)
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

  obtenerPorIsbn(isbn: string): Observable<LibroResponseDto> {
    return this.api.get<any>(`${this.PATH}/isbn/${isbn}`).pipe(map(res => res.data));
  }

  agregarExistencias(id: number, data: { cantidad: number }): Observable<any> {
    return this.api.patch(`${this.PATH}/${id}/existencias`, data);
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
