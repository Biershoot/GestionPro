import api from './axios';

export interface Movimiento {
  id: number;
  producto_id: number;
  producto_nombre: string;
  producto_codigo: string;
  tipo: 'ENTRADA' | 'SALIDA';
  cantidad: number;
  motivo?: string;
  stock_anterior: number;
  stock_nuevo: number;
  usuario_nombre?: string;
  created_at: string;
}

export const movimientosApi = {
  getHistorial: (params?: {
    producto_id?: number;
    tipo?: 'ENTRADA' | 'SALIDA';
    fecha_desde?: string;
    fecha_hasta?: string;
    limit?: number;
    offset?: number;
  }) =>
    api
      .get<{ movimientos: Movimiento[]; total: number }>('/movimientos', { params })
      .then((r) => r.data),

  registrarEntrada: (data: { producto_id: number; cantidad: number; motivo?: string }) =>
    api.post('/movimientos/entrada', data).then((r) => r.data),

  registrarSalida: (data: { producto_id: number; cantidad: number; motivo?: string }) =>
    api.post('/movimientos/salida', data).then((r) => r.data),
};
