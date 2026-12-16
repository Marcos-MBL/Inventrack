"use client";

import { useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/componentes/ui/input";

const RETARDO_DEBOUNCE_MS = 300;

export default function BarraBusqueda() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [valor, setValor] = useState(searchParams.get("query") ?? "");
  const idTemporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  function manejarCambio(textoBuscado: string) {
    setValor(textoBuscado);

    if (idTemporizador.current) {
      clearTimeout(idTemporizador.current);
    }

    idTemporizador.current = setTimeout(() => {
      const parametros = new URLSearchParams(searchParams.toString());

      if (textoBuscado) {
        parametros.set("query", textoBuscado);
      } else {
        parametros.delete("query");
      }

      router.replace(`${pathname}?${parametros.toString()}`);
    }, RETARDO_DEBOUNCE_MS);
  }

  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-slate-500" />
      <Input
        type="text"
        placeholder="Buscar producto por nombre..."
        defaultValue={valor}
        onChange={(evento) => manejarCambio(evento.target.value)}
        className="pl-8 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/50"
      />
    </div>
  );
}
