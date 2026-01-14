import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Application, ApplicationStatus, StatusHistory } from '../models/models';
import { BehaviorSubject, Observable, map } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class MockDataService {
    private readonly STORAGE_KEY = 'banking_applications';
    private applicationsSubject = new BehaviorSubject<Application[]>([]);
    private platformId = inject(PLATFORM_ID);

    constructor() {
        if (isPlatformBrowser(this.platformId)) {
            this.loadFromStorage();
        }
    }

    private loadFromStorage() {
        if (!isPlatformBrowser(this.platformId)) return;

        const saved = localStorage.getItem(this.STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Convert string dates back to Date objects
                const data = parsed.map((app: any) => ({
                    ...app,
                    createdAt: new Date(app.createdAt),
                    updatedAt: new Date(app.updatedAt),
                    history: app.history.map((h: any) => ({ ...h, date: new Date(h.date) })),
                    documents: app.documents.map((d: any) => ({ ...d, uploadDate: d.uploadDate ? new Date(d.uploadDate) : undefined }))
                }));
                this.applicationsSubject.next(data);
            } catch (e) {
                console.error('Error parsing storage', e);
                this.applicationsSubject.next([]);
            }
        }
    }

    private saveToStorage(apps: Application[]) {
        this.applicationsSubject.next(apps);
        if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(apps));
        }
    }

    getApplications(): Observable<Application[]> {
        return this.applicationsSubject.asObservable();
    }

    getApplicationById(id: string): Observable<Application | undefined> {
        return this.applicationsSubject.pipe(
            map(apps => apps.find(a => a.id === id))
        );
    }

    saveApplication(application: Application) {
        const current = this.applicationsSubject.value;
        const index = current.findIndex(a => a.id === application.id);
        let updated;

        if (index > -1) {
            updated = [...current];
            updated[index] = { ...application, updatedAt: new Date() };
        } else {
            updated = [...current, { ...application, createdAt: new Date(), updatedAt: new Date() }];
        }

        this.saveToStorage(updated);
    }

    deleteApplication(id: string) {
        const current = this.applicationsSubject.value;
        const updated = current.filter(a => a.id !== id);
        this.saveToStorage(updated);
    }

    generateReference(): string {
        return 'CR-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    }

    addHistoryEntry(applicationId: string, entry: StatusHistory) {
        const app = this.applicationsSubject.value.find(a => a.id === applicationId);
        if (app) {
            const updatedApp = {
                ...app,
                status: entry.newStatus,
                history: [...app.history, entry],
                updatedAt: new Date()
            };
            this.saveApplication(updatedApp);
        }
    }
}
