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
import { esquemaProveedor, type DatosProveedor } from "@/lib/esquemas";
import { actualizarProveedor, crearProveedor } from "@/servicios/proveedor-acciones";

type Proveedor = { id: number; nombreContacto: string; telefono: string; correo: string };

type PropiedadesFormularioProveedor =
  | { modo: "crear" }
  | { modo: "editar"; proveedor: Proveedor };

function valoresPorDefecto(props: PropiedadesFormularioProveedor): DatosProveedor {
  return props.modo === "editar"
    ? {
        nombreContacto: props.proveedor.nombreContacto,
        telefono: props.proveedor.telefono,
        correo: props.proveedor.correo,
      }
    : { nombreContacto: "", telefono: "", correo: "" };
}

export default function FormularioProveedor(props: PropiedadesFormularioProveedor) {
  const [abierto, setAbierto] = useState(false);

  const formulario = useForm<DatosProveedor>({
    resolver: zodResolver(esquemaProveedor),
    defaultValues: valoresPorDefecto(props),
  });

  const enviarFormulario = formulario.handleSubmit(async (valores) => {
    const resultado =
      props.modo === "crear"
        ? await crearProveedor(valores)
        : await actualizarProveedor(props.proveedor.id, valores);

    if (!resultado.exito) {
      toast.error(resultado.error);
      return;
    }

    toast.success(props.modo === "crear" ? "Proveedor creado correctamente." : "Proveedor actualizado correctamente.");
    formulario.reset(valoresPorDefecto(props));
    setAbierto(false);
  });

  return (
    <Dialog
      open={abierto}
      onOpenChange={(valorAbierto) => {
        setAbierto(valorAbierto);
        if (!valorAbierto) {
          formulario.reset(valoresPorDefecto(props));
        }
      }}
    >
      <DialogTrigger asChild>
        {props.modo === "crear" ? (
          <Button>
            <Plus />
            Nuevo proveedor
          </Button>
        ) : (
          <Button variant="ghost" size="icon-sm" aria-label="Editar proveedor">
            <Pencil />
          </Button>
        )}
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={enviarFormulario}>
          <DialogHeader>
            <DialogTitle>{props.modo === "crear" ? "Nuevo proveedor" : "Editar proveedor"}</DialogTitle>
            <DialogDescription>
              {props.modo === "crear"
                ? "Ingresa los datos del nuevo proveedor."
                : "Modifica los datos del proveedor."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <Controller
              name="nombreContacto"
              control={formulario.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Nombre de contacto</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Ej: Juan Pérez"
                    autoComplete="off"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="correo"
              control={formulario.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Correo</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="proveedor@ejemplo.com"
                    autoComplete="off"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="telefono"
              control={formulario.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Teléfono</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="tel"
                    inputMode="numeric"
                    aria-invalid={fieldState.invalid}
                    placeholder="Ej: 987654321"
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
