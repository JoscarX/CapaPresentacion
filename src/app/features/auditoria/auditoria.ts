// Trigger
import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Search, ClipboardList, ChevronLeft, ChevronRight, Filter } from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, FormsModule],
  templateUrl: './auditoria.html',
  styleUrl: './auditoria.scss'
})
export class Auditoria implements OnInit {
  private api = inject(ApiService);
  
  readonly Search = Search;
  readonly ClipboardList = ClipboardList;
  readonly ChevronLeft = ChevronLeft;
  readonly ChevronRight = ChevronRight;
  readonly Filter = Filter;
  readonly Math = Math;

  eventos = signal<any[]>([]);
  isLoading = signal(true);
  
  // Pagination and Filtering
  searchTerm = signal('');
  currentPage = signal(1);
  pageSize = 10;

  filteredEventos = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const evs = this.eventos();
    
    if (!term) return evs;
    
    return evs.filter(e => 
      e.accion?.toLowerCase().includes(term) ||
      e.tabla?.toLowerCase().includes(term) ||
      e.nombreUsuario?.toLowerCase().includes(term) ||
      e.datosAntes?.toLowerCase().includes(term) ||
      e.datosDespues?.toLowerCase().includes(term)
    );
  });

  paginatedEventos = computed(() => {
    const filtered = this.filteredEventos();
    const startIndex = (this.currentPage() - 1) * this.pageSize;
    return filtered.slice(startIndex, startIndex + this.pageSize);
  });

  totalPages = computed(() => {
    return Math.ceil(this.filteredEventos().length / this.pageSize);
  });

  ngOnInit() {
    this.cargarEventos();
  }

  cargarEventos() {
    this.isLoading.set(true);
    this.api.get<any>('/Auditoria').subscribe({
      next: (res) => {
        if (res.success) {
          this.eventos.set(res.data || []);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
  }

  onSearchChange(event: any) {
    this.searchTerm.set(event.target.value);
    this.currentPage.set(1); // Reset to page 1 on search
  }
}
