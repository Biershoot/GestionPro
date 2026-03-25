const { db } = require('../config/database');

// RF03: Registrar entrada de stock
function registrarEntrada(req, res) {
  const { producto_id, cantidad, motivo } = req.body;

  if (!producto_id || !cantidad) {
    return res.status(400).json({ error: 'producto_id y cantidad son requeridos' });
  }
  if (parseInt(cantidad) <= 0) {
    return res.status(400).json({ error: 'La cantidad debe ser mayor a 0' });
  }

  const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(producto_id);
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });

  const stockAnterior = producto.stock;
  const stockNuevo = stockAnterior + parseInt(cantidad);

  const transact = db.transaction(() => {
    db.prepare('UPDATE productos SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(stockNuevo, producto_id);
    const result = db.prepare(`
      INSERT INTO movimientos (producto_id, tipo, cantidad, motivo, stock_anterior, stock_nuevo, usuario_id)
      VALUES (?, 'ENTRADA', ?, ?, ?, ?, ?)
    `).run(producto_id, parseInt(cantidad), motivo?.trim() || 'Entrada de mercancía', stockAnterior, stockNuevo, req.user.id);
    return result.lastInsertRowid;
  });

  const movimientoId = transact();
  const movimiento = db.prepare(`
    SELECT m.*, p.nombre AS producto_nombre, p.codigo AS producto_codigo
    FROM movimientos m JOIN productos p ON m.producto_id = p.id
    WHERE m.id = ?
  `).get(movimientoId);

  res.status(201).json({ movimiento, stock_nuevo: stockNuevo });
}

// RF04: Registrar salida de stock
function registrarSalida(req, res) {
  const { producto_id, cantidad, motivo } = req.body;

  if (!producto_id || !cantidad) {
    return res.status(400).json({ error: 'producto_id y cantidad son requeridos' });
  }
  if (parseInt(cantidad) <= 0) {
    return res.status(400).json({ error: 'La cantidad debe ser mayor a 0' });
  }

  const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(producto_id);
  if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });

  if (parseInt(cantidad) > producto.stock) {
    return res.status(400).json({
      error: `Stock insuficiente. Stock actual: ${producto.stock}, cantidad solicitada: ${cantidad}`
    });
  }

  const stockAnterior = producto.stock;
  const stockNuevo = stockAnterior - parseInt(cantidad);

  const transact = db.transaction(() => {
    db.prepare('UPDATE productos SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(stockNuevo, producto_id);
    const result = db.prepare(`
      INSERT INTO movimientos (producto_id, tipo, cantidad, motivo, stock_anterior, stock_nuevo, usuario_id)
      VALUES (?, 'SALIDA', ?, ?, ?, ?, ?)
    `).run(producto_id, parseInt(cantidad), motivo?.trim() || 'Salida por venta', stockAnterior, stockNuevo, req.user.id);
    return result.lastInsertRowid;
  });

  const movimientoId = transact();
  const movimiento = db.prepare(`
    SELECT m.*, p.nombre AS producto_nombre, p.codigo AS producto_codigo
    FROM movimientos m JOIN productos p ON m.producto_id = p.id
    WHERE m.id = ?
  `).get(movimientoId);

  res.status(201).json({ movimiento, stock_nuevo: stockNuevo });
}

// RF08: Historial de movimientos con filtros
function getHistorial(req, res) {
  const { producto_id, tipo, fecha_desde, fecha_hasta, limit = 50, offset = 0 } = req.query;

  let query = `
    SELECT m.*, p.nombre AS producto_nombre, p.codigo AS producto_codigo, u.nombre AS usuario_nombre
    FROM movimientos m
    JOIN productos p ON m.producto_id = p.id
    LEFT JOIN users u ON m.usuario_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (producto_id) { query += ' AND m.producto_id = ?'; params.push(producto_id); }
  if (tipo) { query += ' AND m.tipo = ?'; params.push(tipo.toUpperCase()); }
  if (fecha_desde) { query += ' AND DATE(m.created_at) >= ?'; params.push(fecha_desde); }
  if (fecha_hasta) { query += ' AND DATE(m.created_at) <= ?'; params.push(fecha_hasta); }

  query += ' ORDER BY m.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  const movimientos = db.prepare(query).all(...params);

  // Count total
  let countQuery = 'SELECT COUNT(*) AS total FROM movimientos m WHERE 1=1';
  const countParams = [];
  if (producto_id) { countQuery += ' AND m.producto_id = ?'; countParams.push(producto_id); }
  if (tipo) { countQuery += ' AND m.tipo = ?'; countParams.push(tipo.toUpperCase()); }
  if (fecha_desde) { countQuery += ' AND DATE(m.created_at) >= ?'; countParams.push(fecha_desde); }
  if (fecha_hasta) { countQuery += ' AND DATE(m.created_at) <= ?'; countParams.push(fecha_hasta); }

  const { total } = db.prepare(countQuery).get(...countParams);

  res.json({ movimientos, total, limit: parseInt(limit), offset: parseInt(offset) });
}

module.exports = { registrarEntrada, registrarSalida, getHistorial };
