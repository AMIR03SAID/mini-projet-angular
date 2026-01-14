import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Application } from '../models/models';

export type UserRole = 'Client' | 'Agent';

@Injectable({
    providedIn: 'root'
})
export class ApplicationStoreService {
    private currentApplicationSubject = new BehaviorSubject<Application | null>(null);
    currentApplication$ = this.currentApplicationSubject.asObservable();

    private userRoleSubject = new BehaviorSubject<UserRole>('Client');
    userRole$ = this.userRoleSubject.asObservable();

    setCurrentApplication(app: Application | null) {
        this.currentApplicationSubject.next(app);
    }

    setRole(role: UserRole) {
        this.userRoleSubject.next(role);
    }

    getRole(): UserRole {
        return this.userRoleSubject.value;
    }
}
