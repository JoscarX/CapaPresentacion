import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    usuario: any;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private api = inject(ApiService);
  private tokenKey = 'sigebi_token';
  
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    this.checkToken();
  }

  login(cedula: string, password: string): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('/auth/login', { cedula, password }).pipe(
      tap(response => {
        if (response.success && response.data?.token) {
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(this.tokenKey, response.data.token);
          }
          this.currentUserSubject.next(response.data.usuario);
        }
      })
    );
  }

  logout(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.tokenKey);
    }
    this.currentUserSubject.next(null);
  }

  getToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  private checkToken() {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    const token = this.getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.currentUserSubject.next({
          id: payload.sub,
          nombre: payload.name,
          cedula: payload.nameid,
          rol: payload.role
        });
      } catch (e) {
        this.logout();
      }
    }
  }
}
