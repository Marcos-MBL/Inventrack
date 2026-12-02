import type { ReactNode } from "react";
import NavegacionLateral from "@/componentes/NavegacionLateral";

// El Sidecar lee la sesión (cookies()); con Cache Components eso bloquea
// el prerenderizado de este segmento. Se permite explícitamente en vez de
// envolverlo en <Suspense>.
export const instant = false;

export default function LayoutPanel({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <NavegacionLateral />
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
