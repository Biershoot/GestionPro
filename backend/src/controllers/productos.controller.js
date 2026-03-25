const { db } = require('../config/database');

const BASE_SELECT = `
  SELECT p.*, c.nombre AS categoria_nombre
  FROM productos p
  LEFT JOIN categorias c ON p.categoria_id = c.id
`;

// RF02 + RF06: Consultar todos los productos con búsqueda dinámica
function getAll(req, res) {
  const { q, categoria_id, stock_bajo } = req.query;
  let query = BASE_SELECT + ' WHERE 1=1';
  const params = [];

  if (q) {
    query += ' AND (p.nombre LIKE ? OR p.codigo LIKE ?)';
    params.push(`%${q}%`, `%${q}%`);
  }
  if (categoria_id) {
    query += ' AND p.categoria_id = ?';
    params.push(categoria_id);
  }
  if (stock_bajo === 'true') {
    query += ' AND p.stock <= p.stock_minimo';
  }

  query += ' ORDER BY p.nombre ASC';
  const productos = db.prepare(query).all(...params);
  res.json(productos);
}

// RF02: Consultar un producto por ID
function getById(req, res) {
  const producto = db.prepare(BASE_SELECT + ' WHERE p.id = ?').get(req.params.id);
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(producto);
}

// RF02: Crear producto
function create(req, res) {
  const { codigo, nombre, descripcion, precio, stock, stock_minimo, categoria_id } = req.body;

  if (!codigo || !nombre || precio === undefined) {
    return res.status(400).json({ error: 'Código, nombre y precio son requeridos' });
  }
  if (precio < 0) {
    return res.status(400).json({ error: 'El precio no puede ser negativo' });
  }
  if (stock !== undefined && stock < 0) {
    return res.status(400).json({ error: 'El stock no puede ser negativo' });
  }

  // Check duplicate code
  const exists = db.prepare('SELECT id FROM productos WHERE codigo = ?').get(codigo.trim().toUpperCase());
  if (exists) {
    return res.status(409).json({ error: `Ya existe un producto con el código ${codigo}` });
  }

  const stmt = db.prepare(`
    INSERT INTO productos (codigo, nombre, descripcion, precio, stock, stock_minimo, categoria_id)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    codigo.trim().toUpperCase(),
    nombre.trim(),
    descripcion?.trim() || null,
    parseFloat(precio),
    parseInt(stock ?? 0),
    parseInt(stock_minimo ?? 5),
    categoria_id || null
  );

  const newProduct = db.prepare(BASE_SELECT + ' WHERE p.id = ?').get(result.lastInsertRowid);
  res.status(201).json(newProduct);
}

// RF02: Actualizar producto
function update(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Producto no encontrado' });

  const { codigo, nombre, descripcion, precio, stock_minimo, categoria_id } = req.body;

  // Check duplicate code (excluding current)
  if (codigo && codigo.trim().toUpperCase() !== existing.codigo) {
    const dup = db.prepare('SELECT id FROM productos WHERE codigo = ? AND id != ?').get(codigo.trim().toUpperCase(), id);
    if (dup) return res.status(409).json({ error: `Ya existe un producto con el código ${codigo}` });
  }

  const stmt = db.prepare(`
    UPDATE productos
    SET codigo = ?, nombre = ?, descripcion = ?, precio = ?, stock_minimo = ?, categoria_id = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  stmt.run(
    (codigo?.trim().toUpperCase()) || existing.codigo,
    nombre?.trim() || existing.nombre,
    descripcion?.trim() ?? existing.descripcion,
    precio !== undefined ? parseFloat(precio) : existing.precio,
    stock_minimo !== undefined ? parseInt(stock_minimo) : existing.stock_minimo,
    categoria_id !== undefined ? (categoria_id || null) : existing.categoria_id,
    id
  );

  const updated = db.prepare(BASE_SELECT + ' WHERE p.id = ?').get(id);
  res.json(updated);
}

// RF02: Eliminar producto
function remove(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Producto no encontrado' });

  db.prepare('DELETE FROM productos WHERE id = ?').run(id);
  res.json({ message: `Producto "${existing.nombre}" eliminado correctamente` });
}

module.exports = { getAll, getById, create, update, remove };
