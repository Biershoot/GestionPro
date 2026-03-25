import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { reportesApi, ReporteInventario } from '../api/reportes';
import '../styles/dashboard.css';

export default function DashboardPage() {
  const [reporte, setReporte] = useState<ReporteInventario | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    reportesApi.getInventario()
      .then(setReporte)
      .catch(() => setError('Error al cargar el reporte'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading">Cargando dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!reporte) return null;

  const { resumen, movimientos_7_dias, top_productos, alertas_stock } = reporte;

  return (
    <div className="dashboard">
      <div className="page-header">
        <h2>Panel de Control</h2>
        <p className="page-subtitle">Resumen del estado actual del inventario</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon blue">📦</div>
          <div>
            <div className="kpi-value">{resumen.total_productos}</div>
            <div className="kpi-label">Total Productos</div>
          </div>
        </div>
        <div className={`kpi-card ${resumen.stock_bajo > 0 ? 'alert-card' : ''}`}>
          <div className="kpi-icon red">⚠️</div>
          <div>
            <div className="kpi-value">{resumen.stock_bajo}</div>
            <div className="kpi-label">Stock Bajo</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon green">📈</div>
          <div>
            <div className="kpi-value">{resumen.movimientos_hoy.entradas}</div>
            <div className="kpi-label">Entradas Hoy</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon orange">📉</div>
          <div>
            <div className="kpi-value">{resumen.movimientos_hoy.salidas}</div>
            <div className="kpi-label">Salidas Hoy</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon purple">💰</div>
          <div>
            <div className="kpi-value">
              ${resumen.valor_inventario.toLocaleString('es-CO')}
            </div>
            <div className="kpi-label">Valor Inventario</div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <Link to="/movimientos?tipo=entrada" className="action-btn green">
          <span>+</span> Registrar Entrada
        </Link>
        <Link to="/movimientos?tipo=salida" className="action-btn red">
          <span>−</span> Registrar Salida
        </Link>
        <Link to="/productos/nuevo" className="action-btn blue">
          <span>+</span> Nuevo Producto
        </Link>
      </div>

      <div className="dashboard-grid">
        {/* Chart */}
        <div className="card chart-card">
          <h3>Movimientos - Últimos 7 Días</h3>
          {movimientos_7_dias.length === 0 ? (
            <p className="empty-state">Sin movimientos registrados</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={movimientos_7_dias}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="fecha" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="entradas" fill="#22c55e" name="Entradas" radius={[4, 4, 0, 0]} />
                <Bar dataKey="salidas" fill="#ef4444" name="Salidas" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Alertas de stock bajo */}
        {alertas_stock.length > 0 && (
          <div className="card alert-stock-card">
            <h3>🚨 Alertas de Stock Bajo</h3>
            <div className="alert-list">
              {alertas_stock.map((p) => (
                <div key={p.id} className={`alert-item ${p.stock === 0 ? 'sin-stock' : ''}`}>
                  <div>
                    <div className="alert-product-name">{p.nombre}</div>
                    <div className="alert-product-code">{p.codigo}</div>
                  </div>
                  <div className="alert-stock-badge">
                    {p.stock === 0 ? '⛔ Sin Stock' : `⚠️ ${p.stock} uds`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top productos */}
        <div className="card">
          <h3>Top Productos por Ventas</h3>
          {top_productos.length === 0 ? (
            <p className="empty-state">Sin datos de ventas</p>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Producto</th><th>Stock</th><th>Salidas</th></tr>
              </thead>
              <tbody>
                {top_productos.map((p) => (
                  <tr key={p.codigo}>
                    <td>{p.nombre}</td>
                    <td>{p.stock}</td>
                    <td>{p.total_salidas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
