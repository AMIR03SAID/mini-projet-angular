export enum ApplicationStatus {
    BROUILLON = 'Brouillon',
    SOUMIS = 'Soumis',
    PRE_ANALYSE = 'Pré-analyse',
    DOCUMENTS_REQUIS = 'Documents requis',
    ANALYSE_FINALE = 'Analyse finale',
    OFFRE_GENEREE = 'Offre générée',
    SIGNATURE = 'Signature',
    ACCEPTE = 'Accepté',
    REFUSE = 'Refusé'
}

export interface Applicant {
    firstName: string;
    lastName: string;
    cin: string;
    phone: string;
    email: string;
    revenues: number;
    charges: number;
}

export interface LoanDetails {
    propertyPrice: number;
    downPayment: number;
    loanAmount: number;
    durationYears: number;
    propertyType: 'Appartement' | 'Maison' | 'Terrain';
}

export interface Document {
    id: string;
    type: string;
    fileName: string;
    status: 'Manquant' | 'Reçu' | 'Rejeté';
    comment?: string;
    uploadDate?: Date;
}

export interface StatusHistory {
    date: Date;
    oldStatus: ApplicationStatus | null;
    newStatus: ApplicationStatus;
    actor: 'Client' | 'Agent' | 'Système';
    comment?: string;
}

export interface Application {
    id: string;
    reference: string;
    createdAt: Date;
    updatedAt: Date;
    status: ApplicationStatus;
    applicant: Applicant;
    loanDetails: LoanDetails;
    documents: Document[];
    history: StatusHistory[];
}
