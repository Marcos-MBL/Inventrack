import { connection } from "next/server";
import { auth } from "@/lib/autenticacion";
import { listarProveedores } from "@/servicios/proveedor-acciones";
import FormularioProveedor from "@/componentes/proveedores/FormularioProveedor";
import TablaProveedores from "@/componentes/proveedores/TablaProveedores";

// auth() y la consulta a Prisma son dinámicas en cada request; con Cache
// Components eso bloquea el prerenderizado. Se permite explícitamente en
// vez de envolver la página en <Suspense>.
export const instant = false;

export default async function PaginaProveedores() {
  await connection();

  const sesion = await auth();
  const puedeGestionar = sesion?.user?.rol === "ADMINISTRADOR" || sesion?.user?.rol === "ALMACENERO";

  const proveedores = await listarProveedores();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Proveedores</h1>
          <p className="mt-2 text-slate-400">Gestión de proveedores y contactos.</p>
        </div>
        {puedeGestionar && <FormularioProveedor modo="crear" />}
      </div>

      <TablaProveedores proveedores={proveedores} puedeGestionar={puedeGestionar} />
    </div>
  );
}
