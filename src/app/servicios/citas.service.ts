import { Injectable } from '@angular/core';

export interface Cita {
  frase: string;
  autor: string;
}

@Injectable({
  providedIn: 'root'
})
export class CitasService {
  private LISTA_CITAS: Cita[] = [
    { frase: "La vida es lo que pasa mientras estás ocupado haciendo otros planes", autor: "John Lennon" },
    { frase: "No hay camino para la paz, la paz es el camino", autor: "Mahatma Gandhi" }
  ];

  obtenerCitas(): Cita[] {
    return this.LISTA_CITAS;
  }

  agregarCita(nuevaCita: Cita) {
    this.LISTA_CITAS.push(nuevaCita);
  }

  eliminarCita(indice: number) {
    this.LISTA_CITAS.splice(indice, 1);
  }

  obtenerAleatoria(): Cita {
    const indice = Math.floor(Math.random() * this.LISTA_CITAS.length);
    return this.LISTA_CITAS[indice];
  }
}