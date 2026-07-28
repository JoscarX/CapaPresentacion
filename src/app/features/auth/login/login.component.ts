import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, LogIn, Lock, Mail, ArrowRight } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="min-h-screen flex">
      <!-- Left Form Side -->
      <div class="w-full lg:w-1/2 flex items-center justify-center p-8 bg-surface-color relative overflow-hidden">
        
        <!-- Abstract gradient shapes -->
        <div class="absolute -top-32 -left-32 w-96 h-96 bg-brand-blue opacity-[0.04] rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute bottom-10 -right-10 w-72 h-72 bg-brand-cyan opacity-[0.04] rounded-full blur-3xl pointer-events-none"></div>

        <div class="w-full max-w-md relative z-10">
          <div class="mb-10 text-center">
            <h1 class="text-4xl font-extrabold font-outfit text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-cyan tracking-tight mb-2">
              SIGEBI
            </h1>
            <p class="text-text-muted">Bienvenido de nuevo, ingresa tus credenciales.</p>
          </div>

          <!-- Error message display -->
          <div *ngIf="errorMessage" class="mb-6 p-4 bg-danger-color/10 border border-danger-color/20 text-danger-color rounded-xl text-sm text-center font-medium">
            {{ errorMessage }}
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-6">
            <div class="space-y-1">
              <label class="text-sm font-semibold text-text-main ml-1">Cédula</label>
              <div class="relative flex items-center">
                <lucide-icon name="mail" [size]="18" class="absolute left-4 text-text-muted"></lucide-icon>
                <input type="text" formControlName="email" placeholder="Cédula de identidad" 
                       class="w-full bg-bg-color border border-border-color rounded-xl py-3 pl-12 pr-4 text-text-main focus:outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-light transition-all" />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-sm font-semibold text-text-main ml-1">Contraseña</label>
              <div class="relative flex items-center">
                <lucide-icon name="lock" [size]="18" class="absolute left-4 text-text-muted"></lucide-icon>
                <input type="password" formControlName="password" placeholder="••••••••" 
                       class="w-full bg-bg-color border border-border-color rounded-xl py-3 pl-12 pr-4 text-text-main focus:outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-light transition-all" />
              </div>
            </div>

            <div class="flex items-center justify-between text-sm">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" class="rounded border-border-color text-brand-blue focus:ring-brand-blue" />
                <span class="text-text-muted">Recordarme</span>
              </label>
              <a href="#" class="text-brand-blue font-medium hover:text-brand-hover transition-colors">¿Olvidaste tu contraseña?</a>
            </div>

            <button type="submit" [disabled]="loginForm.invalid || isLoading" 
                    class="w-full flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-dark text-white rounded-xl py-3.5 font-medium transition-all hover:shadow-lg hover:shadow-brand-blue/30 disabled:opacity-50 disabled:cursor-not-allowed">
              <span *ngIf="!isLoading">Iniciar Sesión</span>
              <span *ngIf="isLoading">Cargando...</span>
              <lucide-icon *ngIf="!isLoading" name="arrow-right" [size]="18"></lucide-icon>
            </button>
          </form>
        </div>
      </div>

      <!-- Right Image Side -->
      <div class="hidden lg:block lg:w-1/2 relative bg-brand-dark">
        <div class="absolute inset-0 bg-gradient-to-t from-brand-dark/90 to-transparent z-10"></div>
        <img src="assets/images/login-bg.jpg" alt="Library Background" class="absolute inset-0 w-full h-full object-cover" />
        
        <div class="absolute bottom-16 left-16 right-16 z-20 text-white">
          <div class="glass p-8 rounded-2xl">
            <h2 class="text-3xl font-outfit font-bold mb-4">Gestión Bibliotecaria Enterprise</h2>
            <p class="text-gray-200 text-lg">El sistema definitivo para el control de inventario, préstamos y penalizaciones. Totalmente impulsado por Clean Architecture y Angular.</p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly ArrowRight = ArrowRight;

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const { email, password } = this.loginForm.value;
      
      this.authService.login(email, password).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.success) {
            this.router.navigate(['/dashboard']);
          } else {
            this.errorMessage = res.message || 'Error al iniciar sesión';
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = err.error?.message || 'Error de conexión con el servidor.';
        }
      });
    }
  }
}
