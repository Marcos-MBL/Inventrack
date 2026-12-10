"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Pencil, Plus } from "lucide-react";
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
import { Field, FieldError, FieldLabel } from "@/componentes/ui/field";
import { Input } from "@/componentes/ui/input";
import { esquemaCategoria, type DatosCategoria } from "@/lib/esquemas";
import { actualizarCategoria, crearCategoria } from "@/servicios/categoria-acciones";

type PropiedadesFormularioCategoria =
  | { modo: "crear" }
  | { modo: "editar"; categoria: { id: number; nombre: string } };

export default function FormularioCategoria(props: PropiedadesFormularioCategoria) {
  const [abierto, setAbierto] = useState(false);

  const formulario = useForm<DatosCategoria>({
    resolver: zodResolver(esquemaCategoria),
    defaultValues: { nombre: props.modo === "editar" ? props.categoria.nombre : "" },
  });

  const enviarFormulario = formulario.handleSubmit(async (valores) => {
    const resultado =
      props.modo === "crear"
        ? await crearCategoria(valores)
        : await actualizarCategoria(props.categoria.id, valores);

    if (!resultado.exito) {
      toast.error(resultado.error);
      return;
    }

    toast.success(props.modo === "crear" ? "Categoría creada correctamente." : "Categoría actualizada correctamente.");
    formulario.reset({ nombre: props.modo === "editar" ? valores.nombre : "" });
    setAbierto(false);
  });

  return (
    <Dialog
      open={abierto}
      onOpenChange={(valorAbierto) => {
        setAbierto(valorAbierto);
        if (!valorAbierto) {
          formulario.reset({ nombre: props.modo === "editar" ? props.categoria.nombre : "" });
        }
      }}
    >
      <DialogTrigger asChild>
        {props.modo === "crear" ? (
          <Button>
            <Plus />
            Nueva categoría
          </Button>
        ) : (
          <Button variant="ghost" size="icon-sm" aria-label="Editar categoría">
            <Pencil />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={enviarFormulario}>
          <DialogHeader>
            <DialogTitle>{props.modo === "crear" ? "Nueva categoría" : "Editar categoría"}</DialogTitle>
            <DialogDescription>
              {props.modo === "crear"
                ? "Ingresa el nombre de la nueva categoría."
                : "Modifica el nombre de la categoría."}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <Controller
              name="nombre"
              control={formulario.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Nombre</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Ej: Herramientas"
                    autoComplete="off"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={formulario.formState.isSubmitting}>
              {formulario.formState.isSubmitting && <Loader2 className="animate-spin" />}
              {props.modo === "crear" ? "Crear" : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
