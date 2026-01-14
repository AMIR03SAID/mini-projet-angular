import { Routes } from '@angular/router';
import { DashboardPage } from './pages/dashboard/dashboard';
import { NewApplicationPage } from './pages/new-application/new-application';
import { ApplicationDetailPage } from './pages/application-detail/application-detail';
import { dirtyGuard } from './guards/dirty.guard';

export const routes: Routes = [
    { path: '', component: DashboardPage },
    { path: 'new-application', component: NewApplicationPage, canDeactivate: [dirtyGuard] },
    { path: 'application/:id', component: ApplicationDetailPage },
    { path: '**', redirectTo: '' }
];
