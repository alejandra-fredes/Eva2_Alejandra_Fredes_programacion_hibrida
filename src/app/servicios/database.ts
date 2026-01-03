import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

@Injectable({ providedIn: 'root' })
export class DatabaseServicio {

  // Conexión SQLite
  private motorSqlite: SQLiteConnection = new SQLiteConnection(CapacitorSQLite);
  private conexionContenedor!: SQLiteDBConnection;
  private estadoBaseDatos = false;
  private tipoSistema: string = Capacitor.getPlatform();

  // Datos iniciales
  private listadoMaestro = [
    { id: 1, texto: 'La medida del amor es amar sin medida', autor: 'San Agustín' },
    { id: 2, texto: 'No hay caminos para la paz; la paz es el camino', autor: 'Mahatma Gandhi' },
    { id: 3, texto: 'Lo que no te mata, te hace más fuerte', autor: 'Friedrich Nietzsche' },
    { id: 4, texto: 'El éxito es aprender a ir de fracaso en fracaso sin desesperarse', autor: 'Winston Churchill' },
    { id: 5, texto: 'Solo sé que no sé nada', autor: 'Sócrates' }
  ];

  async iniciarDB() {
    if (this.estadoBaseDatos) return;

    // Navegador
    if (this.tipoSistema === 'web') {
      this.estadoBaseDatos = true;
      return;
    }

    try {
      const nombreDB = 'storage_evaluacion_db';
      this.conexionContenedor = await this.motorSqlite.createConnection(
        nombreDB,
        false,
        'no-encryption',
        1,
        false
      );

      await this.conexionContenedor.open();

      const esquema = `
        CREATE TABLE IF NOT EXISTS registros (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          texto TEXT,
          autor TEXT
        );
      `;
      await this.conexionContenedor.execute(esquema);

      const chequeo = await this.conexionContenedor.query(
        'SELECT COUNT(*) as total FROM registros'
      );

      if (chequeo.values?.[0].total === 0) {
        for (const item of this.listadoMaestro) {
          await this.conexionContenedor.run(
            'INSERT INTO registros (texto, autor) VALUES (?, ?)',
            [item.texto, item.autor]
          );
        }
        await this.motorSqlite.saveToStore(nombreDB);
      }

      this.estadoBaseDatos = true;

    } catch (error) {
      console.error('Error al iniciar SQLite:', error);
      this.estadoBaseDatos = true;
    }
  }

  async obtenerCitas() {
    await this.iniciarDB();

    // WEB
    if (this.tipoSistema === 'web' || !this.conexionContenedor) {
      return this.listadoMaestro.map(c => ({
        id: c.id,
        frase: c.texto,
        autor: c.autor
      }));
    }

    // SQLITE
    const datos = await this.conexionContenedor.query('SELECT * FROM registros');
    return datos.values?.map(d => ({
      id: d.id,
      frase: d.texto,
      autor: d.autor
    })) || [];
  }

  async agregarCita(frase: string, autor: string) {
    if (this.tipoSistema === 'web' || !this.conexionContenedor) {
      this.listadoMaestro.push({
        id: Date.now(),
        texto: frase,
        autor
      });
      return;
    }

    await this.conexionContenedor.run(
      'INSERT INTO registros (texto, autor) VALUES (?, ?)',
      [frase, autor]
    );
    await this.motorSqlite.saveToStore('storage_evaluacion_db');
  }

  async eliminarCita(id: number) {
    if (this.tipoSistema === 'web' || !this.conexionContenedor) {
      this.listadoMaestro = this.listadoMaestro.filter(c => c.id !== id);
      return;
    }

    await this.conexionContenedor.run(
      'DELETE FROM registros WHERE id = ?',
      [id]
    );
    await this.motorSqlite.saveToStore('storage_evaluacion_db');
  }

  // Preferences

  async setPermitirBorrar(valor: boolean) {
    await Preferences.set({
      key: 'app_setting_delete_mode',
      value: JSON.stringify(valor)
    });
  }

  async getPermitirBorrar(): Promise<boolean> {
    const { value } = await Preferences.get({
      key: 'app_setting_delete_mode'
    });
    return value ? JSON.parse(value) : false;
  }
}
