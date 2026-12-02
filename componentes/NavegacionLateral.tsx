import Link from "next/link";
import { connection } from "next/server";
import { BarChart3, Boxes, LogOut, Settings, Truck, UserCircle } from "lucide-react";
import { auth } from "@/lib/autenticacion";
import { cerrarSesion } from "@/servicios/autenticacion";
import type { Rol } from "@/lib/generated/prisma/enums";

type EnlaceDeNavegacion = {
  href: string;
  etiqueta: string;
  Icono: typeof Boxes;
  rolesPermitidos?: Rol[];
};

const ENLACES: EnlaceDeNavegacion[] = [
  { href: "/inventario", etiqueta: "Inventario", Icono: Boxes },
  { href: "/proveedores", etiqueta: "Proveedores", Icono: Truck, rolesPermitidos: ["ADMINISTRADOR"] },
  { href: "/reportes", etiqueta: "Reportes", Icono: BarChart3, rolesPermitidos: ["ADMINISTRADOR"] },
  { href: "/configuracion", etiqueta: "Configuración", Icono: Settings, rolesPermitidos: ["ADMINISTRADOR"] },
];

export default async function NavegacionLateral() {
  // auth() internamente genera valores no deterministas (crypto) al leer
  // la sesión; connection() excluye este componente del prerenderizado
  // en vez de fallar la build por ese valor "inestable".
  await connection();
  const sesion = await auth();
  const rol = sesion?.user?.rol;

  const enlacesVisibles = ENLACES.filter(
    (enlace) => !enlace.rolesPermitidos || (rol && enlace.rolesPermitidos.includes(rol)),
  );

  return (
    <aside className="flex h-screen w-64 flex-col justify-between border-r border-gray-200 bg-white p-4">
      <div>
        <h2 className="mb-6 px-1 text-lg font-semibold text-gray-900">InvenTrack</h2>
        <nav className="space-y-1">
          {enlacesVisibles.map(({ href, etiqueta, Icono }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
            >
              <Icono className="h-5 w-5" />
              {etiqueta}
            </Link>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-gray-200 pt-4">
        <div className="flex items-center gap-3 px-1">
          <UserCircle className="h-8 w-8 flex-shrink-0 text-gray-400" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-gray-900">
              {sesion?.user?.name ?? sesion?.user?.email}
            </p>
            <p className="text-xs text-gray-500">{rol}</p>
          </div>
        </div>

        <form action={cerrarSesion}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <LogOut className="h-5 w-5" />
            Cerrar sesión
          </button>
        </form>
      </div>
    </aside>
  );
}
