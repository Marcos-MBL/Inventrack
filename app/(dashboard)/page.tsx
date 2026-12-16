import { connection } from "next/server";
import { AlertTriangle, Flame, PackageMinus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import GraficoAlertas from "@/componentes/dashboard/GraficoAlertas";

// La consulta a Prisma es dinámica en cada request; con Cache Components eso
// bloquea el prerenderizado de esta página. Se permite explícitamente en vez
// de envolverla en <Suspense>.
export const instant = false;

export default async function PaginaInicio() {
  await connection();

  const productos = await prisma.producto.findMany({
    select: { nombre: true, stockActual: true, stockMinimo: true },
  });

  const productosEnAlerta = productos
    .filter((producto) => producto.stockActual < producto.stockMinimo)
    .map((producto) => ({ ...producto, deficit: producto.stockMinimo - producto.stockActual }));

  const deficitTotal = productosEnAlerta.reduce((acumulado, producto) => acumulado + producto.deficit, 0);

  const productoMasCritico =
    productosEnAlerta.length > 0
      ? [...productosEnAlerta].sort((a, b) => b.deficit - a.deficit)[0]
      : null;

  const datosGrafico = [...productosEnAlerta]
    .sort((a, b) => a.stockActual - b.stockActual)
    .slice(0, 5)
    .map((producto) => ({ name: producto.nombre, value: producto.stockActual }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Dashboard de Alertas</h1>
        <p className="mt-2 text-slate-400">Productos con stock por debajo del mínimo configurado.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Total de productos en alerta</p>
            <p className="text-2xl font-semibold text-slate-100">{productosEnAlerta.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500">
            <Flame className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-slate-400">Más crítico</p>
            {productoMasCritico ? (
              <>
                <p className="truncate text-lg font-semibold text-slate-100">{productoMasCritico.nombre}</p>
                <p className="text-xs text-rose-400">{productoMasCritico.deficit} unidades bajo el mínimo</p>
              </>
            ) : (
              <p className="text-lg font-semibold text-slate-100">Sin alertas</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-500">
            <PackageMinus className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-slate-400">Déficit total</p>
            <p className="text-2xl font-semibold text-slate-100">{deficitTotal} unidades</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-slate-800 bg-slate-900 p-4 sm:p-6">
        <h2 className="mb-4 text-sm font-medium text-slate-300">Top 5 productos con menor stock</h2>
        {datosGrafico.length === 0 ? (
          <p className="text-sm text-slate-400">No hay productos por debajo de su stock mínimo.</p>
        ) : (
          <GraficoAlertas datos={datosGrafico} />
        )}
      </div>
    </div>
  );
}
