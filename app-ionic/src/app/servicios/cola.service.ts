import { Injectable, inject, signal } from '@angular/core';
import { Network } from '@capacitor/network';
import { Preferences } from '@capacitor/preferences';
import { ApiService, Inspeccion, Plaga, Ubicacion } from './api.service';

const MAX_LOTE = 200;

/**
 * Offline-first: cada inspección se guarda primero en el teléfono y se envía cuando hay señal.
 * Versión inicial con Capacitor Preferences; en el sprint 3 se migra a SQLite
 * (@capacitor-community/sqlite) para miles de registros y consultas por bloque.
 */
@Injectable({ providedIn: 'root' })
export class ColaService {
  private api = inject(ApiService);
  readonly pendientes = signal(0);
  readonly enLinea = signal(true);
  private sincronizando = false;

  async iniciar() {
    this.pendientes.set((await this.leer()).length);
    this.enLinea.set((await Network.getStatus()).connected);
    await Network.addListener('networkStatusChange', async (s) => {
      this.enLinea.set(s.connected);
      if (s.connected) await this.sincronizar();
    });
  }

  async agregar(i: Inspeccion) {
    const cola = await this.leer();
    cola.push(i);
    await this.escribir(cola);
    if (this.enLinea()) await this.sincronizar();
  }

  /** Envía en lotes; si falla la red, los registros quedan en la cola. Reenviar es seguro (id UUID). */
  async sincronizar(): Promise<{ enviadas: number; error?: string }> {
    if (this.sincronizando) return { enviadas: 0 };
    this.sincronizando = true;
    let enviadas = 0;
    try {
      let cola = await this.leer();
      while (cola.length) {
        const lote = cola.slice(0, MAX_LOTE);
        await this.api.sincronizar(lote);
        enviadas += lote.length;
        cola = cola.slice(lote.length);
        await this.escribir(cola);
      }
      return { enviadas };
    } catch (e: unknown) {
      const status = (e as { status?: number }).status;
      return { enviadas, error: status === 401 ? 'Sesión vencida: inicia sesión otra vez' : 'Sin conexión con el servidor; se reintentará' };
    } finally {
      this.sincronizando = false;
    }
  }

  // Catálogos guardados para trabajar sin señal dentro del invernadero.
  async guardarCatalogos(ubicaciones: Ubicacion[], plagas: Plaga[]) {
    await Preferences.set({ key: 'vr_catalogos', value: JSON.stringify({ ubicaciones, plagas }) });
  }

  async catalogos(): Promise<{ ubicaciones: Ubicacion[]; plagas: Plaga[] } | null> {
    const { value } = await Preferences.get({ key: 'vr_catalogos' });
    return value ? JSON.parse(value) : null;
  }

  private async leer(): Promise<Inspeccion[]> {
    const { value } = await Preferences.get({ key: 'vr_cola' });
    return value ? (JSON.parse(value) as Inspeccion[]) : [];
  }

  private async escribir(cola: Inspeccion[]) {
    await Preferences.set({ key: 'vr_cola', value: JSON.stringify(cola) });
    this.pendientes.set(cola.length);
  }
}
