const { db } = require('../config/database');

function getAll(req, res) {
  const categorias = db.prepare('SELECT * FROM categorias ORDER BY nombre ASC').all();
  res.json(categorias);
}

function create(req, res) {
  const { nombre, descripcion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });

  const exists = db.prepare('SELECT id FROM categorias WHERE nombre = ?').get(nombre.trim());
  if (exists) return res.status(409).json({ error: 'Ya existe una categoría con ese nombre' });

  const result = db.prepare('INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)').run(nombre.trim(), descripcion?.trim() || null);
  const cat = db.prepare('SELECT * FROM categorias WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(cat);
}

function update(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM categorias WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Categoría no encontrada' });

  const { nombre, descripcion } = req.body;
  db.prepare('UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?').run(
    nombre?.trim() || existing.nombre,
    descripcion?.trim() ?? existing.descripcion,
    id
  );

  res.json(db.prepare('SELECT * FROM categorias WHERE id = ?').get(id));
}

function remove(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM categorias WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Categoría no encontrada' });

  db.prepare('UPDATE productos SET categoria_id = NULL WHERE categoria_id = ?').run(id);
  db.prepare('DELETE FROM categorias WHERE id = ?').run(id);
  res.json({ message: `Categoría "${existing.nombre}" eliminada` });
}

module.exports = { getAll, create, update, remove };
