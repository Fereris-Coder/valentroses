import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { SesionService } from './servicios/sesion.service';

const conSesion = async () => {
  const sesion = inject(SesionService);
  return (await sesion.token()) ? true : inject(Router).parseUrl('/login');
};

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./paginas/login.page').then((m) => m.LoginPage) },
  { path: 'inspeccion', canActivate: [conSesion], loadComponent: () => import('./paginas/inspeccion.page').then((m) => m.InspeccionPage) },
  { path: '', pathMatch: 'full', redirectTo: 'inspeccion' },
  { path: '**', redirectTo: 'inspeccion' },
];
