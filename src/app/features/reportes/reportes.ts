import { Component, inject, OnInit, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  LucideAngularModule, PieChart, Package, AlertTriangle, ArrowRight, 
  Activity, Calendar, User, Search, CheckCircle, Download, Filter, FileSpreadsheet, FileText, ChevronLeft, ChevronRight, LayoutList, Layers, HelpCircle, DollarSign, XOctagon
} from 'lucide-angular';
import { 
  ReportesService, 
  ReporteInventarioFiltro, ReportePrestamoFiltro, ReporteSolicitudFiltro, ReporteVentaFiltro, ReporteSancionFiltro,
  ReporteInventarioResult, ReportePrestamoResult, ReporteSolicitudResult, ReporteVentaResult, ReporteSancionResult, ReporteUsuarioResult, ReporteActividadResult,
  ReporteUsuariosFiltro, ReporteActividadFiltro
} from '../../core/services/reportes.service';

type TabType = 'inventario' | 'prestamos' | 'solicitudes' | 'ventas' | 'sanciones' | 'usuarios' | 'actividad';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './reportes.html',
  styleUrls: ['./reportes.scss']
})
export class Reportes implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private reportesService = inject(ReportesService);
  
  readonly Icons = {
    PieChart, Package, AlertTriangle, ArrowRight, Activity, Calendar, 
    User, Search, CheckCircle, Download, Filter, FileSpreadsheet, FileText, ChevronLeft, ChevronRight, LayoutList, Layers, HelpCircle, DollarSign, XOctagon
  };

  activeTab = signal<TabType>('inventario');
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Inventario State
  inventarioData = signal<ReporteInventarioResult | null>(null);
  filtroInventario = signal<ReporteInventarioFiltro>({
    pagina: 1, tamanoPagina: 20, vistaAgrupada: 'edicion', ordenarPor: 'titulo', descendente: false
  });

  // Préstamos State
  prestamosData = signal<ReportePrestamoResult | null>(null);
  filtroPrestamos = signal<ReportePrestamoFiltro>({
    pagina: 1, tamanoPagina: 20, estado: '', ordenarPor: 'fecha', descendente: true
  });

  // Solicitudes State
  solicitudesData = signal<ReporteSolicitudResult | null>(null);
  filtroSolicitudes = signal<ReporteSolicitudFiltro>({
    pagina: 1, tamanoPagina: 20, estado: '', ordenarPor: 'fecha', descendente: true
  });

  // Ventas State
  ventasData = signal<ReporteVentaResult | null>(null);
  filtroVentas = signal<ReporteVentaFiltro>({
    pagina: 1, tamanoPagina: 20, ordenarPor: 'fecha', descendente: true
  });

  // Sanciones State
  sancionesData = signal<ReporteSancionResult | null>(null);
  filtroSanciones = signal<ReporteSancionFiltro>({
    pagina: 1, tamanoPagina: 20, estado: '', ordenarPor: 'fecha', descendente: true
  });

  // Usuarios State
  usuariosData = signal<ReporteUsuarioResult | null>(null);
  filtroUsuarios = signal<ReporteUsuariosFiltro>({
    pagina: 1, tamanoPagina: 20, tipo: '', ordenarPor: 'nombre', descendente: false
  });

  // Actividad State
  actividadData = signal<ReporteActividadResult | null>(null);
  filtroActividad = signal<ReporteActividadFiltro>({
    pagina: 1, tamanoPagina: 20, tipoMovimiento: ''
  });

  constructor() {
    effect(() => {
      const tab = this.activeTab();
      switch (tab) {
        case 'inventario': this.cargarInventario(); break;
        case 'prestamos': this.cargarPrestamos(); break;
        case 'solicitudes': this.cargarSolicitudes(); break;
        case 'ventas': this.cargarVentas(); break;
        case 'sanciones': this.cargarSanciones(); break;
        case 'usuarios': this.cargarUsuarios(); break;
        case 'actividad': this.cargarActividad(); break;
      }
      this.updateQueryParams();
    }, { allowSignalWrites: true });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        const tab = params['tab'] as TabType;
        if (['inventario', 'prestamos', 'solicitudes', 'ventas', 'sanciones', 'usuarios', 'actividad'].includes(tab)) {
          this.activeTab.set(tab);
        }
      }
      if (params['pagina']) {
        const page = parseInt(params['pagina']);
        switch (this.activeTab()) {
          case 'inventario': this.filtroInventario.update(f => ({ ...f, pagina: page })); break;
          case 'prestamos': this.filtroPrestamos.update(f => ({ ...f, pagina: page })); break;
          case 'solicitudes': this.filtroSolicitudes.update(f => ({ ...f, pagina: page })); break;
          case 'ventas': this.filtroVentas.update(f => ({ ...f, pagina: page })); break;
          case 'sanciones': this.filtroSanciones.update(f => ({ ...f, pagina: page })); break;
          case 'usuarios': this.filtroUsuarios.update(f => ({ ...f, pagina: page })); break;
          case 'actividad': this.filtroActividad.update(f => ({ ...f, pagina: page })); break;
        }
      }
    });
  }

  private updateQueryParams() {
    const tab = this.activeTab();
    const queryParams: any = { tab };
    let page = 1;
    switch (tab) {
      case 'inventario': page = this.filtroInventario().pagina || 1; break;
      case 'prestamos': page = this.filtroPrestamos().pagina || 1; break;
      case 'solicitudes': page = this.filtroSolicitudes().pagina || 1; break;
      case 'ventas': page = this.filtroVentas().pagina || 1; break;
      case 'sanciones': page = this.filtroSanciones().pagina || 1; break;
      case 'usuarios': page = this.filtroUsuarios().pagina || 1; break;
      case 'actividad': page = this.filtroActividad().pagina || 1; break;
    }
    if (page > 1) queryParams.pagina = page;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'replace'
    });
  }

  setTab(tab: TabType) {
    this.activeTab.set(tab);
    switch (tab) {
      case 'inventario': this.filtroInventario.update(f => ({ ...f, pagina: 1 })); break;
      case 'prestamos': this.filtroPrestamos.update(f => ({ ...f, pagina: 1 })); break;
      case 'solicitudes': this.filtroSolicitudes.update(f => ({ ...f, pagina: 1 })); break;
      case 'ventas': this.filtroVentas.update(f => ({ ...f, pagina: 1 })); break;
      case 'sanciones': this.filtroSanciones.update(f => ({ ...f, pagina: 1 })); break;
      case 'usuarios': this.filtroUsuarios.update(f => ({ ...f, pagina: 1 })); break;
      case 'actividad': this.filtroActividad.update(f => ({ ...f, pagina: 1 })); break;
    }
  }

  cargarInventario() {
    this.isLoading.set(true); this.error.set(null);
    this.reportesService.obtenerInventario(this.filtroInventario()).subscribe({
      next: (res) => { this.inventarioData.set(res); this.isLoading.set(false); },
      error: () => { this.error.set('Error al cargar reporte de inventario.'); this.isLoading.set(false); }
    });
  }

  cargarPrestamos() {
    this.isLoading.set(true); this.error.set(null);
    this.reportesService.obtenerPrestamos(this.filtroPrestamos()).subscribe({
      next: (res) => { this.prestamosData.set(res); this.isLoading.set(false); },
      error: () => { this.error.set('Error al cargar reporte de préstamos.'); this.isLoading.set(false); }
    });
  }

  cargarSolicitudes() {
    this.isLoading.set(true); this.error.set(null);
    this.reportesService.obtenerSolicitudes(this.filtroSolicitudes()).subscribe({
      next: (res) => { this.solicitudesData.set(res); this.isLoading.set(false); },
      error: () => { this.error.set('Error al cargar reporte de solicitudes.'); this.isLoading.set(false); }
    });
  }

  cargarVentas() {
    this.isLoading.set(true); this.error.set(null);
    this.reportesService.obtenerVentas(this.filtroVentas()).subscribe({
      next: (res) => { this.ventasData.set(res); this.isLoading.set(false); },
      error: () => { this.error.set('Error al cargar reporte de ventas.'); this.isLoading.set(false); }
    });
  }

  cargarSanciones() {
    this.isLoading.set(true); this.error.set(null);
    this.reportesService.obtenerSanciones(this.filtroSanciones()).subscribe({
      next: (res) => { this.sancionesData.set(res); this.isLoading.set(false); },
      error: () => { this.error.set('Error al cargar reporte de sanciones.'); this.isLoading.set(false); }
    });
  }

  cargarUsuarios() {
    this.isLoading.set(true); this.error.set(null);
    this.reportesService.obtenerUsuarios(this.filtroUsuarios()).subscribe({
      next: (res) => { this.usuariosData.set(res); this.isLoading.set(false); },
      error: () => { this.error.set('Error al cargar reporte de usuarios.'); this.isLoading.set(false); }
    });
  }

  cargarActividad() {
    this.isLoading.set(true); this.error.set(null);
    this.reportesService.obtenerActividad(this.filtroActividad()).subscribe({
      next: (res) => { this.actividadData.set(res); this.isLoading.set(false); },
      error: () => { this.error.set('Error al cargar reporte de actividad.'); this.isLoading.set(false); }
    });
  }

  cambiarPagina(delta: number) {
    switch (this.activeTab()) {
      case 'inventario': this.filtroInventario.update(f => ({ ...f, pagina: (f.pagina || 1) + delta })); break;
      case 'prestamos': this.filtroPrestamos.update(f => ({ ...f, pagina: (f.pagina || 1) + delta })); break;
      case 'solicitudes': this.filtroSolicitudes.update(f => ({ ...f, pagina: (f.pagina || 1) + delta })); break;
      case 'ventas': this.filtroVentas.update(f => ({ ...f, pagina: (f.pagina || 1) + delta })); break;
      case 'sanciones': this.filtroSanciones.update(f => ({ ...f, pagina: (f.pagina || 1) + delta })); break;
      case 'usuarios': this.filtroUsuarios.update(f => ({ ...f, pagina: (f.pagina || 1) + delta })); break;
      case 'actividad': this.filtroActividad.update(f => ({ ...f, pagina: (f.pagina || 1) + delta })); break;
    }
  }

  aplicarFiltro() {
    switch (this.activeTab()) {
      case 'inventario': this.filtroInventario.update(f => ({ ...f, pagina: 1 })); break;
      case 'prestamos': this.filtroPrestamos.update(f => ({ ...f, pagina: 1 })); break;
      case 'solicitudes': this.filtroSolicitudes.update(f => ({ ...f, pagina: 1 })); break;
      case 'ventas': this.filtroVentas.update(f => ({ ...f, pagina: 1 })); break;
      case 'sanciones': this.filtroSanciones.update(f => ({ ...f, pagina: 1 })); break;
      case 'usuarios': this.filtroUsuarios.update(f => ({ ...f, pagina: 1 })); break;
      case 'actividad': this.filtroActividad.update(f => ({ ...f, pagina: 1 })); break;
    }
  }
  
  toggleVistaInventario(vista: 'obra' | 'edicion') {
    this.filtroInventario.update(f => ({ ...f, vistaAgrupada: vista, pagina: 1 }));
  }

  exportar(formato: 'excel' | 'pdf') {
    const tab = this.activeTab();
    if (formato === 'excel') {
      switch (tab) {
        case 'inventario': this.reportesService.exportarInventarioExcel(this.filtroInventario()); break;
        case 'prestamos': this.reportesService.exportarPrestamosExcel(this.filtroPrestamos()); break;
        case 'solicitudes': this.reportesService.exportarSolicitudesExcel(this.filtroSolicitudes()); break;
        case 'ventas': this.reportesService.exportarVentasExcel(this.filtroVentas()); break;
        case 'sanciones': this.reportesService.exportarSancionesExcel(this.filtroSanciones()); break;
        case 'usuarios': this.reportesService.exportarUsuariosExcel(this.filtroUsuarios()); break;
        case 'actividad': this.reportesService.exportarActividadExcel(this.filtroActividad()); break;
      }
    } else {
      switch (tab) {
        case 'inventario': this.reportesService.exportarInventarioPdf(this.filtroInventario()); break;
        case 'prestamos': this.reportesService.exportarPrestamosPdf(this.filtroPrestamos()); break;
        case 'solicitudes': this.reportesService.exportarSolicitudesPdf(this.filtroSolicitudes()); break;
        case 'ventas': this.reportesService.exportarVentasPdf(this.filtroVentas()); break;
        case 'sanciones': this.reportesService.exportarSancionesPdf(this.filtroSanciones()); break;
        case 'usuarios': this.reportesService.exportarUsuariosPdf(this.filtroUsuarios()); break;
        case 'actividad': this.reportesService.exportarActividadPdf(this.filtroActividad()); break;
      }
    }
  }

  aplicarFiltroUsuarios(key: keyof ReporteUsuariosFiltro, event: any) {
    this.filtroUsuarios.update(f => ({ ...f, [key]: event.target.value, pagina: 1 }));
    this.cargarUsuarios();
  }

  aplicarFiltroActividad(key: keyof ReporteActividadFiltro, event: any) {
    this.filtroActividad.update(f => ({ ...f, [key]: event.target.value, pagina: 1 }));
    this.cargarActividad();
  }
}
