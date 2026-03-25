import { useEffect, useState, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productosApi, ProductoForm } from '../api/productos';
import api from '../api/axios';

interface Categoria { id: number; nombre: string; }

export default function ProductoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState<ProductoForm>({
    codigo: '',
    nombre: '',
    descripcion: '',
    precio: 0,
    stock: 0,
    stock_minimo: 5,
    categoria_id: null,
  });
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categorias').then((r) => setCategorias(r.data));
  }, []);

  useEffect(() => {
    if (isEdit) {
      productosApi.getById(parseInt(id!))
        .then((p) => {
          setForm({
            codigo: p.codigo,
            nombre: p.nombre,
            descripcion: p.descripcion || '',
            precio: p.precio,
            stock: p.stock,
            stock_minimo: p.stock_minimo,
            categoria_id: p.categoria_id ?? null,
          });
        })
        .catch(() => setError('Error al cargar el producto'))
        .finally(() => setFetchLoading(false));
    }
  }, [id, isEdit]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: ['precio', 'stock', 'stock_minimo'].includes(name)
        ? parseFloat(value) || 0
        : name === 'categoria_id'
        ? value ? parseInt(value) : null
        : value,
    }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isEdit) {
        await productosApi.update(parseInt(id!), form);
      } else {
        await productosApi.create(form);
      }
      navigate('/productos');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg || 'Error al guardar el producto');
    } finally {
      setLoading(false);
    }
  }

  if (fetchLoading) return <div className="page-loading">Cargando...</div>;

  return (
    <div className="form-page">
      <div className="page-header">
        <h2>{isEdit ? 'Editar Producto' : 'Nuevo Producto'}</h2>
        <button className="btn btn-secondary" onClick={() => navigate('/productos')}>
          ← Volver
        </button>
      </div>

      <div className="card form-card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Código *</label>
              <input
                name="codigo"
                value={form.codigo}
                onChange={handleChange}
                placeholder="HAR-001"
                required
                disabled={isEdit}
              />
              {isEdit && <small>El código no puede modificarse una vez creado</small>}
            </div>

            <div className="form-group">
              <label>Nombre *</label>
              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                placeholder="Harina de Trigo 1kg"
                required
              />
            </div>

            <div className="form-group">
              <label>Precio (COP) *</label>
              <input
                name="precio"
                type="number"
                min="0"
                step="0.01"
                value={form.precio}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Categoría</label>
              <select name="categoria_id" value={form.categoria_id ?? ''} onChange={handleChange}>
                <option value="">Sin categoría</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>

            {!isEdit && (
              <div className="form-group">
                <label>Stock Inicial</label>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                />
              </div>
            )}

            <div className="form-group">
              <label>Stock Mínimo (alerta)</label>
              <input
                name="stock_minimo"
                type="number"
                min="1"
                value={form.stock_minimo}
                onChange={handleChange}
              />
            </div>

            <div className="form-group form-full">
              <label>Descripción</label>
              <textarea
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                placeholder="Descripción opcional del producto..."
                rows={3}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/productos')}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Guardando...' : isEdit ? 'Actualizar Producto' : 'Crear Producto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
