# Especificaciones de InvenTrack

- **Proyecto:** Sisitema de Gestión de Inventarios para pequeñas empresas.
- **Estado:** Inicialización manual completada (Next.js 16).
- **Stack Tecnológico:** - Fraemework: Next.js 16 (App Router)
  - ORM: Prisma
  - Base de datos: PostgreSQL
  - Autenticación: Auth.js v5 (NextAuth)
  - UI: Tailwind CSS + Shadcn UI

- **Idioma Obligatorio:** ESPAÑOL (Nombres de archivos, variables, tablas, columnas y comentarios).

## Arquitectura de Datos (Prisma)

### Entidades y Campos:
1. **Categoria**
  - `id`: Int (Autoincremental)
  - `nombre`: String (Único)
  - *Relación:* Uno a muchos con Producto.

2. **Proveedor**
  - `id`: Int (Autoincremental)
  - `nombreContacto`: String
  - `telefono`: String
  - `correo`: String
  - *Relación:* Uno a muchos con Producto.

3. **Producto**
  - `id`: Int (Autoincremental)
  - `nombre`: String
  - `descripcion`: String?
  - `precio`: Decimal
  - `stockActual`: Int
  - `stockMinimo`: Int
  - `creadoEn`: Datatime (Now)
  - *Relaciones:* Pertenece a una Categoria y a un Proveedor.

## Seguridad y Roles
- **Sistema:** Auth.js con adaptador de Prisma.
- **Roles de Usuario:**
  - `ADMINISTRADOR`: Acceso Total (CRUD de productos, usuarios y reportes).
  - `ALMACENERO`: Puede editar stock y ver inventario. No elimina productos.
  - `VENDEDOR`: Solo lectura de productos y registros de ventas.

## Mapeo de Carpetas
- `app/`: Rutas, Layouts y Páginas (ej: `app/inventario/page.tsx`).
- `componentes/`: UI reutilizable (Botones, Tablas, Formularios).
- `lib/`: Configuraciones centrales (cliente de Prisma, Auth.js).
- `servicios/`: Lógica de servidor y consultas directas a la base de datos.

