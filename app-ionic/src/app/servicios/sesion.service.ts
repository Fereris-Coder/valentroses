import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export type Usuario = { id: number; email: string; nombre: string; rol: 'monitoreador' | 'supervisor' | 'administrador' };

@Injectable({ providedIn: 'root' })
export class SesionService {
  async guardar(token: string, usuario: Usuario) {
    await Preferences.set({ key: 'vr_token', value: token });
    await Preferences.set({ key: 'vr_usuario', value: JSON.stringify(usuario) });
  }

  async token(): Promise<string | null> {
    const { value } = await Preferences.get({ key: 'vr_token' });
    if (!value) return null;
    // Si el token ya venció, se descarta y se pide iniciar sesión otra vez.
    try {
      const exp = JSON.parse(atob(value.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp as number;
      if (exp * 1000 < Date.now()) {
        await this.cerrar();
        return null;
      }
    } catch {
      return null;
    }
    return value;
  }

  async usuario(): Promise<Usuario | null> {
    const { value } = await Preferences.get({ key: 'vr_usuario' });
    return value ? (JSON.parse(value) as Usuario) : null;
  }

  async cerrar() {
    await Preferences.remove({ key: 'vr_token' });
    await Preferences.remove({ key: 'vr_usuario' });
  }
}
