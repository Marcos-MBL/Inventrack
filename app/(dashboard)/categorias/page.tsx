import { connection } from "next/server";
import { verificarRol } from "@/lib/autorizacion";
import { prisma } from "@/lib/prisma";
import FormularioCategoria from "@/componentes/categorias/FormularioCategoria";
import TablaCategorias from "@/componentes/categorias/TablaCategorias";

// verificarRol() y la consulta a Prisma son dinámicas en cada request; con Cache
// Components eso bloquea el prerenderizado. Se permite explícitamente en
// vez de envolver la página en <Suspense>.
export const instant = false;

export default async function PaginaCategorias() {
  await connection();

  const esAdministrador = Boolean(await verificarRol("ADMINISTRADOR"));

  const categorias = await prisma.categoria.findMany({
    orderBy: { nombre: "asc" },
    include: { _count: { select: { productos: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Categorías</h1>
          <p className="mt-2 text-slate-400">Gestión de categorías de productos.</p>
        </div>
        {esAdministrador && <FormularioCategoria modo="crear" />}
      </div>

      <TablaCategorias categorias={categorias} esAdministrador={esAdministrador} />
    </div>
  );
}
