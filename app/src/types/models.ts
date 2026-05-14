import type { Timestamp } from 'firebase/firestore';

export type Rol = 'scouter' | 'padre' | 'joven';

export type Unidad = 'manada' | 'tropa' | 'escultas' | 'rovers';

export interface User {
  id: string;
  email: string;
  nombre: string;
  apellidos: string;
  rol: Rol;
  unidad?: Unidad;
  hijos?: string[];
  telefono?: string;
  fechaAlta: Timestamp;
  activo: boolean;
}

export type TipoActividad = 'reunion' | 'salida' | 'campamento' | 'evento';
export type EstadoActividad = 'borrador' | 'publicada' | 'cerrada';

export interface Actividad {
  id: string;
  titulo: string;
  descripcion: string;
  tipo: TipoActividad;
  fechaInicio: Timestamp;
  fechaFin: Timestamp;
  unidades: Unidad[];
  estado: EstadoActividad;
  presupuesto: number;
  gastosReales: number;
  driveFolderId?: string;
  creadoPor: string;
  creadoEn: Timestamp;
}

export interface RegistroAsistencia {
  userId: string;
  confirmado: boolean;
  asistio: boolean | null;
  fechaConfirmacion?: Timestamp;
  confirmadoPor?: string;
  notas?: string;
}

export type EstadoMaterial = 'disponible' | 'prestado' | 'roto' | 'baja';

export interface Material {
  id: string;
  nombre: string;
  descripcion?: string;
  categoria: string;
  estado: EstadoMaterial;
  cantidad: number;
  cantidadDisponible: number;
  imagen?: string;
}

export type EstadoPrestamo = 'activo' | 'devuelto' | 'perdido';

export interface Prestamo {
  id: string;
  materialId: string;
  userId: string;
  cantidad: number;
  fechaSalida: Timestamp;
  fechaDevolucionPrevista: Timestamp;
  fechaDevolucionReal?: Timestamp;
  estado: EstadoPrestamo;
}

export type CategoriaGasto = 'comida' | 'transporte' | 'material' | 'alquiler' | 'otro';

export interface Gasto {
  id: string;
  actividadId: string;
  concepto: string;
  importe: number;
  fecha: Timestamp;
  categoria: CategoriaGasto;
  driveFacturaId?: string;
  ocrData?: {
    fecha?: string;
    importe?: number;
    concepto?: string;
    proveedor?: string;
    nif?: string;
    confianza: number;
  };
  registradoPor: string;
  registradoEn: Timestamp;
}

export interface Foto {
  id: string;
  actividadId: string;
  driveFileId: string;
  thumbnailUrl: string;
  subidaPor: string;
  fechaSubida: Timestamp;
  visiblePara: Array<'padres' | 'scouters' | 'jovenes'>;
  descripcion?: string;
}
