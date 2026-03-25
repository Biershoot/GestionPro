<div align="center">

# 📦 GestionPro

### Sistema de Administración de Inventarios para Micropymes

![Version](https://img.shields.io/badge/versión-1.0.0-6366f1?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

<br/>

> **GestionPro** es una aplicación web full-stack que digitaliza el control de inventarios
> de pequeñas y medianas empresas, eliminando el uso de cuadernos físicos y hojas de Excel
> mediante una interfaz moderna, segura y en tiempo real.

<br/>

**[🚀 Inicio Rápido](#-inicio-rápido) · [📐 Arquitectura](#-arquitectura) · [✨ Funcionalidades](#-funcionalidades) · [📡 API Reference](#-api-reference) · [🧪 Pruebas](#-pruebas-realizadas) · [🐛 Errores y Soluciones](#-errores-encontrados-y-soluciones)**

</div>

---

## 📌 Contexto del Proyecto

| Campo | Detalle |
|---|---|
| **Proyecto** | Proyecto Integrador I — Desarrollo de Aplicaciones |
| **Institución** | IU Digital de Antioquia |
| **Estudiante** | Alejandro Arango Calderón |
| **Programa** | Ingeniería de Software y Datos |
| **Fecha** | Marzo 2026 |

---

## 🎯 Problema que Resuelve

Las Micropymes en Colombia gestionan su inventario de forma **manual** (cuadernos, Excel local), lo que genera:

- ❌ Pérdidas por vencimiento de productos no detectados a tiempo
- ❌ Stock-out que ocasiona pérdida de ventas
- ❌ Descuadres entre inventario físico y registros contables
- ❌ Sin trazabilidad de quién movió qué y cuándo

**GestionPro** resuelve todo esto con un sistema centralizado, seguro y accesible desde cualquier navegador.

---

## ✨ Funcionalidades

<table>
<tr>
<td width="50%">

### 🔐 Autenticación Segura (RF01)
- Login con email y contraseña
- Token JWT con expiración de 8 horas
- Contraseñas hasheadas con **bcrypt**
- Protección automática de todas las rutas

</td>
<td width="50%">

### 📦 CRUD de Productos (RF02)
- Crear productos con código único, precio y categoría
- Consultar catálogo completo con paginación
- Actualizar cualquier campo en tiempo real
- Eliminar con confirmación previa

</td>
</tr>
<tr>
<td>

### 📈 Entradas de Stock (RF03)
- Registro sistematizado de mercancía recibida
- Campo de motivo (proveedor, devolución, etc.)
- Actualización **atómica** con log automático
- Validación: cantidad debe ser mayor a 0

</td>
<td>

### 📉 Salidas de Stock (RF04)
- Registro de bajas por venta, daño o merma
- Bloquea salidas si el stock es insuficiente
- Muestra stock disponible antes de confirmar

</td>
</tr>
<tr>
<td>

### 🚨 Alertas Visuales (RF05)
- Fila **amarilla** para productos en stock bajo
- Fila **roja** para productos sin stock
- Badge `⛔ Sin Stock` / `⚠️ Stock Bajo`
- Sección de alertas activas en el Dashboard

</td>
<td>

### 🔍 Buscador Dinámico (RF06)
- Filtro en tiempo real por nombre o código
- Debounce de 300ms para mejor rendimiento
- Filtro adicional de "solo stock bajo"
- Búsqueda sin necesidad de presionar Enter

</td>
</tr>
<tr>
<td>

### 📋 Reporte Operativo (RF07)
- KPIs: total productos, valor inventario, movimientos del día
- Gráfico de barras: entradas vs. salidas (7 días)
- Gráfico de torta: distribución por categoría
- Tabla de productos en estado crítico

</td>
<td>

### 📜 Histórico de Logs (RF08)
- Registro automático de cada movimiento
- Cada log guarda: fecha, tipo, usuario, stock anterior → nuevo
- Filtros por tipo, producto y rango de fechas
- Trazabilidad completa de auditoría

</td>
</tr>
</table>

---

## 📐 Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    CAPA DE PRESENTACIÓN                     │
│              React 18 + TypeScript + Vite                   │
│    Login │ Dashboard │ Productos │ Movimientos │ Reportes    │
└──────────────────────┬──────────────────────────────────────┘
                       │  HTTP / JSON (Axios + JWT)
┌──────────────────────▼──────────────────────────────────────┐
│                   CAPA DE NEGOCIO                           │
│              Node.js + Express REST API                     │
│   Auth │ Productos │ Movimientos │ Reportes │ Categorías     │
└──────────────────────┬──────────────────────────────────────┘
                       │  better-sqlite3 (síncrono)
┌──────────────────────▼──────────────────────────────────────┐
│                  CAPA DE PERSISTENCIA                       │
│                   SQLite Database                           │
│    users │ productos │ movimientos │ categorias             │
└─────────────────────────────────────────────────────────────┘
```

### Modelo Entidad-Relación

```
┌──────────┐       ┌─────────────┐       ┌──────────────┐
│  users   │       │  productos  │       │  categorias  │
├──────────┤       ├─────────────┤       ├──────────────┤
│ id       │       │ id          │◄──────│ id           │
│ nombre   │       │ codigo      │       │ nombre       │
│ email    │       │ nombre      │       │ descripcion  │
│ password │       │ precio      │       └──────────────┘
│ created  │       │ stock       │
└────┬─────┘       │ stock_min   │
     │             │ categoria_id│
     │             └──────┬──────┘
     │                    │
     │       ┌────────────▼────────┐
     │       │    movimientos      │
     └──────►├─────────────────────┤
             │ id                  │
             │ producto_id         │
             │ tipo (ENTRADA/SAL.) │
             │ cantidad            │
             │ motivo              │
             │ stock_anterior      │
             │ stock_nuevo         │
             │ usuario_id          │
             │ created_at          │
             └─────────────────────┘
```

### Estructura de Directorios

```
GestionPro/
│
├── 📁 backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js        ← Esquema SQLite + init
│   │   │   └── seed.js            ← Datos de prueba
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── productos.controller.js
│   │   │   ├── movimientos.controller.js
│   │   │   ├── reportes.controller.js
│   │   │   └── categorias.controller.js
│   │   ├── middleware/
│   │   │   └── auth.middleware.js ← Validación JWT
│   │   ├── routes/                ← Definición de endpoints
│   │   └── server.js              ← Punto de entrada
│   └── package.json
│
└── 📁 frontend/
    ├── src/
    │   ├── api/                   ← Clientes HTTP (Axios)
    │   │   ├── axios.ts           ← Interceptores JWT
    │   │   ├── productos.ts
    │   │   ├── movimientos.ts
    │   │   └── reportes.ts
    │   ├── context/
    │   │   └── AuthContext.tsx    ← Estado global de sesión
    │   ├── components/
    │   │   ├── Layout.tsx         ← Sidebar + navegación
    │   │   └── ProtectedRoute.tsx ← Guard de rutas
    │   ├── pages/
    │   │   ├── LoginPage.tsx
    │   │   ├── DashboardPage.tsx
    │   │   ├── ProductosPage.tsx
    │   │   ├── ProductoFormPage.tsx
    │   │   ├── MovimientosPage.tsx
    │   │   └── ReportesPage.tsx
    │   └── styles/                ← CSS modular por pantalla
    └── package.json
```

---

## 🚀 Inicio Rápido

### Requisitos Previos

- ![Node](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white) Node.js versión 18 o superior
- ![npm](https://img.shields.io/badge/npm-%3E%3D9-CB3837?logo=npm&logoColor=white) npm versión 9 o superior

### 1️⃣ Clonar el repositorio

```bash
git clone https://github.com/Biershoot/GestionPro.git
cd GestionPro
```

### 2️⃣ Configurar y arrancar el Backend

```bash
cd backend
npm install
node src/config/seed.js    # Crea la DB y carga datos de prueba
npm run dev                # Servidor en http://localhost:3001
```

### 3️⃣ Configurar y arrancar el Frontend

```bash
# En una nueva terminal
cd frontend
npm install
npm run dev                # App en http://localhost:5173
```

### 4️⃣ Abrir en el navegador

```
http://localhost:5173
```

### 🔑 Credenciales por Defecto

```
Email:      admin@gestionpro.com
Contraseña: admin123
```

> ⚠️ Para cambiar el JWT secret, editar el archivo `backend/.env`

---

## 📡 API Reference

### Autenticación

| Método | Endpoint | Descripción | Body |
|--------|----------|-------------|------|
| `POST` | `/api/auth/login` | Iniciar sesión | `{ email, password }` |
| `GET` | `/api/auth/me` | Obtener usuario actual | — |

### Productos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/productos` | Listar todos (soporta `?q=`, `?stock_bajo=true`) |
| `GET` | `/api/productos/:id` | Consultar por ID |
| `POST` | `/api/productos` | Crear nuevo producto |
| `PUT` | `/api/productos/:id` | Actualizar producto |
| `DELETE` | `/api/productos/:id` | Eliminar producto |

### Movimientos de Stock

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `POST` | `/api/movimientos/entrada` | Registrar entrada de mercancía |
| `POST` | `/api/movimientos/salida` | Registrar salida de mercancía |
| `GET` | `/api/movimientos` | Historial (soporta filtros de fecha y tipo) |

### Reportes

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/reportes/inventario` | Reporte completo con KPIs y gráficos |
| `GET` | `/api/reportes/categorias` | Reporte agrupado por categoría |

### Categorías

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/categorias` | Listar categorías |
| `POST` | `/api/categorias` | Crear categoría |
| `PUT` | `/api/categorias/:id` | Actualizar |
| `DELETE` | `/api/categorias/:id` | Eliminar |

> 🔒 Todos los endpoints (excepto `/api/auth/login`) requieren header:
> ```
> Authorization: Bearer <token>
> ```

---

## 🧪 Pruebas Realizadas

### Prueba de Integración Completa (Automatizada)

Se ejecutó el siguiente flujo completo contra la API en tiempo real:

```
✅ CREAR    → Producto de Prueba [ID=6]         → HTTP 201
✅ ACTUALIZAR → Precio: $1000 → $1500           → HTTP 200
✅ ENTRADA STOCK → +5 unidades → stock_nuevo=15  → HTTP 201
✅ SALIDA STOCK  → -3 unidades → stock_nuevo=12  → HTTP 201
✅ ELIMINAR → "Producto eliminado correctamente" → HTTP 200
```

### Tabla de Casos de Prueba

| # | Caso de Prueba | Entrada | Resultado Esperado | Estado |
|---|----------------|---------|-------------------|--------|
| 1 | Login correcto | `admin@gestionpro.com / admin123` | Token JWT generado | ✅ PASS |
| 2 | Login incorrecto | `admin / wrong` | HTTP 401 | ✅ PASS |
| 3 | Acceso sin token | `GET /api/productos` (sin header) | HTTP 401 | ✅ PASS |
| 4 | Código duplicado | `POST` con código ya existente | HTTP 409 | ✅ PASS |
| 5 | Campos vacíos | `POST` sin nombre | HTTP 400 | ✅ PASS |
| 6 | Salida > stock | Salida de 100 con stock=3 | HTTP 400 "Stock insuficiente" | ✅ PASS |
| 7 | Cantidad inválida | Entrada con `cantidad=0` | HTTP 400 | ✅ PASS |
| 8 | Búsqueda dinámica | `?q=HAR` | Solo productos que contienen "HAR" | ✅ PASS |
| 9 | Filtro stock bajo | `?stock_bajo=true` | Solo productos con stock ≤ mínimo | ✅ PASS |
| 10 | Reporte vacío | Sin productos en DB | Totales en 0 sin errores | ✅ PASS |

---

## 🐛 Errores Encontrados y Soluciones

### 🔴 Error 1 — Operador `&&` no válido en PowerShell

> **Contexto:** Al intentar encadenar comandos en la terminal durante el desarrollo.

```powershell
# ❌ Error
cd backend && npm install
# "El token '&&' no es un separador de instrucciones válido"

# ✅ Solución
cd backend; npm install
```

**Causa raíz:** PowerShell clásico (v5) no soporta `&&`. Solo disponible en PowerShell 7+.

---

### 🟡 Error 2 — Advertencia `prebuild-install` deprecated

> **Contexto:** `npm install` en el backend muestra una advertencia.

```
npm warn deprecated prebuild-install@7.1.3: No longer maintained.
```

**Impacto:** Ninguno en producción. La librería `better-sqlite3` compila sus binarios nativos correctamente.
**Solución:** Advertencia cosmética. Se monitorea para actualizaciones futuras de la dependencia.

---

### 🟡 Error 3 — Codificación UTF-8 en consola Windows

> **Contexto:** Los emojis y caracteres especiales en los logs del servidor aparecen distorsionados.

```
# ❌ Salida en consola Windows (cp1252)
ðŸš€ GestionPro API corriendo en http://localhost:3001

# ✅ Salida esperada
🚀 GestionPro API corriendo en http://localhost:3001
```

**Solución:** La API funciona correctamente. Para corregir la visualización en PowerShell:
```powershell
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
```

---

### 🔴 Error 4 — Race condition en actualización de stock

> **Contexto:** Sin transacciones, dos peticiones simultáneas podían generar inconsistencias en el stock.

```javascript
// ❌ Código vulnerable (dos operaciones independientes)
db.prepare('UPDATE productos SET stock = ? WHERE id = ?').run(nuevoStock, id);
db.prepare('INSERT INTO movimientos ...').run(...);

// ✅ Solución: transacción atómica
const transact = db.transaction(() => {
  db.prepare('UPDATE productos SET stock = ? WHERE id = ?').run(nuevoStock, id);
  db.prepare('INSERT INTO movimientos ...').run(...);
});
transact();
```

**Resultado:** Garantía de consistencia total en la base de datos usando `db.transaction()` de `better-sqlite3`.

---

### 🟡 Error 5 — 2 vulnerabilidades moderadas en dependencias de desarrollo

> **Contexto:** `npm audit` reporta vulnerabilidades en el frontend.

**Análisis:** Afectan únicamente herramientas de desarrollo de Vite (no al bundle de producción).
**Solución:** Se documenta para revisión. Se ejecuta `npm audit fix` si se requiere para despliegue formal.

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Versión | Propósito |
|------|-----------|---------|-----------|
| Frontend | React | 18.2 | Interfaz de usuario reactiva |
| Frontend | TypeScript | 5.2 | Tipado estático |
| Frontend | Vite | 5.2 | Bundler ultrarrápido |
| Frontend | Recharts | 2.12 | Gráficos del reporte |
| Frontend | Axios | 1.6 | Cliente HTTP con interceptores |
| Frontend | React Router | 6.22 | Navegación SPA |
| Backend | Node.js | ≥18 | Entorno de ejecución |
| Backend | Express | 4.18 | Framework REST API |
| Backend | better-sqlite3 | 9.4 | ORM síncrono SQLite |
| Backend | jsonwebtoken | 9.0 | Autenticación JWT |
| Backend | bcryptjs | 2.4 | Hash de contraseñas |
| Base de datos | SQLite | 3.x | Persistencia relacional |

---

## 📋 Requerimientos Implementados

### Funcionales ✅

| ID | Nombre | Prioridad | Estado |
|----|--------|-----------|--------|
| RF01 | Autenticación | 🔴 Alta | ✅ Implementado |
| RF02 | CRUD Productos | 🔴 Alta | ✅ Implementado |
| RF03 | Entrada Stock | 🔴 Alta | ✅ Implementado |
| RF04 | Salida Stock | 🔴 Alta | ✅ Implementado |
| RF05 | Alertas Visuales | 🔴 Alta | ✅ Implementado |
| RF06 | Buscador Dinámico | 🟡 Media | ✅ Implementado |
| RF07 | Reporte Operativo | 🟡 Media | ✅ Implementado |
| RF08 | Histórico de Logs | 🟢 Baja | ✅ Implementado |

### No Funcionales ✅

| ID | Nombre | Estado |
|----|--------|--------|
| RNF01 | Portabilidad (cualquier navegador moderno) | ✅ |
| RNF02 | Responsividad (smartphones y tablets) | ✅ |
| RNF03 | Seguridad (bcrypt + JWT) | ✅ |
| RNF04 | Usabilidad (diseño intuitivo) | ✅ |
| RNF05 | Rendimiento < 2s (SQLite síncrono) | ✅ |

---

<div align="center">

**GestionPro v1.0** · Alejandro Arango Calderón · IU Digital de Antioquia · Marzo 2026

![Made with](https://img.shields.io/badge/Hecho%20con-❤️%20y%20Node.js-339933?style=flat-square)

</div>
