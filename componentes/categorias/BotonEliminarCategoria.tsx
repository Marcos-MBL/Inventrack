"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/componentes/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/componentes/ui/dialog";
import { eliminarCategoria } from "@/servicios/categoria-acciones";

type PropiedadesBotonEliminarCategoria = {
  id: number;
  nombre: string;
  tieneProductosAsociados: boolean;
};

export default function BotonEliminarCategoria({
  id,
  nombre,
  tieneProductosAsociados,
}: PropiedadesBotonEliminarCategoria) {
  const [abierto, setAbierto] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  if (tieneProductosAsociados) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        disabled
        aria-label="Eliminar categoría"
        title="No se puede eliminar: tiene productos asociados."
      >
        <Trash2 />
      </Button>
    );
  }

  async function manejarEliminar() {
    setEliminando(true);
    const resultado = await eliminarCategoria(id);
    setEliminando(false);

    if (!resultado.exito) {
      toast.error(resultado.error);
      return;
    }

    toast.success("Categoría eliminada correctamente.");
    setAbierto(false);
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Eliminar categoría">
          <Trash2 />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar categoría</DialogTitle>
          <DialogDescription>
            ¿Eliminar la categoría «{nombre}»? Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setAbierto(false)} disabled={eliminando}>
            Cancelar
          </Button>
          <Button type="button" variant="destructive" onClick={manejarEliminar} disabled={eliminando}>
            {eliminando && <Loader2 className="animate-spin" />}
            Eliminar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
