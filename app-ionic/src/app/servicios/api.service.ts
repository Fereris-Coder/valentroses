import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { SesionService, Usuario } from './sesion.service';

export type Ubicacion = { cuadro_id: number; bloque: string; nave: string; cama: string; cuadro: string };
export type Plaga = { id: number; codigo: string; nombre: string };
export type Inspeccion = {
  id: string;
  cuadroId: number;
  plagaId: number;
  nivel: number;
  latitud: number;
  longitud: number;
  observacion?: string;
  registradoEn: string;
};

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private sesion = inject(SesionService);

  private async headers() {
    const t = await this.sesion.token();
    return new HttpHeaders(t ? { Authorization: `Bearer ${t}` } : {});
  }

  login(email: string, password: string) {
    return firstValueFrom(
      this.http.post<{ token: string; usuario: Usuario }>(`${environment.apiUrl}/auth/login`, { email, password })
    );
  }

  async ubicaciones() {
    return firstValueFrom(
      this.http.get<{ ubicaciones: Ubicacion[] }>(`${environment.apiUrl}/catalogos/ubicaciones`, { headers: await this.headers() })
    );
  }

  async plagas() {
    return firstValueFrom(
      this.http.get<{ plagas: Plaga[]; niveles: number[] }>(`${environment.apiUrl}/catalogos/plagas`, { headers: await this.headers() })
    );
  }

  async sincronizar(inspecciones: Inspeccion[]) {
    return firstValueFrom(
      this.http.post<{ recibidas: number; insertadas: number; duplicadas: number }>(
        `${environment.apiUrl}/inspecciones/sync`,
        { inspecciones },
        { headers: await this.headers() }
      )
    );
  }
}
