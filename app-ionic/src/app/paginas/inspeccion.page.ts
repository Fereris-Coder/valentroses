import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Geolocation } from '@capacitor/geolocation';
import {
  IonBadge, IonButton, IonButtons, IonContent, IonHeader, IonItem, IonLabel, IonList, IonNote, IonSegment,
  IonSegmentButton, IonSelect, IonSelectOption, IonTextarea, IonTitle, IonToolbar, ToastController,
} from '@ionic/angular/standalone';
import { ApiService, Plaga, Ubicacion } from '../servicios/api.service';
import { ColaService } from '../servicios/cola.service';
import { SesionService } from '../servicios/sesion.service';

@Component({
  selector: 'app-inspeccion',
  imports: [
    FormsModule, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonItem, IonLabel,
    IonSelect, IonSelectOption, IonSegment, IonSegmentButton, IonTextarea, IonNote, IonBadge,
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Nueva inspección</ion-title>
        <ion-buttons slot="end"><ion-button (click)="salir()">Salir</ion-button></ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p>
        <ion-badge [color]="cola.enLinea() ? 'success' : 'medium'">{{ cola.enLinea() ? 'Con señal' : 'Sin señal' }}</ion-badge>
        &nbsp;Pendientes por enviar: <strong>{{ cola.pendientes() }}</strong>
      </p>
      <ion-list>
        <ion-item>
          <ion-select label="Bloque" labelPlacement="stacked" [(ngModel)]="bloque" (ionChange)="nave = ''; cama = ''; cuadroId = null">
            @for (b of bloques(); track b) { <ion-select-option [value]="b">{{ b }}</ion-select-option> }
          </ion-select>
        </ion-item>
        <ion-item>
          <ion-select label="Nave" labelPlacement="stacked" [(ngModel)]="nave" (ionChange)="cama = ''; cuadroId = null" [disabled]="!bloque">
            @for (n of naves(); track n) { <ion-select-option [value]="n">{{ n }}</ion-select-option> }
          </ion-select>
        </ion-item>
        <ion-item>
          <ion-select label="Cama" labelPlacement="stacked" [(ngModel)]="cama" (ionChange)="cuadroId = null" [disabled]="!nave">
            @for (c of camas(); track c) { <ion-select-option [value]="c">{{ c }}</ion-select-option> }
          </ion-select>
        </ion-item>
        <ion-item>
          <ion-select label="Cuadro" labelPlacement="stacked" [(ngModel)]="cuadroId" [disabled]="!cama">
            @for (q of cuadros(); track q.cuadro_id) { <ion-select-option [value]="q.cuadro_id">{{ q.cuadro }}</ion-select-option> }
          </ion-select>
        </ion-item>
        <ion-item>
          <ion-select label="Plaga" labelPlacement="stacked" [(ngModel)]="plagaId">
            @for (p of plagas(); track p.id) { <ion-select-option [value]="p.id">{{ p.nombre }}</ion-select-option> }
          </ion-select>
        </ion-item>
        <ion-item lines="none"><ion-label>Nivel de incidencia (0 = sin presencia, 4 = foco severo)</ion-label></ion-item>
        <ion-segment [(ngModel)]="nivel">
          @for (n of [0, 1, 2, 3, 4]; track n) { <ion-segment-button [value]="n"><ion-label>{{ n }}</ion-label></ion-segment-button> }
        </ion-segment>
        <ion-item>
          <ion-textarea label="Observación" labelPlacement="stacked" [(ngModel)]="observacion" maxlength="500" [autoGrow]="true" />
        </ion-item>
      </ion-list>
      <ion-note>{{ gps() }}</ion-note>
      <ion-button expand="block" (click)="guardar()" [disabled]="!cuadroId || !plagaId || guardando()">Guardar inspección</ion-button>
      <ion-button expand="block" fill="outline" (click)="enviar()" [disabled]="!cola.pendientes()">Enviar pendientes</ion-button>
    </ion-content>
  `,
})
export class InspeccionPage implements OnInit {
  cola = inject(ColaService);
  private api = inject(ApiService);
  private sesion = inject(SesionService);
  private router = inject(Router);
  private toast = inject(ToastController);

  ubicaciones = signal<Ubicacion[]>([]);
  plagas = signal<Plaga[]>([]);
  gps = signal('La ubicación GPS se toma al guardar.');
  guardando = signal(false);
  bloque = ''; nave = ''; cama = '';
  cuadroId: number | null = null;
  plagaId: number | null = null;
  nivel = 0;
  observacion = '';

  bloques = computed(() => [...new Set(this.ubicaciones().map((u) => u.bloque))]);
  naves = () => [...new Set(this.ubicaciones().filter((u) => u.bloque === this.bloque).map((u) => u.nave))];
  camas = () => [...new Set(this.ubicaciones().filter((u) => u.bloque === this.bloque && u.nave === this.nave).map((u) => u.cama))];
  cuadros = () => this.ubicaciones().filter((u) => u.bloque === this.bloque && u.nave === this.nave && u.cama === this.cama);

  async ngOnInit() {
    await this.cola.iniciar();
    try {
      const [u, p] = await Promise.all([this.api.ubicaciones(), this.api.plagas()]);
      this.ubicaciones.set(u.ubicaciones);
      this.plagas.set(p.plagas);
      await this.cola.guardarCatalogos(u.ubicaciones, p.plagas);
    } catch {
      const c = await this.cola.catalogos(); // sin señal: catálogos guardados
      if (c) { this.ubicaciones.set(c.ubicaciones); this.plagas.set(c.plagas); }
      else this.aviso('Sin catálogos: conéctate una vez para descargarlos');
    }
  }

  async guardar() {
    this.guardando.set(true);
    try {
      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
      this.gps.set(`GPS: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)} (±${Math.round(pos.coords.accuracy)} m)`);
      await this.cola.agregar({
        id: crypto.randomUUID(),
        cuadroId: this.cuadroId!,
        plagaId: this.plagaId!,
        nivel: this.nivel,
        latitud: pos.coords.latitude,
        longitud: pos.coords.longitude,
        observacion: this.observacion.trim() || undefined,
        registradoEn: new Date().toISOString(),
      });
      this.observacion = '';
      this.nivel = 0;
      this.aviso('Inspección guardada en el teléfono');
    } catch {
      this.aviso('No se pudo obtener el GPS; revisa el permiso de ubicación');
    } finally {
      this.guardando.set(false);
    }
  }

  async enviar() {
    const r = await this.cola.sincronizar();
    this.aviso(r.error ?? `Enviadas ${r.enviadas} inspecciones`);
  }

  async salir() {
    await this.sesion.cerrar();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  private async aviso(message: string) {
    (await this.toast.create({ message, duration: 2500, position: 'bottom' })).present();
  }
}
