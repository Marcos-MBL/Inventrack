import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRightLeft,
  BarChart3,
  Boxes,
  LayoutDashboard,
  LogOut,
  Settings,
  Tags,
  Truck,
  UserCircle,
} from "lucide-react";
import { auth } from "@/lib/autenticacion";
import { cerrarSesion } from "@/servicios/autenticacion";
import type { Rol } from "@/lib/generated/prisma/enums";

type EnlaceDeNavegacion = {
  href: string;
  etiqueta: string;
  Icono: typeof Boxes;
  ocultoParaRoles?: Rol[];
};

const ENLACES: EnlaceDeNavegacion[] = [
  { href: "/", etiqueta: "Inicio", Icono: LayoutDashboard },
  { href: "/inventario", etiqueta: "Inventario", Icono: Boxes },
  { href: "/categorias", etiqueta: "Categorías", Icono: Tags },
  { href: "/proveedores", etiqueta: "Proveedores", Icono: Truck },
  { href: "/movimientos", etiqueta: "Movimientos", Icono: ArrowRightLeft },
  { href: "/reportes", etiqueta: "Reportes", Icono: BarChart3, ocultoParaRoles: ["VENDEDOR"] },
  { href: "/configuracion", etiqueta: "Configuración", Icono: Settings, ocultoParaRoles: ["VENDEDOR"] },
];

export default async function NavegacionLateral() {
  // auth() internamente genera valores no deterministas (crypto) al leer
  // la sesión; connection() excluye este componente del prerenderizado
  // en vez de fallar la build por ese valor "inestable".
  await connection();
  const sesion = await auth();
  const rol = sesion?.user?.rol;

  const enlacesVisibles = ENLACES.filter(
    (enlace) => !enlace.ocultoParaRoles || !rol || !enlace.ocultoParaRoles.includes(rol),
  );

  return (
    <aside
      className="fixed inset-y-0 left-0 z-40 flex w-64 -translate-x-full flex-col justify-between
        border-r border-slate-800 bg-slate-900 p-4 transition-transform duration-200 ease-in-out
        peer-checked:translate-x-0 md:translate-x-0"
    >
      <div>
        <h2 className="mb-6 px-1 text-lg font-semibold text-emerald-500">InvenTrack</h2>
        <nav className="space-y-1">
          {enlacesVisibles.map(({ href, etiqueta, Icono }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300
                transition-all hover:bg-slate-800 hover:text-white"
            >
              <Icono className="h-5 w-5" />
              {etiqueta}
            </Link>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-800 pt-4">
        <div className="flex items-center gap-3 px-1">
          <UserCircle className="h-8 w-8 flex-shrink-0 text-slate-500" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-100">
              {sesion?.user?.name ?? sesion?.user?.email}
            </p>
            <p className="text-xs text-slate-400">{rol}</p>
          </div>
        </div>

        <form action={cerrarSesion}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-500
              transition-all hover:bg-rose-500/10"
          >
            <LogOut className="h-5 w-5" />
            Cerrar sesión
          </button>
        </form>
      </div>
    </aside>
  );
}
