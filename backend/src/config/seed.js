require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const bcrypt = require('bcryptjs');
const { db, initializeDatabase } = require('./database');

initializeDatabase();

// Seed default admin user
const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@gestionpro.com');
if (!adminExists) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (nombre, email, password) VALUES (?, ?, ?)').run('Administrador', 'admin@gestionpro.com', hash);
  console.log('✅ Usuario administrador creado: admin@gestionpro.com / admin123');
}

// Seed categories
const cats = ['Alimentos', 'Bebidas', 'Limpieza', 'Papelería', 'Otros'];
const insertCat = db.prepare('INSERT OR IGNORE INTO categorias (nombre) VALUES (?)');
cats.forEach(c => insertCat.run(c));
console.log('✅ Categorías creadas');

// Seed sample products
const sampleProducts = [
  { codigo: 'HAR-001', nombre: 'Harina de Trigo 1kg', descripcion: 'Harina para repostería', precio: 3500, stock: 25, stock_minimo: 10, categoria: 'Alimentos' },
  { codigo: 'LEC-002', nombre: 'Leche Entera 1L', descripcion: 'Leche pasteurizada', precio: 2800, stock: 3, stock_minimo: 5, categoria: 'Bebidas' },
  { codigo: 'ACE-003', nombre: 'Aceite Vegetal 500ml', descripcion: 'Aceite para cocina', precio: 4200, stock: 18, stock_minimo: 8, categoria: 'Alimentos' },
  { codigo: 'AZU-004', nombre: 'Azúcar Blanca 1kg', descripcion: 'Azúcar refinada', precio: 2500, stock: 2, stock_minimo: 10, categoria: 'Alimentos' },
  { codigo: 'DET-005', nombre: 'Detergente 500g', descripcion: 'Detergente en polvo', precio: 5500, stock: 12, stock_minimo: 5, categoria: 'Limpieza' },
];

const insertProd = db.prepare(`
  INSERT OR IGNORE INTO productos (codigo, nombre, descripcion, precio, stock, stock_minimo, categoria_id)
  VALUES (?, ?, ?, ?, ?, ?, (SELECT id FROM categorias WHERE nombre = ?))
`);

sampleProducts.forEach(p => {
  insertProd.run(p.codigo, p.nombre, p.descripcion, p.precio, p.stock, p.stock_minimo, p.categoria);
});
console.log('✅ Productos de ejemplo creados');

console.log('\n🚀 Seed completado. Puede iniciar el servidor con: npm run dev');
process.exit(0);
