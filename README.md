# GestionPro — Sistema de Administración de Inventarios

**Proyecto Integrador I — Desarrollo de Aplicaciones**
Alejandro Arango Calderón | IU Digital de Antioquia | Marzo 2026

---

## Descripción

GestionPro es una aplicación web de gestión de inventarios para Micropymes. Permite administrar el catálogo de productos, registrar entradas y salidas de stock, y generar reportes operativos en tiempo real.

---

## Arquitectura del Sistema

```
GestionPro/
├── backend/                    # Capa de Negocio (REST API)
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js     # Conexión SQLite + esquema E-R
│   │   │   └── seed.js         # Datos de prueba iniciales
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── productos.controller.js
│   │   │   ├── movimientos.controller.js
│   │   │   ├── reportes.controller.js
│   │   │   └── categorias.controller.js
│   │   ├── middleware/
│   │   │   └── auth.middleware.js  # Validación JWT
│   │   ├── routes/             # Definición de endpoints REST
│   │   └── server.js           # Punto de entrada Express
│   ├── data/gestionpro.db      # Base de datos SQLite (generada al ejecutar)
│   └── package.json
└── frontend/                   # Capa de Presentación (React)
    ├── src/
    │   ├── api/                # Clientes HTTP (Axios)
    │   ├── context/            # AuthContext (estado global)
    │   ├── components/         # Layout, ProtectedRoute
    │   ├── pages/              # Pantallas principales
    │   └── styles/             # CSS modular
    └── package.json
```

**Stack tecnológico:**
- **Frontend:** React 18 + TypeScript + Vite + Recharts
- **Backend:** Node.js + Express + JWT
- **Base de Datos:** SQLite (better-sqlite3)

---

## Cómo Ejecutar el Proyecto

### Requisitos previos
- Node.js >= 18
- npm >= 9

### 1. Backend

```bash
cd backend
npm install
node src/config/seed.js   # Inicializa DB y crea datos de prueba
npm run dev               # Servidor en http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # App en http://localhost:5173
```

### 3. Credenciales por defecto

| Campo    | Valor                     |
|----------|---------------------------|
| Email    | admin@gestionpro.com      |
| Password | admin123                  |

---

## Endpoints de la API REST

| Método | Ruta                         | Descripción              | Auth |
|--------|------------------------------|--------------------------|------|
| POST   | /api/auth/login              | Autenticación (RF01)     | No   |
| GET    | /api/auth/me                 | Datos del usuario actual | Sí   |
| GET    | /api/productos               | Listar / buscar          | Sí   |
| GET    | /api/productos/:id           | Consultar por ID         | Sí   |
| POST   | /api/productos               | Crear producto (RF02)    | Sí   |
| PUT    | /api/productos/:id           | Actualizar producto      | Sí   |
| DELETE | /api/productos/:id           | Eliminar producto        | Sí   |
| POST   | /api/movimientos/entrada     | Entrada de stock (RF03)  | Sí   |
| POST   | /api/movimientos/salida      | Salida de stock (RF04)   | Sí   |
| GET    | /api/movimientos             | Historial de logs (RF08) | Sí   |
| GET    | /api/reportes/inventario     | Reporte operativo (RF07) | Sí   |
| GET    | /api/reportes/categorias     | Reporte por categorías   | Sí   |
| GET    | /api/categorias              | Listar categorías        | Sí   |
| POST   | /api/categorias              | Crear categoría          | Sí   |

---

## Funcionalidades Implementadas

### RF01 — Autenticación
- Login con email y contraseña
- Token JWT con expiración de 8 horas
- Contraseña almacenada con bcrypt (hash)
- Guard de rutas: redirección automática a /login si no hay sesión

### RF02 — CRUD de Productos
- **Crear:** Formulario con validaciones (campos requeridos, código único, precio positivo)
- **Consultar:** Tabla con todos los productos y sus estados de stock
- **Actualizar:** Edición de nombre, precio, categoría y stock mínimo
- **Eliminar:** Confirmación previa, eliminación en cascada de movimientos

### RF03 — Entrada de Stock
- Registro sistematizado con producto, cantidad y motivo
- Actualización atómica de stock + creación de log (transacción SQLite)
- Validación: cantidad > 0

### RF04 — Salida de Stock
- Registro de bajas por venta, daño o merma
- Validación: no permite salidas mayores al stock disponible
- Mensaje informativo con stock actual cuando no hay suficiente

