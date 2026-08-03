import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SolicitudService, Solicitud } from '../../../core/services/solicitud.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-solicitudes-lector',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './solicitudes-lector.html',
  styleUrls: ['./solicitudes-lector.scss']
})
export class SolicitudesLector implements OnInit {
  solicitudes: Solicitud[] = [];
  private solicitudService = inject(SolicitudService);
  private authService = inject(AuthService);
  loading = false;

  // Para demostración en consola
  consoleMessages: string[] = [];

  ngOnInit() {
    this.cargarSolicitudes();
  }

  cargarSolicitudes() {
    const user = this.authService.getCurrentUser();
    if (!user || user.rol !== 'Lector') return;

    this.loading = true;
    this.solicitudService.getPorVisitante(user.id).subscribe({
      next: (data) => {
        this.solicitudes = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  pagar(solicitud: Solicitud) {
    if (confirm(`¿Proceder al pago de RD$ ${solicitud.montoCalculado} por "${solicitud.libroTitulo}"?`)) {
      this.solicitudService.pagar(solicitud.id).subscribe({
        next: () => {
          this.log(`Pago de RD$ ${solicitud.montoCalculado} realizado exitosamente.`);
          this.cargarSolicitudes();
        },
        error: (err) => alert(err.error?.message || 'Error al procesar el pago')
      });
    }
  }

  cancelar(solicitud: Solicitud) {
    if (confirm('¿Seguro que deseas cancelar esta solicitud?')) {
      this.solicitudService.cancelar(solicitud.id).subscribe({
        next: () => {
          this.log(`Solicitud de "${solicitud.libroTitulo}" cancelada.`);
          this.cargarSolicitudes();
        },
        error: (err) => alert(err.error?.message || 'Error al cancelar')
      });
    }
  }

  private log(msg: string) {
    console.log(msg);
    this.consoleMessages.unshift(msg);
    if (this.consoleMessages.length > 5) {
      this.consoleMessages.pop();
    }
  }
}
