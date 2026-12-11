"use client";

import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/componentes/ui/button";
import { Field, FieldError, FieldLabel } from "@/componentes/ui/field";
import { Input } from "@/componentes/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/componentes/ui/select";
import {
  esquemaProducto,
  type DatosProducto,
  type DatosProductoFormulario,
} from "@/lib/esquemas";
import { actualizarProducto, crearProducto } from "@/servicios/producto-acciones";

type Categoria = { id: number; nombre: string };
type Proveedor = { id: number; nombreContacto: string };
type Producto = {
  id: number;
  nombre: string;
  descripcion: string | null;
  categoriaId: number;
  proveedorId: number;
  precio: number;
  stockActual: number;
  stockMinimo: number;
};

type PropiedadesFormularioProducto = {
  categorias: Categoria[];
  proveedores: Proveedor[];
} & ({ modo: "crear" } | { modo: "editar"; producto: Producto });

function valoresPorDefecto(props: PropiedadesFormularioProducto): DatosProductoFormulario {
  if (props.modo === "editar") {
    return {
      nombre: props.producto.nombre,
      descripcion: props.producto.descripcion ?? "",
      categoriaId: String(props.producto.categoriaId),
      proveedorId: String(props.producto.proveedorId),
      precio: String(props.producto.precio),
      stockActual: String(props.producto.stockActual),
      stockMinimo: String(props.producto.stockMinimo),
    };
  }

  return {
    nombre: "",
    descripcion: "",
    categoriaId: "",
    proveedorId: "",
    precio: "",
    stockActual: "",
    stockMinimo: "",
  };
}

export default function FormularioProducto(props: PropiedadesFormularioProducto) {
  const { categorias, proveedores } = props;
  const router = useRouter();

  const formulario = useForm<DatosProductoFormulario, unknown, DatosProducto>({
    resolver: zodResolver(esquemaProducto),
    defaultValues: valoresPorDefecto(props),
  });

  const enviarFormulario = formulario.handleSubmit(async (valores) => {
    const resultado =
      props.modo === "crear"
        ? await crearProducto(valores)
        : await actualizarProducto(props.producto.id, valores);

    if (!resultado.exito) {
      toast.error(resultado.error);
      return;
    }
  });

  return (
    <form onSubmit={enviarFormulario} className="space-y-6 rounded-xl bg-popover p-6 ring-1 ring-foreground/10">
      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="nombre"
          control={formulario.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
              <FieldLabel htmlFor={field.name}>Nombre</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="Ej: Taladro percutor 650W"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="descripcion"
          control={formulario.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
              <FieldLabel htmlFor={field.name}>Descripción</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="Descripción opcional del producto"
                autoComplete="off"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="categoriaId"
          control={formulario.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Categoría</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Selecciona una categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((categoria) => (
                    <SelectItem key={categoria.id} value={String(categoria.id)}>
                      {categoria.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="proveedorId"
          control={formulario.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Proveedor</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Selecciona un proveedor" />
                </SelectTrigger>
                <SelectContent>
                  {proveedores.map((proveedor) => (
                    <SelectItem key={proveedor.id} value={String(proveedor.id)}>
                      {proveedor.nombreContacto}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="precio"
          control={formulario.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Precio</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="number"
                min="0"
                step="0.01"
                aria-invalid={fieldState.invalid}
                placeholder="0.00"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="stockActual"
          control={formulario.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Stock actual</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="number"
                min="0"
                step="1"
                aria-invalid={fieldState.invalid}
                placeholder="0"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="stockMinimo"
          control={formulario.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Stock mínimo</FieldLabel>
              <Input
                {...field}
                id={field.name}
                type="number"
                min="0"
                step="1"
                aria-invalid={fieldState.invalid}
                placeholder="0"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/inventario/productos")}>
          Cancelar
        </Button>
        <Button type="submit" disabled={formulario.formState.isSubmitting}>
          {formulario.formState.isSubmitting && <Loader2 className="animate-spin" />}
          {props.modo === "crear" ? "Guardar producto" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}
