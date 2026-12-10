import type { ReactNode } from "react";
import NavegacionLateral from "@/componentes/NavegacionLateral";
import Encabezado from "@/componentes/Encabezado";

// NavegacionLateral lee la sesión (cookies()); con Cache Components eso
// bloquea el prerenderizado de este segmento. Se permite explícitamente en
// vez de envolverlo en <Suspense>.
export const instant = false;

export default function LayoutPanel({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Checkbox oculto que controla el colapso del menú en móviles sin JS */}
      <input type="checkbox" id="menu-movil" className="peer hidden" />

      <NavegacionLateral />

      {/* Fondo oscuro que cierra el menú móvil al tocar fuera de él */}
      <label
        htmlFor="menu-movil"
        aria-hidden="true"
        className="fixed inset-0 z-30 hidden bg-slate-950/70 peer-checked:block md:hidden"
      />

      <div className="flex min-h-screen flex-1 flex-col md:pl-64">
        <Encabezado />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
