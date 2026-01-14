import { Component, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MockDataService } from '../../services/mock-data.service';
import { ApplicationStatus, Application } from '../../models/models';
import { CanComponentDeactivate } from '../../guards/dirty.guard';

@Component({
  selector: 'app-new-application',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="new-app">
      <div class="page-header">
        <h1>Nouvelle Demande de Crédit</h1>
        <button class="secondary" (click)="goBack()">Annuler</button>
      </div>

      <form [formGroup]="loanForm" class="form-container">
        <!-- Section Identité -->
        <div class="card mb-2">
          <h3>Identité du Demandeur</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Prénom</label>
              <input type="text" formControlName="firstName" placeholder="Jean">
            </div>
            <div class="form-group">
              <label>Nom</label>
              <input type="text" formControlName="lastName" placeholder="Dupont">
            </div>
            <div class="form-group">
              <label>CIN</label>
              <input type="text" formControlName="cin" placeholder="AB123456">
            </div>
            <div class="form-group">
              <label>Email</label>
              <input type="email" formControlName="email" placeholder="jean.dupont@email.com">
            </div>
            <div class="form-group">
              <label>Téléphone</label>
              <input type="tel" formControlName="phone" placeholder="0600000000">
            </div>
          </div>
        </div>

        <!-- Section Finances -->
        <div class="card mb-2">
          <h3>Situation Financière</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Revenus Mensuels (€)</label>
              <input type="number" formControlName="revenues">
            </div>
            <div class="form-group">
              <label>Charges Mensuelles (€)</label>
              <input type="number" formControlName="charges">
            </div>
          </div>
        </div>

        <!-- Section Projet -->
        <div class="card mb-2">
          <h3>Détails du Projet</h3>
          <div class="form-grid">
            <div class="form-group">
              <label>Type de bien</label>
              <select formControlName="propertyType">
                <option value="Appartement">Appartement</option>
                <option value="Maison">Maison</option>
                <option value="Terrain">Terrain</option>
              </select>
            </div>
            <div class="form-group">
              <label>Prix du bien (€)</label>
              <input type="number" formControlName="propertyPrice">
            </div>
            <div class="form-group">
              <label>Apport Personnel (€)</label>
              <input type="number" formControlName="downPayment">
            </div>
            <div class="form-group">
              <label>Montant du prêt souhaité (€)</label>
              <input type="number" formControlName="loanAmount">
            </div>
            <div class="form-group">
              <label>Durée (Années)</label>
              <input type="number" formControlName="durationYears">
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="secondary" (click)="saveAsDraft()">Enregistrer Brouillon</button>
          <button type="button" class="primary" [disabled]="loanForm.invalid" (click)="submitApplication()">
            Soumettre la demande
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .new-app {
      max-width: 900px;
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

    .mb-2 { margin-bottom: 2rem; }
    
    h3 { 
      margin-bottom: 1.5rem; 
      color: var(--text-main); 
      border-bottom: 1px solid var(--border-color); 
      padding-bottom: 1rem;
      font-size: 1.125rem;
      font-weight: 600;
    }
    
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .form-group label {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: var(--text-main);
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      margin-top: 2rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--border-color);
    }
    
    .secondary {
      background: white;
      color: var(--text-main);
      border: 1px solid var(--border-color);
    }
    .secondary:hover {
      border-color: var(--primary);
      color: var(--primary);
    }

    .primary:disabled {
      background: #e2e8f0;
      color: var(--text-muted);
      cursor: not-allowed;
      box-shadow: none;
    }
  `]
})
export class NewApplicationPage implements CanComponentDeactivate {
  private fb = inject(FormBuilder);
  private dataService = inject(MockDataService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  isSubmitted = false;

  loanForm = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    cin: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9\+]{10,15}$/)]],
    revenues: [0, [Validators.required, Validators.min(1000)]],
    charges: [0, [Validators.required, Validators.min(0)]],
    propertyType: ['Appartement', Validators.required],
    propertyPrice: [0, [Validators.required, Validators.min(10000)]],
    downPayment: [0, [Validators.required, Validators.min(0)]],
    loanAmount: [0, [Validators.required, Validators.min(10000)]],
    durationYears: [20, [Validators.required, Validators.min(5), Validators.max(30)]]
  });

  saveAsDraft() {
    this.save(ApplicationStatus.BROUILLON);
  }

  submitApplication() {
    if (this.loanForm.valid) {
      this.save(ApplicationStatus.SOUMIS);
    }
  }

  private save(status: ApplicationStatus) {
    this.isSubmitted = true;
    const formValue = this.loanForm.value;
    const app: Application = {
      id: Math.random().toString(36).substring(2, 9),
      reference: this.dataService.generateReference(),
      status: status,
      createdAt: new Date(),
      updatedAt: new Date(),
      applicant: {
        firstName: formValue.firstName!,
        lastName: formValue.lastName!,
        cin: formValue.cin!,
        email: formValue.email!,
        phone: formValue.phone!,
        revenues: formValue.revenues!,
        charges: formValue.charges!
      },
      loanDetails: {
        propertyType: formValue.propertyType as any,
        propertyPrice: formValue.propertyPrice!,
        downPayment: formValue.downPayment!,
        loanAmount: formValue.loanAmount!,
        durationYears: formValue.durationYears!
      },
      documents: [],
      history: [{
        date: new Date(),
        oldStatus: null,
        newStatus: status,
        actor: 'Client',
        comment: status === ApplicationStatus.BROUILLON ? 'Création du brouillon' : 'Soumission de la demande'
      }]
    };

    this.dataService.saveApplication(app);
    this.router.navigate(['/dashboard']);
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }

  canDeactivate(): boolean {
    if (this.loanForm.dirty && !this.isSubmitted && isPlatformBrowser(this.platformId)) {
      return confirm('Vous avez des modifications non enregistrées. Voulez-vous vraiment quitter ?');
    }
    return true;
  }
}
