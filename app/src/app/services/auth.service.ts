import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Preferences } from '@capacitor/preferences';
import { Observable, from, map, switchMap } from 'rxjs';
import { API_URL } from '../config';
import { LoginRespuesta, Usuario } from '../models/models';

const CLAVE_TOKEN = 'token';
const CLAVE_USUARIO = 'usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient) {}

  registro(nombre: string, correo: string, password: string): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${API_URL}/auth/registro`, { nombre, correo, password });
  }

  login(correo: string, password: string): Observable<LoginRespuesta> {
    return this.http.post<LoginRespuesta>(`${API_URL}/auth/login`, { correo, password }).pipe(
      switchMap((resp) =>
        from(this.guardarSesion(resp.token, resp.usuario)).pipe(map(() => resp))
      )
    );
  }

  async guardarSesion(token: string, usuario: Usuario): Promise<void> {
    await Preferences.set({ key: CLAVE_TOKEN, value: token });
    await Preferences.set({ key: CLAVE_USUARIO, value: JSON.stringify(usuario) });
  }

  async obtenerToken(): Promise<string | null> {
    const { value } = await Preferences.get({ key: CLAVE_TOKEN });
    return value;
  }

  async obtenerUsuario(): Promise<Usuario | null> {
    const { value } = await Preferences.get({ key: CLAVE_USUARIO });
    return value ? (JSON.parse(value) as Usuario) : null;
  }

  async haySesion(): Promise<boolean> {
    return !!(await this.obtenerToken());
  }

  async cerrarSesion(): Promise<void> {
    await Preferences.remove({ key: CLAVE_TOKEN });
    await Preferences.remove({ key: CLAVE_USUARIO });
  }
}
