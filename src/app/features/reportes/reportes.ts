import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { LucideAngularModule, PieChart, Package, AlertTriangle, ArrowRight, Activity, Calendar, User, Search, CheckCircle } from 'lucide-angular';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './reportes.html'
})
export class Reportes implements OnInit {
  private api = inject(ApiService);
  
  readonly PieChart = PieChart;
  readonly Package = Package;
  readonly AlertTriangle = AlertTriangle;
  readonly ArrowRight = ArrowRight;
  readonly Activity = Activity;
  readonly Calendar = Calendar;
  readonly User = User;
  readonly Search = Search;
  readonly CheckCircle = CheckCircle;

  inventario = signal<any>({});
  prestamosVencidos = signal<any[]>([]);
  
  isLoading = signal(true);
  activeTab = signal<'inventario' | 'vencidos'>('inventario');

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.isLoading.set(true);
    
    // Cargar Inventario
    this.api.get<any>('/Reportes/estado-inventario').subscribe({
      next: (res) => {
        if (res.success) this.inventario.set(res.data);
      }
    });

    // Cargar Vencidos
    this.api.get<any>('/Reportes/prestamos-vencidos').subscribe({
      next: (res) => {
        if (res.success) this.prestamosVencidos.set(res.data);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }
}
