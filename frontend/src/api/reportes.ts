import api from './axios';

export interface ReporteInventario {
  resumen: {
    total_productos: number;
    stock_bajo: number;
    sin_stock: number;
    valor_inventario: number;
    movimientos_hoy: { entradas: number; salidas: number; unidades_vendidas: number };
  };
  movimientos_7_dias: { fecha: string; entradas: number; salidas: number }[];
  top_productos: { nombre: string; codigo: string; stock: number; precio: number; total_salidas: number }[];
  alertas_stock: { id: number; nombre: string; codigo: string; stock: number; stock_minimo: number; categoria_nombre?: string }[];
}

export const reportesApi = {
  getInventario: () => api.get<ReporteInventario>('/reportes/inventario').then((r) => r.data),
  getCategorias: () => api.get('/reportes/categorias').then((r) => r.data),
};
