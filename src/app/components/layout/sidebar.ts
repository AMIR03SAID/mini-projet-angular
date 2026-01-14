import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ApplicationStoreService, UserRole } from '../../services/application-store.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <aside class="sidebar">
      <div class="logo">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="bank-icon"><rect x="3" y="21" width="18" height="2" rx="1"/><rect x="5" y="3" width="14" height="14" rx="2"/><path d="M9 13a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2"/></svg>
        <span>BankHabitat</span>
      </div>
      
      <nav>
        <ul>
          <li>
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>
              Mes dossiers
            </a>
          </li>
          <li>
            <a routerLink="/new-application" routerLinkActive="active">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              Nouvelle demande
            </a>
          </li>
        </ul>
      </nav>

      <div class="role-switcher">
        <p class="role-label">Mode de vue</p>
        <div class="switch-buttons">
          <button 
            [class.active]="(store.userRole$ | async) === 'Client'"
            (click)="store.setRole('Client')">
            Client
          </button>
          <button 
            [class.active]="(store.userRole$ | async) === 'Agent'"
            (click)="store.setRole('Agent')">
            Agent
          </button>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: var(--sidebar-width);
      height: 100vh;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border-color);
      position: fixed;
      left: 0;
      top: 0;
      padding: 2rem 1.5rem;
      display: flex;
      flex-direction: column;
      z-index: 50;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--primary);
      margin-bottom: 3rem;
      padding-left: 0.5rem;
    }
    
    .bank-icon {
      font-style: normal;
      font-size: 1.5rem;
    }

    nav ul {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    nav a {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.875rem 1rem;
      text-decoration: none;
      color: var(--text-muted);
      border-radius: var(--radius);
      transition: all 0.2s ease;
      font-weight: 500;
    }

    nav a:hover {
      background: var(--bg-main);
      color: var(--text-main);
    }

    nav a.active {
      background: var(--primary-light);
      color: var(--primary);
    }

    .icon { font-size: 1.25rem; }

    .role-switcher {
      margin-top: auto;
      background: #fff;
      padding: 1rem;
      border: 1px solid var(--border-color);
      border-radius: var(--radius);
    }

    .role-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.1em;
      margin-bottom: 0.75rem;
      font-weight: 700;
      text-align: center;
    }

    .switch-buttons {
      display: flex;
      gap: 0.5rem;
      background: var(--bg-sidebar);
      padding: 0.375rem;
      border-radius: var(--radius);
    }

    .switch-buttons button {
      flex: 1;
      padding: 0.5rem;
      font-size: 0.875rem;
      border-radius: 4px; /* Local override for smaller radius */
      background: transparent;
      color: var(--text-muted);
      font-weight: 600;
      transition: all 0.2s ease;
    }

    .switch-buttons button:hover { color: var(--text-main); }

    .switch-buttons button.active {
      background: #fff;
      color: var(--primary);
      box-shadow: var(--shadow-sm);
    }
  `]
})
export class SidebarComponent {
  store = inject(ApplicationStoreService);
}
