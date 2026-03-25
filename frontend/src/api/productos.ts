import api from './axios';

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock: number;
  stock_minimo: number;
  categoria_id?: number;
  categoria_nombre?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductoForm {
  codigo: string;
  nombre: string;
  descripcion?: string;
  precio: number;
  stock?: number;
  stock_minimo?: number;
  categoria_id?: number | null;
}

export const productosApi = {
  getAll: (params?: { q?: string; categoria_id?: number; stock_bajo?: boolean }) =>
    api.get<Producto[]>('/productos', { params }).then((r) => r.data),

  getById: (id: number) => api.get<Producto>(`/productos/${id}`).then((r) => r.data),

  create: (data: ProductoForm) => api.post<Producto>('/productos', data).then((r) => r.data),

  update: (id: number, data: Partial<ProductoForm>) =>
    api.put<Producto>(`/productos/${id}`, data).then((r) => r.data),

  delete: (id: number) => api.delete(`/productos/${id}`).then((r) => r.data),
};
