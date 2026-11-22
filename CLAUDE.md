# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Estado del proyecto

Este repositorio es un scaffold recién generado con `create-next-app` (Next.js 16, App Router). Todavía no se ha implementado la arquitectura descrita en `ESPECIFICACIONES.md`: no existen las carpetas `componentes/`, `lib/` ni `servicios/`, y no se han añadido Prisma, PostgreSQL ni NextAuth.js a `package.json`. Trata `ESPECIFICACIONES.md` como la fuente de verdad del diseño objetivo del proyecto y constrúyelo progresivamente respetando esa estructura.

## Idioma del código (regla estricta)

Todo el código debe escribirse en **español**: nombres de variables, funciones, componentes, archivos y carpetas, además de los comentarios. Esto incluye las carpetas de dominio (`componentes/`, `servicios/`, no `components/`/`services/`). Esta regla aplica incluso aunque las convenciones típicas de Next.js/React usen inglés.

## Stack objetivo

- Next.js 16 (App Router) — ver nota sobre cambios disruptivos más abajo.
- Prisma + PostgreSQL (persistencia) — aún no instalado.
- NextAuth.js (autenticación) — aún no instalado.
- Tailwind CSS v4 (ya configurado, vía el loader de `@tailwindcss/turbopack` en Turbopack).

## Estructura de carpetas prevista

- `app/`: rutas y páginas (App Router).
- `componentes/`: UI reutilizable.
- `lib/`: configuración de Prisma y de autenticación.
- `servicios/`: lógica de negocio y consultas a la base de datos.

## Comandos

- `npm run dev` — servidor de desarrollo (Turbopack).
- `npm run build` — build de producción.
- `npm run start` — sirve el build de producción.
- `npm run lint` — ESLint (`eslint-config-next`, core-web-vitals + reglas de TypeScript).

No hay todavía framework de tests configurado en este repositorio.

## Notas importantes sobre Next.js 16

Este proyecto usa Next.js 16, una versión con cambios disruptivos respecto a versiones anteriores; APIs y convenciones pueden diferir de lo habitual. Antes de escribir código que dependa de APIs de Next.js, consulta la documentación resuelta en `node_modules/next/dist/docs/` y respeta los avisos de deprecación.

`next.config.ts` ya tiene activado `cacheComponents` y `partialPrefetching` (flags experimentales de Next 16) y `agentFeedback` — tenlo en cuenta al razonar sobre cacheo y prefetch de componentes.

`AGENTS.md` en la raíz es generado y reescrito automáticamente por `next dev` (ver `node_modules/next/dist/server/lib/generate-agent-files.js`); no lo edites a mano, sus cambios se consideran parte del árbol normal.

# Protocolo Claude Code
- No uses nombres en inglés para nuevos archivos (ej: usa `lista-usuarios.tsx` no `user-listo.tsx`).
- Usa “lucide-react” para los iconos.
- Antes de proponer un cambio, verifica si cumple con Next.js 16.
- Mantén los componentes de servidor por defecto.