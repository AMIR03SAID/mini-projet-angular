import { Injectable } from '@angular/core';
import { Application } from '../models/models';

export interface EligibilityResult {
    debtRatio: number;
    downPaymentRatio: number;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
    score: 'OK' | 'TO_COMPLETE' | 'REFUSAL_PROBABLE';
    recommendations: string[];
}

@Injectable({
    providedIn: 'root'
})
export class EligibilityService {
    calculateEligibility(app: Application): EligibilityResult {
        const { revenues, charges } = app.applicant;
        const { propertyPrice, downPayment } = app.loanDetails;

        const debtRatio = charges / revenues;
        const downPaymentRatio = downPayment / propertyPrice;

        const recommendations: string[] = [];
        let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
        let score: 'OK' | 'TO_COMPLETE' | 'REFUSAL_PROBABLE' = 'OK';

        if (debtRatio > 0.40) {
            riskLevel = 'HIGH';
            score = 'REFUSAL_PROBABLE';
            recommendations.push('Le taux d\'endettement est élevé (> 40%).');
        }

        if (downPaymentRatio < 0.10) {
            if (riskLevel !== 'HIGH') riskLevel = 'MEDIUM';
            recommendations.push('L\'apport personnel est inférieur à 10%.');
        }

        if (score === 'OK' && riskLevel === 'MEDIUM') {
            score = 'TO_COMPLETE';
        }

        return {
            debtRatio,
            downPaymentRatio,
            riskLevel,
            score,
            recommendations: recommendations.length > 0 ? recommendations : ['Dossier solide, prêt pour analyse finale.']
        };
    }
}
