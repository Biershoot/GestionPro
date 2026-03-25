import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productosApi, Producto } from '../api/productos';
import '../styles/productos.css';

export default function ProductosPage() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [soloStockBajo, setSoloStockBajo] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchProductos = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await productosApi.getAll({
        q: busqueda || undefined,
        stock_bajo: soloStockBajo || undefined,
      });
      setProductos(data);
    } catch {
      setError('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  }, [busqueda, soloStockBajo]);

  useEffect(() => {
    const delay = setTimeout(fetchProductos, 300);
    return () => clearTimeout(delay);
  }, [fetchProductos]);

  async function handleDelete(producto: Producto) {
    if (!confirm(`¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`)) return;
    setDeletingId(producto.id);
    try {
      await productosApi.delete(producto.id);
      setSuccessMsg(`Producto "${producto.nombre}" eliminado`);
      setTimeout(() => setSuccessMsg(''), 3000);
      fetchProductos();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Error al eliminar el producto');
    } finally {
      setDeletingId(null);
    }
  }

  const stockBajoCount = productos.filter((p) => p.stock <= p.stock_minimo).length;

  return (
    <div className="productos-page">
      <div className="page-header">
        <div>
          <h2>Catálogo de Productos</h2>
          <p className="page-subtitle">
            {productos.length} producto{productos.length !== 1 ? 's' : ''}
            {stockBajoCount > 0 && (
              <span className="badge badge-danger"> · {stockBajoCount} con stock bajo</span>
            )}
          </p>
        </div>
        <Link to="/productos/nuevo" className="btn btn-primary">+ Nuevo Producto</Link>
      </div>

      {/* Filters */}
      <div className="filters">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          {busqueda && (
            <button className="clear-search" onClick={() => setBusqueda('')}>✕</button>
          )}
        </div>
        <label className="toggle-filter">
          <input
            type="checkbox"
            checked={soloStockBajo}
            onChange={(e) => setSoloStockBajo(e.target.checked)}
          />
          Solo stock bajo
        </label>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loading">Cargando productos...</div>
      ) : productos.length === 0 ? (
        <div className="empty-state-box">
          <p>📦 No se encontraron productos</p>
          <Link to="/productos/nuevo" className="btn btn-primary">Crear primer producto</Link>
        </div>
      ) : (
        <div className="productos-table-wrap">
          <table className="table productos-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Stock Mín.</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => {
                const stockBajo = p.stock <= p.stock_minimo;
                const sinStock = p.stock === 0;
                return (
                  <tr key={p.id} className={sinStock ? 'row-sin-stock' : stockBajo ? 'row-stock-bajo' : ''}>
                    <td><code className="codigo">{p.codigo}</code></td>
                    <td><strong>{p.nombre}</strong>{p.descripcion && <div className="desc">{p.descripcion}</div>}</td>
                    <td>{p.categoria_nombre || <span className="sin-cat">Sin categoría</span>}</td>
                    <td>${p.precio.toLocaleString('es-CO')}</td>
                    <td className={sinStock ? 'stock-zero' : stockBajo ? 'stock-low' : ''}>{p.stock}</td>
                    <td>{p.stock_minimo}</td>
                    <td>
                      {sinStock ? (
                        <span className="badge badge-danger">⛔ Sin Stock</span>
                      ) : stockBajo ? (
                        <span className="badge badge-warning">⚠️ Stock Bajo</span>
                      ) : (
                        <span className="badge badge-success">✅ Normal</span>
                      )}
                    </td>
                    <td className="acciones">
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => navigate(`/productos/${p.id}/editar`)}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(p)}
                        disabled={deletingId === p.id}
                      >
                        {deletingId === p.id ? '...' : 'Eliminar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