### RF05 — Alertas Visuales de Stock Bajo
- Productos con stock ≤ stock_mínimo se resaltan en amarillo en la tabla
- Productos con stock = 0 se resaltan en rojo con badge "Sin Stock"
- Sección dedicada en el Dashboard con lista de alertas activas
- KPI "Stock Bajo" en el panel principal

### RF06 — Buscador Dinámico
- Filtro por nombre o código (debounce 300ms)
- Checkbox para mostrar solo productos con stock bajo
- Filtros de historial por tipo y rango de fechas

### RF07 — Reporte Operativo
- KPIs: total productos, stock bajo, valor total del inventario, movimientos del día
- Gráfico de barras: entradas vs. salidas de los últimos 7 días
- Gráfico de torta: distribución del valor por categoría
- Tabla de productos en estado crítico
- Tabla resumen por categorías

### RF08 — Histórico de Logs
- Registro automático de cada movimiento con fecha, tipo, cantidades y usuario
- Filtros: por tipo (ENTRADA/SALIDA), producto y rango de fechas
- Visualización: stock anterior → stock nuevo en cada movimiento

---

## Errores Encontrados y Soluciones Aplicadas

### Error 1: `&&` no es válido en PowerShell
- **Descripción:** El operador `&&` para encadenar comandos no funciona en Windows PowerShell (solo en PowerShell 7+ o bash).
- **Síntoma:** `El token '&&' no es un separador de instrucciones válido en esta versión.`
- **Solución:** Usar `;` como separador en PowerShell: `cd backend; npm install`

### Error 2: Advertencia de deprecación `prebuild-install`
- **Descripción:** La dependencia `better-sqlite3` usa `prebuild-install@7.1.3` que está deprecated.
- **Síntoma:** `npm warn deprecated prebuild-install@7.1.3`
- **Solución:** Es solo una advertencia de npm, no afecta el funcionamiento. La librería compila los binarios nativos correctamente.

### Error 3: Codificación UTF-8 en Windows
- **Descripción:** La consola de Windows (cp1252) muestra caracteres especiales (ñ, tildes) con signos de interrogación cuando el servidor imprime logs.
- **Síntoma:** `ðŸš€ GestionPro API corriendo` en lugar de emojis correctos.
- **Solución:** Cosmético solamente — la API funciona correctamente. Para corregirlo: `[Console]::OutputEncoding = [System.Text.Encoding]::UTF8` en PowerShell.

### Error 4: Vulnerabilidades en dependencias de frontend (2 moderate)
- **Descripción:** `npm audit` reporta 2 vulnerabilidades moderadas en dependencias indirectas de Vite.
- **Solución:** Son vulnerabilidades en herramientas de desarrollo (no en producción). Se ejecuta `npm audit fix` si se requiere para entrega formal.

### Error 5: Concurrencia en operaciones de stock
- **Descripción:** Sin transacciones, era posible que una lectura del stock y su actualización quedaran desfasadas si dos peticiones llegaban simultáneamente.
- **Solución:** Se usa `db.transaction()` de better-sqlite3 para envolver el UPDATE de stock + INSERT en movimientos en una transacción atómica, garantizando consistencia.

---

## Pruebas Básicas Realizadas

| Caso de Prueba | Resultado |
|----------------|-----------|
| Login con credenciales correctas | ✅ Token JWT generado |
| Login con contraseña incorrecta | ✅ HTTP 401 con mensaje de error |
| Acceso a /api/productos sin token | ✅ HTTP 401 "Token de acceso requerido" |
| Crear producto con código duplicado | ✅ HTTP 409 "Ya existe un producto con ese código" |
| Crear producto sin nombre | ✅ HTTP 400 con validación |
| Registrar salida > stock disponible | ✅ HTTP 400 "Stock insuficiente" |
| Registrar entrada con cantidad 0 | ✅ HTTP 400 "La cantidad debe ser mayor a 0" |
| Eliminar producto existente | ✅ Eliminado con mensaje de confirmación |
| Buscar producto por código "HAR" | ✅ Retorna solo coincidencias |
| Reporte de inventario en bodega vacía | ✅ Retorna totales en 0 correctamente |
| CRUD completo (crear→actualizar→eliminar) | ✅ Todo OK (test automatizado ejecutado) |

---

*GestionPro v1.0 — Alejandro Arango Calderón — Marzo 2026*
