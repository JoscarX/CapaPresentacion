import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SolicitudService, Solicitud } from '../../../core/services/solicitud.service';

@Component({
  selector: 'app-solicitudes-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './solicitudes-admin.html',
  styleUrls: ['./solicitudes-admin.scss']
})
export class SolicitudesAdmin implements OnInit {
  solicitudes: Solicitud[] = [];
  private solicitudService = inject(SolicitudService);
  loading = false;
  
  // Para demostración en consola
  consoleMessages: string[] = [];

  ngOnInit() {
    this.cargarSolicitudes();
  }

  cargarSolicitudes() {
    this.loading = true;
    this.solicitudService.getPendientes().subscribe({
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

  aprobar(solicitud: Solicitud) {
    if (confirm(`¿Aprobar la solicitud para "${solicitud.libroTitulo}"?`)) {
      this.solicitudService.aprobar(solicitud.id).subscribe({
        next: () => {
          this.log(`Solicitud de ${solicitud.visitanteNombre} para "${solicitud.libroTitulo}" aprobada.`);
          this.cargarSolicitudes();
        },
        error: (err) => alert(err.error?.message || 'Error al aprobar')
      });
    }
  }

  rechazar(solicitud: Solicitud) {
    const motivo = prompt('Motivo del rechazo:');
    if (motivo) {
      this.solicitudService.rechazar(solicitud.id, motivo).subscribe({
        next: () => {
          this.log(`Solicitud de ${solicitud.visitanteNombre} rechazada.`);
          this.cargarSolicitudes();
        },
        error: (err) => alert(err.error?.message || 'Error al rechazar')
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
