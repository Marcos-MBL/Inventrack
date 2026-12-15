"use client";

import { useState } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/componentes/ui/button";
import { Input } from "@/componentes/ui/input";
import { Field, FieldLabel } from "@/componentes/ui/field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/componentes/ui/dialog";
import { ajustarStock } from "@/servicios/producto-acciones";

type PropiedadesAjusteStock = {
  productoId: number;
  nombre: string;
};

export default function AjusteStock({ productoId, nombre }: PropiedadesAjusteStock) {
  const [modo, setModo] = useState<"sumar" | "restar" | null>(null);
  const [cantidad, setCantidad] = useState("1");
  const [motivo, setMotivo] = useState("");
  const [ajustando, setAjustando] = useState(false);

  function abrir(nuevoModo: "sumar" | "restar") {
    setCantidad("1");
    setMotivo("");
    setModo(nuevoModo);
  }

  async function confirmar() {
    const valor = Number(cantidad);
    if (!Number.isInteger(valor) || valor <= 0) {
      toast.error("Ingresa una cantidad entera mayor a 0.");
      return;
    }

    if (motivo.trim().length < 3) {
      toast.error("Ingresa un motivo de al menos 3 caracteres.");
      return;
    }

    setAjustando(true);
    const resultado = await ajustarStock(productoId, modo === "sumar" ? valor : -valor, motivo);
    setAjustando(false);

    if (!resultado.exito) {
      toast.error(resultado.error);
      return;
    }

    toast.success(`Stock de «${nombre}» actualizado correctamente.`);
    setModo(null);
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Aumentar stock"
          className="text-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-400"
          onClick={() => abrir("sumar")}
        >
          <Plus />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Disminuir stock"
          className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-400"
          onClick={() => abrir("restar")}
        >
          <Minus />
        </Button>
      </div>

      <Dialog open={modo !== null} onOpenChange={(abierto) => !abierto && setModo(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{modo === "sumar" ? "Aumentar stock" : "Disminuir stock"}</DialogTitle>
            <DialogDescription>Ajusta la cantidad de stock para «{nombre}».</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Field>
              <FieldLabel htmlFor="cantidad-ajuste">Cantidad</FieldLabel>
              <Input
                id="cantidad-ajuste"
                type="number"
                min={1}
                step={1}
                value={cantidad}
                onChange={(evento) => setCantidad(evento.target.value)}
                autoFocus
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="motivo-ajuste">Motivo</FieldLabel>
              <Input
                id="motivo-ajuste"
                value={motivo}
                onChange={(evento) => setMotivo(evento.target.value)}
                placeholder="Ej: Compra a proveedor, venta, merma..."
              />
            </Field>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setModo(null)} disabled={ajustando}>
              Cancelar
            </Button>
            <Button type="button" onClick={confirmar} disabled={ajustando}>
              {ajustando && <Loader2 className="animate-spin" />}
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
