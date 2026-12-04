export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
}

export interface LoginRespuesta {
  mensaje: string;
  token: string;
  usuario: Usuario;
}

export interface Gasto {
  id: number;
  descripcion: string;
  monto: number;
  categoria: string;
  fecha: string;
  nota: string | null;
  foto_url: string | null;
}

export const CATEGORIAS = ['Alimentación', 'Transporte', 'Servicios', 'Entretenimiento', 'Otros'];

export interface NuevoGasto {
  descripcion: string;
  monto: number;
  categoria: string;
  fecha: string;
  nota?: string | null;
}
