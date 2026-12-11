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
import { eliminarProveedor } from "@/servicios/proveedor-acciones";

type PropiedadesBotonEliminarProveedor = {
  id: number;
  nombreContacto: string;
  tieneProductosAsociados: boolean;
};

export default function BotonEliminarProveedor({
  id,
  nombreContacto,
  tieneProductosAsociados,
}: PropiedadesBotonEliminarProveedor) {
  const [abierto, setAbierto] = useState(false);
  const [eliminando, setEliminando] = useState(false);

  if (tieneProductosAsociados) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        disabled
        aria-label="Eliminar proveedor"
        title="No se puede eliminar: tiene productos asociados."
      >
        <Trash2 />
      </Button>
    );
  }

  async function manejarEliminar() {
    setEliminando(true);
    const resultado = await eliminarProveedor(id);
    setEliminando(false);

    if (!resultado.exito) {
      toast.error(resultado.error);
      return;
    }

    toast.success("Proveedor eliminado correctamente.");
    setAbierto(false);
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Eliminar proveedor">
          <Trash2 />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar proveedor</DialogTitle>
          <DialogDescription>
            ¿Eliminar al proveedor «{nombreContacto}»? Esta acción no se puede deshacer.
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
