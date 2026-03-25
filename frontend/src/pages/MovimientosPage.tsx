import { useEffect, useState, FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { movimientosApi, Movimiento } from '../api/movimientos';
import { productosApi, Producto } from '../api/productos';
import '../styles/movimientos.css';

export default function MovimientosPage() {
  const [searchParams] = useSearchParams();
  const tipoInicial = (searchParams.get('tipo') || '').toUpperCase() as 'ENTRADA' | 'SALIDA' | '';

  const [productos, setProductos] = useState<Producto[]>([]);
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [totalMovimientos, setTotalMovimientos] = useState(0);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    producto_id: '',
    tipo: tipoInicial || 'ENTRADA',
    cantidad: 1,
    motivo: '',
  });

  const [filtros, setFiltros] = useState({
    tipo: '',
    fecha_desde: '',
    fecha_hasta: '',
  });

  useEffect(() => {
    productosApi.getAll().then(setProductos);
    fetchMovimientos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchMovimientos() {
    setLoading(true);
    try {
      const res = await movimientosApi.getHistorial({
        tipo: (filtros.tipo as 'ENTRADA' | 'SALIDA') || undefined,
        fecha_desde: filtros.fecha_desde || undefined,
        fecha_hasta: filtros.fecha_hasta || undefined,
        limit: 30,
      });
      setMovimientos(res.movimientos);
      setTotalMovimientos(res.total);
    } catch {
      setError('Error al cargar movimientos');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');

    if (!form.producto_id) {
      setError('Seleccione un producto');
      return;
    }

    const payload = {
      producto_id: parseInt(form.producto_id),
      cantidad: form.cantidad,
      motivo: form.motivo || undefined,
    };

    try {
      setLoading(true);
      if (form.tipo === 'ENTRADA') {
        await movimientosApi.registrarEntrada(payload);
        setSuccessMsg(`Entrada registrada: +${form.cantidad} unidades`);
      } else {
        await movimientosApi.registrarSalida(payload);
        setSuccessMsg(`Salida registrada: -${form.cantidad} unidades`);
      }
      setForm((prev) => ({ ...prev, producto_id: '', cantidad: 1, motivo: '' }));
      setTimeout(() => setSuccessMsg(''), 4000);
      fetchMovimientos();
      productosApi.getAll().then(setProductos);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Error al registrar movimiento');
    } finally {
      setLoading(false);
    }
  }

  const productoSeleccionado = productos.find((p) => p.id === parseInt(form.producto_id));

  return (
    <div className="movimientos-page">
      <div className="page-header">
        <h2>Movimientos de Stock</h2>
        <p className="page-subtitle">Registrar entradas y salidas de mercancía</p>
      </div>

      <div className="movimientos-layout">
        {/* Form */}
        <div className="card movimiento-form-card">
          <h3>Registrar Movimiento</h3>

          {successMsg && <div className="alert alert-success">{successMsg}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="tipo-toggle">
              <button
                type="button"
                className={`tipo-btn ${form.tipo === 'ENTRADA' ? 'active-entrada' : ''}`}
                onClick={() => setForm((p) => ({ ...p, tipo: 'ENTRADA' }))}
              >
                + ENTRADA
              </button>
              <button
                type="button"
                className={`tipo-btn ${form.tipo === 'SALIDA' ? 'active-salida' : ''}`}
                onClick={() => setForm((p) => ({ ...p, tipo: 'SALIDA' }))}
              >
                − SALIDA
              </button>
            </div>

            <div className="form-group">
              <label>Producto *</label>
              <select
                value={form.producto_id}
                onChange={(e) => setForm((p) => ({ ...p, producto_id: e.target.value }))}
                required
              >
                <option value="">Seleccionar producto...</option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.codigo}] {p.nombre} — Stock: {p.stock}
                  </option>
                ))}
              </select>
              {productoSeleccionado && (
                <div className={`stock-info ${productoSeleccionado.stock <= productoSeleccionado.stock_minimo ? 'stock-warn' : ''}`}>
                  Stock actual: <strong>{productoSeleccionado.stock}</strong> unidades
                  {productoSeleccionado.stock <= productoSeleccionado.stock_minimo && ' ⚠️ Stock bajo'}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Cantidad *</label>
              <input
                type="number"
                min="1"
                value={form.cantidad}
                onChange={(e) => setForm((p) => ({ ...p, cantidad: parseInt(e.target.value) || 1 }))}
                required
              />
            </div>

            <div className="form-group">
              <label>Motivo</label>
              <input
                type="text"
                value={form.motivo}
                onChange={(e) => setForm((p) => ({ ...p, motivo: e.target.value }))}
                placeholder={form.tipo === 'ENTRADA' ? 'Ej: Compra proveedor' : 'Ej: Venta directa'}
              />
            </div>

            <button
              type="submit"
              className={`btn btn-full ${form.tipo === 'ENTRADA' ? 'btn-success' : 'btn-danger'}`}
              disabled={loading}
            >
              {loading ? 'Registrando...' : `Registrar ${form.tipo}`}
            </button>
          </form>
        </div>

        {/* History */}
        <div className="card historial-card">
          <div className="historial-header">
            <h3>Historial de Movimientos ({totalMovimientos})</h3>
            <div className="historial-filters">
              <select
                value={filtros.tipo}
                onChange={(e) => setFiltros((p) => ({ ...p, tipo: e.target.value }))}
              >
                <option value="">Todos</option>
                <option value="ENTRADA">Entradas</option>
                <option value="SALIDA">Salidas</option>
              </select>
              <input
                type="date"
                value={filtros.fecha_desde}
                onChange={(e) => setFiltros((p) => ({ ...p, fecha_desde: e.target.value }))}
              />
              <input
                type="date"
                value={filtros.fecha_hasta}
                onChange={(e) => setFiltros((p) => ({ ...p, fecha_hasta: e.target.value }))}
              />
              <button className="btn btn-secondary btn-sm" onClick={fetchMovimientos}>
                Filtrar
              </button>
            </div>
          </div>

          {loading ? (
            <div className="page-loading">Cargando historial...</div>
          ) : movimientos.length === 0 ? (
            <p className="empty-state">Sin movimientos registrados</p>
          ) : (
            <div className="movimientos-list">
              {movimientos.map((m) => (
                <div key={m.id} className={`movimiento-item ${m.tipo === 'ENTRADA' ? 'entrada' : 'salida'}`}>
                  <div className="mov-tipo-badge">{m.tipo === 'ENTRADA' ? '▲' : '▼'}</div>
                  <div className="mov-info">
                    <div className="mov-producto">{m.producto_nombre} <code>{m.producto_codigo}</code></div>
                    <div className="mov-detalle">
                      {m.motivo || (m.tipo === 'ENTRADA' ? 'Entrada de mercancía' : 'Salida')}
                    </div>
                    <div className="mov-fecha">{new Date(m.created_at).toLocaleString('es-CO')}</div>
                  </div>
                  <div className="mov-cantidad">
                    <div className={`qty ${m.tipo === 'ENTRADA' ? 'qty-pos' : 'qty-neg'}`}>
                      {m.tipo === 'ENTRADA' ? '+' : '-'}{m.cantidad}
                    </div>
                    <div className="stock-change">{m.stock_anterior} → {m.stock_nuevo}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
