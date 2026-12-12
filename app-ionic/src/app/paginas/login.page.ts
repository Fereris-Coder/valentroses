import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonInput, IonItem, IonList, IonNote, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { ApiService } from '../servicios/api.service';
import { SesionService } from '../servicios/sesion.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonInput, IonButton, IonNote, IonSpinner],
  template: `
    <ion-header><ion-toolbar color="primary"><ion-title>ValentRoses</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <h2>Monitoreo fitosanitario</h2>
      <p>Inicia sesión con tu usuario de la finca.</p>
      <form (ngSubmit)="entrar()">
        <ion-list>
          <ion-item><ion-input label="Correo" labelPlacement="stacked" type="email" name="email" [(ngModel)]="email" autocomplete="username" required /></ion-item>
          <ion-item><ion-input label="Clave" labelPlacement="stacked" type="password" name="password" [(ngModel)]="password" autocomplete="current-password" required /></ion-item>
        </ion-list>
        @if (error()) { <ion-note color="danger">{{ error() }}</ion-note> }
        <ion-button expand="block" type="submit" [disabled]="cargando()">
          @if (cargando()) { <ion-spinner name="crescent" /> } @else { Entrar }
        </ion-button>
      </form>
    </ion-content>
  `,
})
export class LoginPage {
  private api = inject(ApiService);
  private sesion = inject(SesionService);
  private router = inject(Router);
  email = '';
  password = '';
  cargando = signal(false);
  error = signal('');

  async entrar() {
    this.cargando.set(true);
    this.error.set('');
    try {
      const r = await this.api.login(this.email.trim(), this.password);
      await this.sesion.guardar(r.token, r.usuario);
      this.password = '';
      await this.router.navigateByUrl('/inspeccion', { replaceUrl: true });
    } catch (e: unknown) {
      const s = (e as { status?: number }).status;
      this.error.set(s === 401 ? 'Correo o clave incorrectos' : s === 429 ? 'Demasiados intentos; espera 15 minutos' : 'No hay conexión con el servidor');
    } finally {
      this.cargando.set(false);
    }
  }
}
