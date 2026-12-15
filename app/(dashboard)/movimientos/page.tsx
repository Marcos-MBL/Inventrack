import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import TablaMovimientos from "@/componentes/movimientos/TablaMovimientos";

// La consulta a Prisma es dinámica en cada request; con Cache Components eso
// bloquea el prerenderizado. Se permite explícitamente en vez de envolver la
// página en <Suspense>.
export const instant = false;

export default async function PaginaMovimientos() {
  await connection();

  const movimientos = await prisma.movimiento.findMany({
    orderBy: { creadoEn: "desc" },
    include: {
      usuario: { select: { name: true, email: true } },
      producto: { select: { nombre: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Movimientos</h1>
        <p className="mt-2 text-slate-400">Historial cronológico de movimientos de inventario.</p>
      </div>

      <TablaMovimientos movimientos={movimientos} />
    </div>
  );
}
