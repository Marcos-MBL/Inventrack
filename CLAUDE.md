# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project: InventTrack

Sistema de gestión de inventario construido con Next.js 16, Prisma, PostgreSQL y NextAuth.js.

## Idioma Obligatorio

Todo el código debe estar en **ESPAÑOL**:
nombres de archivos, variables, funciones, comentarios y componentes.

## Comandos de desarrollo

```bash
npm run dev     # Servidor de desarrollo (Turbopack)
npm run build   # Build de producción
npm run start   # Servidor de producción
npm run lint    # Ejecutar ESLint
```

## Arquitectura 

- **App Router** (Next.js 16): Enrutamiento basado en archivos dentro de `app/`
- **`componentes/`**: Componentes de UI reutilizables (botones, formularios, etc.)
- **`lib/`**: Configuraciones compartidas (Prisma client, Auth)
- **`servicios/`**: Lógica de acceso a base de datos (queries, mutations)

## Stack técnico

- **Next.js 16** + **React 19** - Consultar `node_modules/next/dist/docs` antes de escribir código (breakings changes vs versiones anteriores)
- **TypeScript** con strict mode y path alias `@/*` -> raíz del proyecto
- **Tailwind CSS 4** con `@tailwindcss/postcss`
- **Prisma** + **PostgreSQL** como ORM y base de datos
- **NextAuth.js** para autenticación

# Protocolo Claude Code 
- No uses nombres en inglés para nuevos archivos (ej: usa `listausuarios.tsx` no `user-list.tsx`).
- Usa "lucide-react" para los iconos.
- Antes de proponer un cmabio, verifica si cumple con Next.js 16.
- Mantén los componentes de servidor por defecto.

# Reglas de Estilo y UI para InventTrack

## Sistema de Diseño 
- **Tema Principal:** Modo Oscuro (Dark Mode) por defecto.
- **Paleta de Colores:** - Fondo: Slate 950 (#020617)
    - Primario (Acciones): Emerald 500 (#10b981)
    - Transmite éxito/stock positivo.
    - Alertas/Bajo Stock: Rose 500 (#f43f5e).
    - Bordes y Separadores: Slate 800.
- **Iconografías:** Usar siempre `lucide-react`.

## Reglas de Componentes (Tailwind)
- **Botones:** Bordes redondeados`rounded-lg`, efectos hover suaves `transitions-all`.
- **Tablas:** Estilo minimalista, filas con hover effect, encabezados en Slate 900.
- **Sidebar:** Ancho fijo de `w-64`, fondo ligeramente más claro que el principal (`Slate 900`).

## ES Convenciones de Código
- Todo el código (JSX, variables, funciones) debe estar en ESPAÑOL.
- Ejemplo: `const listaProductos = ...` en lugar de `const productList = ...`.

## Skills Personalizadas
### `formatear-grafico`
Skill registrada en `.claude/skills/formatear-grafico/SKILL.md`. Úsala antes de
crear cualquier gráfico/chart/dashboard: define el contrato de datos para
Recharts, las reglas de color del Sistema de Diseño y las convenciones de
idioma en ejes y tooltips.





