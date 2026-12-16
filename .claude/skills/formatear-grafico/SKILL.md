---
name: formatear-grafico
description: Transforma datos crudos de Prisma (productos, movimientos, categorías) al formato que requiere Recharts para los gráficos de InventTrack, aplicando la paleta Dark Mode (Emerald/Rose/Slate) y las convenciones de idioma del proyecto. Úsala antes de escribir cualquier gráfico, chart, dashboard o visualización de datos en InventTrack.
---

# Formatear Gráfico

## Propósito

Convertir resultados de consultas Prisma (obtenidas en `servicios/`) a la forma de
datos que Recharts espera, aplicando siempre el Sistema de Diseño de InventTrack
(ver `CLAUDE.md`) para que todos los gráficos de la app se vean consistentes.

## Cuándo usar esta skill

- Al crear un nuevo gráfico (barras, líneas, área, pastel) en un dashboard o página.
- Al escribir o modificar un servicio en `servicios/` cuyo resultado se va a graficar.
- Antes de decidir colores, labels de ejes o la forma del array de datos.

## 1. Verificar la dependencia

Recharts todavía no está instalado en este proyecto. Antes de usar esta skill por
primera vez, confirmar que exista en `package.json` y, si falta, instalarla:

```bash
npm install recharts
```

## 2. Forma de los datos (contrato)

Recharts necesita un array plano de objetos primitivos. Usar siempre esta forma:

```ts
type PuntoGrafico = {
  name: string // etiqueta del eje X, en ESPAÑOL (nombre de producto, categoría, mes, etc.)
  value: number // magnitud numérica (stock, cantidad de movimientos, etc.)
  color?: string // opcional: color por punto, calculado según la sección 3
}
```

> Nota: la definición original en `CLAUDE.md` tenía un error de tipeo (`vaule`).
> La clave correcta, y la que exige Recharts, es `value`.

Las claves `name` y `value` se mantienen en inglés porque son la convención que
usan los componentes de Recharts (`dataKey="value"`, ejes, leyendas); todo lo
demás (labels, tooltips, nombres de función y variables) va en español.

## 3. Reglas de color (Sistema de Diseño)

Nunca usar colores arbitrarios. Calcular el color según el umbral de stock,
reutilizando `stockMinimo` del modelo `Producto`:

- `stockActual <= stockMinimo` → Rose 500 `#f43f5e` (alerta / bajo stock)
- `stockActual > stockMinimo` → Emerald 500 `#10b981` (stock saludable)

```ts
function colorPorStock(stockActual: number, stockMinimo: number): string {
  return stockActual <= stockMinimo ? "#f43f5e" : "#10b981"
}
```

Para gráficos sin noción de stock (ej. movimientos por mes), usar Emerald 500
como color primario y Slate 800 (`#1e293b`) para grid/elementos secundarios.

## 4. Transformación típica desde un servicio Prisma

Ejemplo con el modelo `Producto` (campos reales: `nombre`, `stockActual`, `stockMinimo`):

```ts
// servicios/producto-acciones.ts
import prisma from "@/lib/prisma"

export async function obtenerDatosGraficoStock() {
  const productos = await prisma.producto.findMany({
    select: { nombre: true, stockActual: true, stockMinimo: true },
  })

  return productos.map((producto) => ({
    name: producto.nombre,
    value: producto.stockActual,
    color: producto.stockActual <= producto.stockMinimo ? "#f43f5e" : "#10b981",
  }))
}
```

## 5. Componente Recharts (dark mode + ejes en español)

- El componente que renderiza el gráfico debe ser un Client Component
  (`"use client"`), porque Recharts usa el DOM; la consulta Prisma (paso 4) se
  mantiene en un Server Component/servicio y se pasa como prop.
- Fondo del gráfico: transparente, hereda el Slate 950 del contenedor padre.
- Grid y ejes: Slate 800 (`#1e293b`) para líneas; texto en Slate 400 (`#94a3b8`)
  para que sea legible sobre fondo oscuro.
- Tooltip: fondo Slate 900 (`#0f172a`), borde Slate 800, texto claro.
- Labels de `XAxis`, `YAxis` y `Tooltip` siempre en ESPAÑOL.

```tsx
"use client"

import { Bar, BarChart, CartesianGrid, Cell, Tooltip, XAxis, YAxis } from "recharts"

type PuntoGrafico = { name: string; value: number; color?: string }

export function GraficoStock({ datos }: { datos: PuntoGrafico[] }) {
  return (
    <BarChart width={600} height={300} data={datos}>
      <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
      <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: "#94a3b8" }} />
      <YAxis
        stroke="#94a3b8"
        tick={{ fill: "#94a3b8" }}
        label={{ value: "Unidades en stock", angle: -90, position: "insideLeft", fill: "#94a3b8" }}
      />
      <Tooltip
        contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "0.5rem" }}
        labelStyle={{ color: "#f8fafc" }}
        formatter={(valor: number) => [`${valor} unidades`, "Stock"]}
      />
      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
        {datos.map((punto, indice) => (
          <Cell key={indice} fill={punto.color ?? "#10b981"} />
        ))}
      </Bar>
    </BarChart>
  )
}
```

## 6. Checklist antes de dar por terminado un gráfico

- [ ] Datos transformados a `{ name, value, color? }`
- [ ] Colores calculados con la regla de stock (Rose/Emerald), nunca hardcodeados sin justificación
- [ ] Labels de ejes y tooltip en español
- [ ] Componente de gráfico es Client Component; la query Prisma vive en `servicios/`
- [ ] Nombres de archivo, variables y funciones en español, siguiendo `CLAUDE.md`
