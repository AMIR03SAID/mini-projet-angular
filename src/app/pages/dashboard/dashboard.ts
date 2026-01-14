import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MockDataService } from '../../services/mock-data.service';
import { Application, ApplicationStatus } from '../../models/models';
import { FormsModule } from '@angular/forms';
import { Observable, combineLatest, map, startWith } from 'rxjs';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="dashboard">
      <div class="page-header">
        <h1>Mes dossiers</h1>
        <button class="primary" routerLink="/new-application">
          + Nouveau dossier
        </button>
      </div>

      <div class="filters card">
        <div class="search-box">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input 
            type="text" 
            placeholder="Rechercher par nom ou référence..."
            [(ngModel)]="searchQuery"
            (ngModelChange)="onSearchChange()">
        </div>
        <div class="status-filter">
          <select [(ngModel)]="statusFilter" (ngModelChange)="onFilterChange()">
            <option value="">Tous les statuts</option>
            <option *ngFor="let status of statuses" [value]="status">{{ status }}</option>
          </select>
        </div>
      </div>

      <div class="table-container card">
        <table *ngIf="(filteredApplications$ | async) as apps; else loading">
          <thead>
            <tr>
              <th>Référence</th>
              <th>Client</th>
              <th>Date</th>
              <th>Montant</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let app of apps">
              <td class="ref">#{{ app.reference }}</td>
              <td>
                <div class="client-info">
                  <span class="name">{{ app.applicant.firstName }} {{ app.applicant.lastName }}</span>
                  <span class="email">{{ app.applicant.email }}</span>
                </div>
              </td>
              <td>{{ app.createdAt | date:'dd/MM/yyyy' }}</td>
              <td class="amount">{{ app.loanDetails.loanAmount | currency:'EUR':'symbol':'1.0-2' }}</td>
              <td>
                <span class="badge" [ngClass]="'status-' + getStatusClass(app.status)">
                  {{ app.status }}
                </span>
              </td>
              <td>
                <div class="actions">
                  <button class="secondary btn-sm" [routerLink]="['/application', app.id]">Ouvrir</button>
                  <button *ngIf="app.status === 'Brouillon'" class="danger btn-sm" (click)="deleteApp(app.id)">Supprimer</button>
                </div>
              </td>
            </tr>
            <tr *ngIf="apps.length === 0">
              <td colspan="6" class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 1rem; color: var(--border-color)"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" x2="15" y1="15" y2="15"/></svg>
                <div>Aucun dossier trouvé.</div>
              </td>
            </tr>
          </tbody>
        </table>
        <ng-template #loading>
          <div class="loading">Chargement...</div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      max-width: 1200px;
      margin: 0 auto;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }

    .page-header h1 {
      font-size: 1.75rem;
      color: var(--text-main);
      font-weight: 600;
      letter-spacing: -0.02em;
    }

    .filters {
      display: flex;
      gap: 1.5rem;
      margin-bottom: 2rem;
      padding: 1.25rem;
      align-items: center;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
    }

    .search-box { flex: 1; position: relative; }
    .search-box .search-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      pointer-events: none;
    }
    .search-box input { padding-left: 3rem; margin-bottom: 0; }
    .status-filter select { margin-bottom: 0; width: 220px; }

    .table-container {
      padding: 0;
      overflow: hidden;
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
    }

    table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
    }

    th {
      text-align: left;
      padding: 1rem 1.5rem;
      color: var(--text-muted);
      font-weight: 600;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background: #f9fafb;
      border-bottom: 1px solid var(--border-color);
    }

    td {
      padding: 1rem 1.5rem;
      border-bottom: 1px solid var(--border-color);
      transition: background 0.15s ease;
    }

    tr:hover td {
      background-color: var(--primary-light);
    }

    .ref { font-family: monospace; font-weight: 600; color: var(--primary); font-size: 0.9rem; }
    
    .client-info { display: flex; flex-direction: column; gap: 0.25rem; }
    .client-info .name { font-weight: 600; color: var(--text-main); }
    .client-info .email { font-size: 0.8125rem; color: var(--text-muted); }

    .amount { font-weight: 600; font-size: 0.95rem; color: var(--text-main); }

    .actions { display: flex; gap: 0.5rem; }
    .btn-sm { padding: 0.375rem 0.75rem; font-size: 0.8125rem; }
    
    .danger { 
      background: #fee2e2; 
      color: #991b1b; 
      border: 1px solid #fecaca;
    }
    .danger:hover { 
      background: #fecaca; 
    }

    .empty-state {
      text-align: center;
      padding: 4rem !important;
      color: var(--text-muted);
    }
    
    .empty-state i { font-size: 2.5rem; display: block; margin-bottom: 1rem; opacity: 0.5; }
  `]
})
export class DashboardPage {
  private dataService = inject(MockDataService);

  searchQuery = '';
  statusFilter = '';
  statuses = Object.values(ApplicationStatus);

  private searchSubject = new BehaviorSubject<string>('');
  private filterSubject = new BehaviorSubject<string>('');

  filteredApplications$: Observable<Application[]> = combineLatest([
    this.dataService.getApplications(),
    this.searchSubject.pipe(startWith('')),
    this.filterSubject.pipe(startWith(''))
  ]).pipe(
    map(([apps, search, status]) => {
      return apps.filter(app => {
        const matchesSearch = !search ||
          app.reference.toLowerCase().includes(search.toLowerCase()) ||
          app.applicant.firstName.toLowerCase().includes(search.toLowerCase()) ||
          app.applicant.lastName.toLowerCase().includes(search.toLowerCase());

        const matchesStatus = !status || app.status === status;

        return matchesSearch && matchesStatus;
      });
    })
  );

  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  onFilterChange() {
    this.filterSubject.next(this.statusFilter);
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-');
  }

  deleteApp(id: string) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce brouillon ?')) {
      this.dataService.deleteApplication(id);
    }
  }
}
