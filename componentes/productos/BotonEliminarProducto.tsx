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
import { eliminarProducto } from "@/servicios/producto-acciones";

type PropiedadesBotonEliminarProducto = {
  id: number;
  nombre: string;
};

export default function BotonEliminarProducto({ id, nombre }: PropiedadesBotonEliminarProducto) {
  const [abierto, setAbierto] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  async function manejarEliminar() {
    setEliminando(true);
    const resultado = await eliminarProducto(id);
    setEliminando(false);

    if (!resultado.exito) {
      toast.error(resultado.error);
      return;
    }

    toast.success("Producto eliminado correctamente.");
    setAbierto(false);
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Eliminar producto"
          className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-400"
        >
          <Trash2 />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar producto</DialogTitle>
          <DialogDescription>
            ¿Eliminar el producto «{nombre}»? Esta acción no se puede deshacer.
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
