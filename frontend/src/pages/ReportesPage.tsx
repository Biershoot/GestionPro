import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { reportesApi, ReporteInventario } from '../api/reportes';
import '../styles/reportes.css';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4'];

export default function ReportesPage() {
  const [reporte, setReporte] = useState<ReporteInventario | null>(null);
  const [categorias, setCategorias] = useState<{ nombre: string; total_productos: number; valor_total: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([reportesApi.getInventario(), reportesApi.getCategorias()])
      .then(([rep, cats]) => {
        setReporte(rep);
        setCategorias(cats);
      })
      .catch(() => setError('Error al cargar reportes'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Generando reporte...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!reporte) return null;

  const { resumen, movimientos_7_dias, alertas_stock } = reporte;

  return (
    <div className="reportes-page">
      <div className="page-header">
        <h2>Reporte Operativo del Inventario</h2>
        <p className="page-subtitle">Estado consolidado — {new Date().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Resumen */}
      <div className="report-summary">
        <div className="summary-box">
          <div className="summary-label">Total Productos</div>
          <div className="summary-value">{resumen.total_productos}</div>
        </div>
        <div className="summary-box warn">
          <div className="summary-label">Stock Bajo / Sin Stock</div>
          <div className="summary-value">{resumen.stock_bajo} / {resumen.sin_stock}</div>
        </div>
        <div className="summary-box success">
          <div className="summary-label">Valor Inventario</div>
          <div className="summary-value">${resumen.valor_inventario.toLocaleString('es-CO')}</div>
        </div>
        <div className="summary-box info">
          <div className="summary-label">Movimientos Hoy</div>
          <div className="summary-value">↑{resumen.movimientos_hoy.entradas} ↓{resumen.movimientos_hoy.salidas}</div>
        </div>
      </div>

      <div className="reports-grid">
        {/* Movimientos 7 días */}
        <div className="card">
          <h3>Movimientos — Últimos 7 Días</h3>
          {movimientos_7_dias.length === 0 ? (
            <p className="empty-state">Sin movimientos en este período</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={movimientos_7_dias}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="entradas" fill="#22c55e" name="Entradas" radius={[4, 4, 0, 0]} />
                <Bar dataKey="salidas" fill="#ef4444" name="Salidas" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Valor por categoría */}
        {categorias.length > 0 && (
          <div className="card">
            <h3>Valor Inventario por Categoría</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={categorias.filter((c) => c.valor_total > 0)}
                  dataKey="valor_total"
                  nameKey="nombre"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ nombre, percent }) => `${nombre} ${(percent * 100).toFixed(0)}%`}
                >
                  {categorias.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => `$${val.toLocaleString('es-CO')}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Tabla de productos alertas */}
        {alertas_stock.length > 0 && (
          <div className="card report-full">
            <h3>🚨 Productos con Stock Crítico</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Stock Actual</th>
                  <th>Stock Mínimo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {alertas_stock.map((p) => (
                  <tr key={p.id}>
                    <td><code>{p.codigo}</code></td>
                    <td>{p.nombre}</td>
                    <td>{p.categoria_nombre || '—'}</td>
                    <td className={p.stock === 0 ? 'stock-zero' : 'stock-low'}><strong>{p.stock}</strong></td>
                    <td>{p.stock_minimo}</td>
                    <td>
                      {p.stock === 0 ? (
                        <span className="badge badge-danger">⛔ Sin Stock</span>
                      ) : (
                        <span className="badge badge-warning">⚠️ Bajo</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tabla por categorías */}
        <div className="card report-full">
          <h3>Estado por Categorías</h3>
          <table className="table">
            <thead>
              <tr><th>Categoría</th><th>Productos</th><th>Unidades Totales</th><th>Valor Total</th></tr>
            </thead>
            <tbody>
              {categorias.map((c, i) => (
                <tr key={i}>
                  <td>{c.nombre}</td>
                  <td>{c.total_productos}</td>
                  <td>{(c as { total_stock?: number }).total_stock ?? 0}</td>
                  <td>${c.valor_total.toLocaleString('es-CO')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
