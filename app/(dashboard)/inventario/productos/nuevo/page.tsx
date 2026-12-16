import { redirect } from "next/navigation";
import { connection } from "next/server";
import { verificarRol } from "@/lib/autorizacion";
import { prisma } from "@/lib/prisma";
import FormularioProducto from "@/componentes/productos/FormularioProducto";

// auth() y las consultas a Prisma son dinámicas en cada request; con Cache
// Components eso bloquea el prerenderizado. Se permite explícitamente en
// vez de envolver la página en <Suspense>.
export const instant = false;

export default async function PaginaNuevoProducto() {
  await connection();

  // Solo el Administrador puede crear productos.
  if (!(await verificarRol("ADMINISTRADOR"))) {
    redirect("/inventario/productos");
  }

  const [categorias, proveedores] = await Promise.all([
    prisma.categoria.findMany({ orderBy: { nombre: "asc" } }),
    prisma.proveedor.findMany({ orderBy: { nombreContacto: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Nuevo producto</h1>
        <p className="mt-2 text-slate-400">Registra un nuevo producto en el inventario.</p>
      </div>

      <FormularioProducto modo="crear" categorias={categorias} proveedores={proveedores} />
    </div>
  );
}
