const { db } = require('../config/database');

// RF07: Reporte operativo del inventario
function getReporteInventario(req, res) {
  const totalProductos = db.prepare('SELECT COUNT(*) AS total FROM productos').get().total;
  const stockBajo = db.prepare('SELECT COUNT(*) AS total FROM productos WHERE stock <= stock_minimo').get().total;
  const sinStock = db.prepare('SELECT COUNT(*) AS total FROM productos WHERE stock = 0').get().total;

  const valorTotal = db.prepare('SELECT COALESCE(SUM(stock * precio), 0) AS total FROM productos').get().total;

  const movimientosHoy = db.prepare(`
    SELECT
      COUNT(CASE WHEN tipo = 'ENTRADA' THEN 1 END) AS entradas,
      COUNT(CASE WHEN tipo = 'SALIDA' THEN 1 END) AS salidas,
      COALESCE(SUM(CASE WHEN tipo = 'SALIDA' THEN cantidad ELSE 0 END), 0) AS unidades_vendidas
    FROM movimientos WHERE DATE(created_at) = DATE('now')
  `).get();

  const movimientos7Dias = db.prepare(`
    SELECT
      DATE(created_at) AS fecha,
      COUNT(CASE WHEN tipo = 'ENTRADA' THEN 1 END) AS entradas,
      COUNT(CASE WHEN tipo = 'SALIDA' THEN 1 END) AS salidas
    FROM movimientos
    WHERE created_at >= DATE('now', '-6 days')
    GROUP BY DATE(created_at)
    ORDER BY fecha ASC
  `).all();

  const topProductos = db.prepare(`
    SELECT p.nombre, p.codigo, p.stock, p.precio, p.stock_minimo,
      COALESCE(SUM(CASE WHEN m.tipo = 'SALIDA' THEN m.cantidad ELSE 0 END), 0) AS total_salidas
    FROM productos p
    LEFT JOIN movimientos m ON p.id = m.producto_id
    GROUP BY p.id
    ORDER BY total_salidas DESC
    LIMIT 5
  `).all();

  const productosStockBajo = db.prepare(`
    SELECT p.*, c.nombre AS categoria_nombre
    FROM productos p
    LEFT JOIN categorias c ON p.categoria_id = c.id
    WHERE p.stock <= p.stock_minimo
    ORDER BY p.stock ASC
  `).all();

  res.json({
    resumen: {
      total_productos: totalProductos,
      stock_bajo: stockBajo,
      sin_stock: sinStock,
      valor_inventario: parseFloat(valorTotal.toFixed(2)),
      movimientos_hoy: movimientosHoy
    },
    movimientos_7_dias: movimientos7Dias,
    top_productos: topProductos,
    alertas_stock: productosStockBajo
  });
}

// Reporte por categorías
function getReporteCategorias(req, res) {
  const categorias = db.prepare(`
    SELECT c.nombre, COUNT(p.id) AS total_productos,
      COALESCE(SUM(p.stock), 0) AS total_stock,
      COALESCE(SUM(p.stock * p.precio), 0) AS valor_total
    FROM categorias c
    LEFT JOIN productos p ON c.id = p.categoria_id
    GROUP BY c.id
    ORDER BY valor_total DESC
  `).all();

  res.json(categorias);
}

module.exports = { getReporteInventario, getReporteCategorias };
