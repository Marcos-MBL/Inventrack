# Especificaciones de InvenTrack

- **Proyecto:** Sistema de Gestión de Inventarios para pequeñas empresas.
- **Estado:** Inicialización manual completada (Next.js 16).
- **Stack Tecnológico:** - Framework: Next.js 16 (App Router)
  - ORM: Prisma
  - Base de Datos: PostgreSQL
  - Autenticación: Auth.js v5 (NextAuth)
  - UI: Tailwind CSS + Shadcn UI

- **Idioma Obligatorio:** ESPAÑOL (Nombres de archivos, variables, tablas, columnas y comentarios).

## 🗄️ Arquitectura de Datos (Prisma)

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
   - `creadoEn`: DateTime (Now)
   - *Relaciones:* Pertenece a una Categoria y a un Proveedor.

## 🔐 Seguridad y Roles
- **Sistema:** Auth.js con adaptador de Prisma.
- **Roles de Usuario:**
  - `ADMINISTRADOR`: Acceso total (CRUD de productos, usuarios y reportes).
  - `ALMACENERO`: Puede editar stock y ver inventario. No elimina productos.
  - `VENDEDOR`: Solo lectura de productos y registro de ventas.

## 📂 Mapeo de Carpetas
- `app/`: Rutas, Layouts y Páginas (ej: `app/inventario/page.tsx`).
- `componentes/`: UI reutilizable (Botones, Tablas, Formularios).
- `lib/`: Configuraciones centrales (cliente de Prisma, Auth.js).
- `servicios/`: Lógica de servidor y consultas directas a la base de datos.
