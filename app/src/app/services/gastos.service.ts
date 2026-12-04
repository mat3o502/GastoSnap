import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../config';
import { Gasto, NuevoGasto } from '../models/models';

@Injectable({ providedIn: 'root' })
export class GastosService {
  constructor(private http: HttpClient) {}

  listar(): Observable<Gasto[]> {
    return this.http.get<Gasto[]>(`${API_URL}/gastos`);
  }

  crear(gasto: NuevoGasto, foto: Blob | null): Observable<{ mensaje: string; id: number }> {
    const datos = new FormData();
    datos.append('descripcion', gasto.descripcion);
    datos.append('monto', String(gasto.monto));
    datos.append('categoria', gasto.categoria);
    datos.append('fecha', gasto.fecha);
    if (gasto.nota) {
      datos.append('nota', gasto.nota);
    }
    if (foto) {
      datos.append('foto', foto, 'recibo.jpg');
    }
    return this.http.post<{ mensaje: string; id: number }>(`${API_URL}/gastos`, datos);
  }

  eliminar(id: number): Observable<{ mensaje: string }> {
    return this.http.delete<{ mensaje: string }>(`${API_URL}/gastos/${id}`);
  }
}
