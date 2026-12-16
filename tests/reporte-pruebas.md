# Reporte de pruebas de InvenTrack

**Fecha:** 14 de diciembre de 2026
**Archivo:** `tests/crud-completo.spec.ts`
**Entorno:** servidor de desarrollo en `http://localhost:3000`, Chromium headless, base de datos de Supabase configurada en `.env`
**Usuario:** Administrador de prueba (`prisma/seed.ts`)

## Resultado

3 de 3 pruebas aprobadas, en dos ejecuciones consecutivas. No se detectaron errores de validación de Zod ni errores de JavaScript en la página, y no fue necesario corregir código de la aplicación.

| Prueba | Qué verifica | Resultado |
| --- | --- | --- |
| Categorías | Crea «Prueba Cat», la renombra a «Prueba Cat Editada» y comprueba la lista tras recargar | Aprobada |
| Proveedores | Crea «Proveedor Test» con un correo válido y teléfono | Aprobada |
| Productos | Crea «Producto Test» con esa categoría y ese proveedor, y comprueba la fila en el listado | Aprobada |

Al terminar, el test elimina el producto, el proveedor y la categoría que creó. Si ya existen registros con esos nombres, falla y no los borra.

## Cómo se ejecutó

No se usó el MCP Playwright: su navegador estaba ocupado por otro servidor MCP en ejecución. El archivo se ejecutó con `@playwright/test` instalado en una carpeta temporal, fuera del proyecto.

`@playwright/test` **no es dependencia del proyecto**. Para ejecutar el test desde el repositorio:

```bash
npm i -D @playwright/test
npx playwright install chromium
npx playwright test tests/crud-completo.spec.ts
```

Variables opcionales: `URL_BASE`, `CORREO_ADMIN` y `CONTRASENA_ADMIN`.

## Cambio adicional

Se añadió `tests` a `exclude` en `tsconfig.json`, porque el proyecto no tiene instalado `@playwright/test` y la verificación de tipos habría fallado. Tras el cambio, `tsc --noEmit` y ESLint sobre `tests/` pasan.

## No cubierto

- Roles Almacenero y Vendedor.
- Casos de datos inválidos (mensajes de validación).
- Edición y eliminación de proveedores y productos, salvo el borrado de limpieza.
- Compilación de producción (`next build`).
