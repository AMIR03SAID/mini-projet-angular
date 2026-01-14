import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApplicationStoreService } from '../../services/application-store.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="header">
      <div class="breadcrumb">
        <span>Crédit Habitat</span> / <span>Portail {{ (store.userRole$ | async) }}</span>
      </div>
      
      <div class="user-info">
        <span class="role-badge" [ngClass]="(store.userRole$ | async)?.toLowerCase()">
          {{ store.userRole$ | async }}
        </span>
        <div class="avatar">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header {
      height: var(--header-height);
      background: var(--header-bg);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border-color);
      position: fixed;
      top: 0;
      left: var(--sidebar-width);
      right: 0;
      z-index: 40;
      padding: 0 2rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 0.2s ease;
    }

    .breadcrumb {
      color: var(--text-muted);
      font-size: 0.9375rem;
      display: flex;
      gap: 0.5rem;
    }

    .breadcrumb span:last-child {
      color: var(--text-main);
      font-weight: 600;
      color: var(--primary);
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .role-badge {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.375rem 0.875rem;
      border-radius: 9999px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    /* Client = Blue (Primary) */
    .role-badge.client { 
      background: var(--primary-light); 
      color: var(--primary); 
      border: 1px solid transparent;
    }
    
    /* Agent = Gray (Calculated/Professional) */
    .role-badge.agent { 
      background: #f1f5f9; 
      color: var(--text-muted); 
      border: 1px solid var(--border-color);
    }

    .avatar {
      width: 38px;
      height: 38px;
      background: var(--bg-main);
      border: 1px solid var(--border-color);
      color: var(--text-main);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.1rem;
      cursor: pointer;
      transition: all 0.2s;
    }

    .avatar:hover {
      border-color: var(--primary);
      color: var(--primary);
    }
  `]
})
export class HeaderComponent {
  store = inject(ApplicationStoreService);
}
