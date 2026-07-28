import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { LucideAngularModule, ShoppingCart, PackagePlus, DollarSign, User, BookOpen, Save, Store, Hash } from 'lucide-angular';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule, NgSelectModule],
  templateUrl: './ventas.html'
})
export class Ventas implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private auth = inject(AuthService);

  activeTab = signal<'venta' | 'compra'>('venta');
  
  libros = signal<any[]>([]);
  visitantes = signal<any[]>([]);
  
  isSavingVenta = signal(false);
  isSavingCompra = signal(false);

  readonly ShoppingCart = ShoppingCart;
  readonly PackagePlus = PackagePlus;
  readonly DollarSign = DollarSign;
  readonly User = User;
  readonly BookOpen = BookOpen;
  readonly Save = Save;
  readonly Store = Store;
  readonly Hash = Hash;

  ventaForm = this.fb.group({
    libroId: [null, Validators.required],
    visitanteId: [null, Validators.required],
    precioUnitario: [0, [Validators.required, Validators.min(0.01)]],
    cantidad: [1, [Validators.required, Validators.min(1)]]
  });

  compraForm = this.fb.group({
    visitanteId: [null, Validators.required], 
    motivo: ['Compra de libros para inventario', Validators.required]
  });

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.api.get<any>('/Libros').subscribe(res => {
      if (res.success) this.libros.set(res.data);
    });
    this.api.get<any>('/Visitantes').subscribe(res => {
      if (res.success) this.visitantes.set(res.data);
    });

    // Auto-fill price when a book is selected
    this.ventaForm.get('libroId')?.valueChanges.subscribe(selectedId => {
      if (selectedId) {
        const book = this.libros().find(l => l.id === selectedId);
        if (book && book.precio !== undefined) {
          this.ventaForm.patchValue({ precioUnitario: book.precio });
        }
      } else {
        this.ventaForm.patchValue({ precioUnitario: 0 });
      }
    });
  }

  setTab(tab: 'venta' | 'compra') {
    this.activeTab.set(tab);
  }

  registrarVenta() {
    if (this.ventaForm.invalid) return;
    this.isSavingVenta.set(true);
    const data = this.ventaForm.value;
    
    // Obtener ID del usuario logueado
    let currentUserId = 0;
    this.auth.currentUser$.subscribe(u => currentUserId = u?.id).unsubscribe();

    const payload = {
      visitanteId: Number(data.visitanteId),
      descuento: 0,
      detalles: [
        {
          libroId: Number(data.libroId),
          cantidad: data.cantidad
        }
      ]
    };

    this.api.post<any>('/Ventas', payload).subscribe({
      next: (res) => {
        this.isSavingVenta.set(false);
        if (res.success) {
          this.ventaForm.reset({ cantidad: 1, precioUnitario: 0 });
        }
      },
      error: (err) => {
        this.isSavingVenta.set(false);
        alert(err.error?.message || 'Error al registrar la venta');
      }
    });
  }

  registrarCompra() {
    if (this.compraForm.invalid) return;
    this.isSavingCompra.set(true);
    const data = this.compraForm.value;

    const payload = {
      visitanteId: Number(data.visitanteId),
      motivo: data.motivo
    };

    // Esto asume que registrar una Entrada al sistema (API/Entradas) es el análogo a admitir la compra/ingreso.
    // Si hay un endpoint específico para compras a proveedores, debería ir aquí.
    this.api.post<any>('/Entradas', payload).subscribe({
      next: (res) => {
        this.isSavingCompra.set(false);
        if (res.success) {
          this.compraForm.reset({ motivo: 'Compra de libros para inventario' });
        }
      },
      error: (err) => {
        this.isSavingCompra.set(false);
        alert(err.error?.message || 'Error al registrar');
      }
    });
  }
}
