import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MockDataService } from '../../services/mock-data.service';
import { ApplicationStoreService } from '../../services/application-store.service';
import { Application, ApplicationStatus, StatusHistory } from '../../models/models';
import { EligibilityService, EligibilityResult } from '../../services/eligibility.service';
import { FormsModule } from '@angular/forms';
import { Observable, map, switchMap, tap } from 'rxjs';

@Component({
    selector: 'app-application-detail',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './application-detail.html',
    styleUrl: './application-detail.css'
})
export class ApplicationDetailPage implements OnInit {
    readonly ApplicationStatus = ApplicationStatus;
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private dataService = inject(MockDataService);
    public store = inject(ApplicationStoreService);
    private eligibilityService = inject(EligibilityService);
    private platformId = inject(PLATFORM_ID);

    application$!: Observable<Application | undefined>;
    eligibilityResult: EligibilityResult | null = null;

    // Signature OTP
    otp = '';
    signatureName = '';
    acceptConditions = false;
    otpError = false;

    // Decision fields
    decisionComment = '';
    checklist = {
        revenuesStable: false,
        debtAcceptable: false,
        docsComplete: false
    };

    ngOnInit() {
        this.application$ = this.route.params.pipe(
            map(params => params['id']),
            switchMap(id => this.dataService.getApplicationById(id)),
            tap(app => {
                if (app) {
                    this.store.setCurrentApplication(app);
                    if (app.status !== ApplicationStatus.BROUILLON) {
                        this.eligibilityResult = this.eligibilityService.calculateEligibility(app);
                    }
                }
            })
        );
    }

    // Workflow Actions
    updateStatus(app: Application, newStatus: ApplicationStatus, comment?: string) {
        const entry: StatusHistory = {
            date: new Date(),
            oldStatus: app.status,
            newStatus: newStatus,
            actor: this.store.getRole(),
            comment: comment
        };
        this.dataService.addHistoryEntry(app.id, entry);
    }

    // Agent Actions
    startPreAnalysis(app: Application) {
        this.updateStatus(app, ApplicationStatus.PRE_ANALYSE, 'Démarrage de la pré-analyse agent');
    }

    requestDocuments(app: Application) {
        this.updateStatus(app, ApplicationStatus.DOCUMENTS_REQUIS, 'Documents complémentaires demandés');
    }

    sendToFinalAnalysis(app: Application) {
        this.updateStatus(app, ApplicationStatus.ANALYSE_FINALE, 'Envoi pour analyse finale');
    }

    generateOffer(app: Application) {
        this.updateStatus(app, ApplicationStatus.OFFRE_GENEREE, 'Offre gérée par le système');
    }

    refuseApplication(app: Application) {
        if (!this.decisionComment) return alert('Motif obligatoire');
        this.updateStatus(app, ApplicationStatus.REFUSE, this.decisionComment);
    }

    acceptOffer(app: Application) {
        this.updateStatus(app, ApplicationStatus.SIGNATURE, 'Acceptation de l\'offre par le client');
    }

    // Document Management
    simulateFileUpload(app: Application, docType: string) {
        const docId = Math.random().toString(36).substring(7);
        const updatedDocs = [...app.documents];
        const existingIdx = updatedDocs.findIndex(d => d.type === docType);

        const newDoc = {
            id: docId,
            type: docType,
            fileName: docType.toLowerCase().replace(/\s+/g, '_') + '.pdf',
            status: 'Reçu' as const,
            uploadDate: new Date()
        };

        if (existingIdx > -1) {
            updatedDocs[existingIdx] = newDoc;
        } else {
            updatedDocs.push(newDoc);
        }

        this.dataService.saveApplication({ ...app, documents: updatedDocs });
    }

    rejectDocument(app: Application, docId: string) {
        const updatedDocs = app.documents.map(d =>
            d.id === docId ? { ...d, status: 'Rejeté' as const, comment: 'Document non lisible' } : d
        );
        this.dataService.saveApplication({ ...app, documents: updatedDocs });
    }

    // Signature
    signOffer(app: Application) {
        if (!this.acceptConditions) {
            alert('Veuillez accepter les conditions.');
            return;
        }
        if (!this.signatureName.trim()) {
            alert('Veuillez saisir votre nom pour signer.');
            return;
        }
        if (this.otp === '123456') {
            this.updateStatus(app, ApplicationStatus.ACCEPTE, 'Offre signée électroniquement');
            this.otpError = false;
        } else {
            this.otpError = true;
        }
    }

    // Utils
    getStatusClass(status: string): string {
        return status.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-');
    }

    calculateMonthlyPayment(amount: number, years: number): number {
        const rate = 0.04; // 4% rate
        const monthlyRate = rate / 12;
        const n = years * 12;
        return (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
    }

    getDocStatus(app: Application, type: string) {
        return app.documents.find(d => d.type === type);
    }

    getProgression(app: Application): number {
        const required = ['CIN', 'Bulletins de salaire', 'Relevés bancaires', 'Promesse de vente'];
        const received = app.documents.filter(d => d.status === 'Reçu').length;
        return Math.round((received / required.length) * 100);
    }

    printReceipt() {
        if (isPlatformBrowser(this.platformId)) {
            window.print();
        }
    }
}
