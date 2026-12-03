# Athlex Store — Frontend React

Tienda deportiva online desarrollada con React, React Router y React Bootstrap, integrada con un backend REST Spring Boot + PostgreSQL mediante JWT.

## Descripción

El frontend permite:

- Explorar el catálogo público con búsqueda, filtros por categoría y ofertas.
- Ver el detalle de cada producto y administrar un carrito persistente.
- Registrarse, iniciar sesión y mantener la sesión con JWT.
- Finalizar compras reales contra el backend (creación de boletas y descuento de stock).
- Administrar productos y ventas desde un panel según el rol.
- Restringir vistas y acciones para Administrador, Vendedor y Cliente.

## Requisitos

- Node.js 18 o superior.
- npm.
- Backend Athlex Store en ejecución (`http://localhost:4040`).

## Configuración

Copie `.env.example` como `.env` en la raíz del proyecto:

```powershell
Copy-Item .env.example .env
```

Contenido:

```bash
REACT_APP_API_URL=http://localhost:4040/api/v1
```

Si no se define, el cliente usa `http://localhost:4040/api/v1` por defecto.

## Comandos

```bash
npm install
npm start
npm run build
npm test
```

- `npm start`: servidor de desarrollo en `http://localhost:3000`.
- `npm run build`: build de producción.
- `npm test`: pruebas con Jasmine/Karma.

En Windows, si PowerShell bloquea `npm.ps1`, use `npm.cmd`.

## Cuentas de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@duoc.cl` | `admin123` |
| Vendedor | `vendedor@duoc.cl` | `vendedor1` |
| Cliente | `cliente@duoc.cl` | `client1` |

## Integración con el backend

| Archivo | Responsabilidad |
|---|---|
| `src/services/api.js` | Cliente fetch, token Bearer, `ApiError`, detección de fallos de conexión. |
| `src/services/athlexApi.js` | Funciones por recurso: auth, productos, categorías, boletas y usuarios. |
| `src/services/adaptadores.js` | Normalización de datos de la API al formato de las vistas. |
| `src/utils/sesion.js` | Persistencia de token y sesión en `localStorage`. |
| `src/App.js` | Carga de catálogo, rehidratación de sesión, rutas y operaciones. |

### Endpoints consumidos

- `POST /auth/login`, `POST /auth/register`, `GET /auth/me`.
- `GET /productos`, `GET /productos/{id}`, `POST/PUT/DELETE /productos`.
- `GET /categorias`.
- `GET /boletas`, `POST /boletas`, `PATCH /boletas/{id}/estado`, `DELETE /boletas/{id}`.

## Roles y rutas

| Ruta | Acceso |
|---|---|
| `/` | Login y registro; redirige según el rol. |
| `/home`, `/productos`, `/categorias`, `/ofertas`, `/nosotros`, `/contacto` | Público (con sesión para comprar). |
| `/productos/:id` | Público. |
| `/carrito` | Cliente. |
| `/checkout` | Cliente autenticado. |
| `/compra-exitosa`, `/compra-fallida` | Cliente. |
| `/admin` | Administrador y Vendedor. |
| `/admin/productos` | Solo Administrador. |
| `/admin/ventas` | Administrador y Vendedor. |

## Estructura

```text
src/
├── components/       Componentes reutilizables (layout, tarjetas, formularios)
├── data/             Navegación, carrito y utilidades de datos
├── pages/            Vistas de la tienda y del panel
├── services/         Cliente HTTP, API y adaptadores
└── utils/            Sesión, formato y validaciones
```

## Pruebas

```bash
npm.cmd test
npm.cmd run build
```

Resultado verificado: 59 pruebas aprobadas y build de producción exitoso.

## Documentación del proyecto

La documentación completa se encuentra en la carpeta `documentacion/` del repositorio principal:

- ERS.
- Manual de usuario con capturas.
- Documentación de APIs e integración.
- Planilla de endpoints.
