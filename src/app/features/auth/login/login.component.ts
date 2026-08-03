import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, LogIn, Lock, Mail, ArrowRight, User, CreditCard } from 'lucide-angular';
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
            <p class="text-text-muted">{{ isRegistering ? 'Crea una cuenta para acceder.' : 'Bienvenido de nuevo, ingresa tus credenciales.' }}</p>
          </div>

          <!-- Error/Success message display -->
          <div *ngIf="errorMessage" class="mb-6 p-4 bg-danger-color/10 border border-danger-color/20 text-danger-color rounded-xl text-sm text-center font-medium">
            {{ errorMessage }}
          </div>
          <div *ngIf="successMessage" class="mb-6 p-4 bg-success-color/10 border border-success-color/20 text-success-color rounded-xl text-sm text-center font-medium">
            {{ successMessage }}
          </div>

          <!-- Login Form -->
          <form *ngIf="!isRegistering" [formGroup]="loginForm" (ngSubmit)="onSubmitLogin()" class="space-y-6">
            <div class="space-y-1">
              <label class="text-sm font-semibold text-text-main ml-1">Cédula</label>
              <div class="relative flex items-center">
                <lucide-icon name="mail" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"></lucide-icon>
                <input type="text" formControlName="email" placeholder="Cédula de identidad" 
                       class="w-full bg-bg-color border border-border-color rounded-xl py-3 pl-12 pr-4 text-text-main focus:outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-light transition-all" />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-sm font-semibold text-text-main ml-1">Contraseña</label>
              <div class="relative flex items-center">
                <lucide-icon name="lock" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"></lucide-icon>
                <input type="password" formControlName="password" placeholder="••••••••" 
                       class="w-full bg-bg-color border border-border-color rounded-xl py-3 pl-12 pr-4 text-text-main focus:outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-light transition-all" />
              </div>
            </div>

            <div class="flex items-center justify-between text-sm">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" class="rounded border-border-color text-brand-blue focus:ring-brand-blue" />
                <span class="text-text-muted">Recordarme</span>
              </label>
              <button type="button" (click)="toggleRegister()" class="text-brand-blue font-medium hover:text-brand-hover transition-colors">Crear cuenta</button>
            </div>

            <button type="submit" [disabled]="loginForm.invalid || isLoading" 
                    class="w-full flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-dark text-white rounded-xl py-3.5 font-medium transition-all hover:shadow-lg hover:shadow-brand-blue/30 disabled:opacity-50 disabled:cursor-not-allowed">
              <span *ngIf="!isLoading">Iniciar Sesión</span>
              <span *ngIf="isLoading">Cargando...</span>
              <lucide-icon *ngIf="!isLoading" name="arrow-right" [size]="18"></lucide-icon>
            </button>
          </form>

          <!-- Register Form -->
          <form *ngIf="isRegistering" [formGroup]="registerForm" (ngSubmit)="onSubmitRegister()" class="space-y-6">
            <div class="space-y-1">
              <label class="text-sm font-semibold text-text-main ml-1">Nombre Completo</label>
              <div class="relative flex items-center">
                <lucide-icon name="user" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"></lucide-icon>
                <input type="text" formControlName="nombre" placeholder="Nombre Completo" 
                       class="w-full bg-bg-color border border-border-color rounded-xl py-3 pl-12 pr-4 text-text-main focus:outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-light transition-all" />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-sm font-semibold text-text-main ml-1">Cédula</label>
              <div class="relative flex items-center">
                <lucide-icon name="credit-card" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"></lucide-icon>
                <input type="text" formControlName="cedula" placeholder="Cédula de identidad" 
                       class="w-full bg-bg-color border border-border-color rounded-xl py-3 pl-12 pr-4 text-text-main focus:outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-light transition-all" />
              </div>
            </div>

            <div class="space-y-1">
              <label class="text-sm font-semibold text-text-main ml-1">Contraseña</label>
              <div class="relative flex items-center">
                <lucide-icon name="lock" [size]="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"></lucide-icon>
                <input type="password" formControlName="password" placeholder="••••••••" 
                       class="w-full bg-bg-color border border-border-color rounded-xl py-3 pl-12 pr-4 text-text-main focus:outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-light transition-all" />
              </div>
            </div>

            <div class="flex items-center justify-end text-sm">
              <button type="button" (click)="toggleRegister()" class="text-brand-blue font-medium hover:text-brand-hover transition-colors">¿Ya tienes cuenta? Inicia sesión</button>
            </div>

            <button type="submit" [disabled]="registerForm.invalid || isLoading" 
                    class="w-full flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-dark text-white rounded-xl py-3.5 font-medium transition-all hover:shadow-lg hover:shadow-brand-blue/30 disabled:opacity-50 disabled:cursor-not-allowed">
              <span *ngIf="!isLoading">Registrarse</span>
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
            <p class="text-gray-200 text-lg">El sistema definitivo de bibliotecas </p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  loginForm: FormGroup;
  registerForm: FormGroup;
  isLoading = false;
  isRegistering = false;
  errorMessage = '';
  successMessage = '';
  
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly ArrowRight = ArrowRight;
  readonly User = User;
  readonly CreditCard = CreditCard;

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', Validators.required],
      password: ['', Validators.required]
    });

    this.registerForm = this.fb.group({
      nombre: ['', Validators.required],
      cedula: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  toggleRegister() {
    this.isRegistering = !this.isRegistering;
    this.errorMessage = '';
    this.successMessage = '';
    this.loginForm.reset();
    this.registerForm.reset();
  }

  onSubmitLogin() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';
      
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

  onSubmitRegister() {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';
      
      const { nombre, cedula, password } = this.registerForm.value;
      
      this.authService.register(nombre, cedula, password).subscribe({
        next: (res) => {
          this.isLoading = false;
          if (res.success || res.value) { // depend de cómo viene el result de .NET Result Pattern
            this.successMessage = 'Cuenta creada exitosamente. Ahora puedes iniciar sesión.';
            this.isRegistering = false;
            this.loginForm.patchValue({ email: cedula, password: password });
          } else {
            this.errorMessage = res.message || 'Error al crear la cuenta.';
          }
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = err.error?.message || 'Error al crear la cuenta. Verifica los datos e intenta nuevamente.';
        }
      });
    }
  }
}
