import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({
  providedIn: 'root'
})
export class PreferenciasService {

  private readonly KEY = 'permitir_borrar_citas';

  // Guarda la preferencia
  async setPermitirBorrar(valor: boolean): Promise<void> {
    await Preferences.set({
      key: this.KEY,
      value: String(valor)
    });
  }

  // Lee la preferencia
  async getPermitirBorrar(): Promise<boolean> {
    const { value } = await Preferences.get({ key: this.KEY });
    return value === 'true';
  }
}
