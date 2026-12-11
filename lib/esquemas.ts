import { z } from "zod";

export const esquemaCategoria = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, { error: "El nombre debe tener al menos 3 caracteres." }),
});

export type DatosCategoria = z.infer<typeof esquemaCategoria>;

// Los campos numéricos llegan como string desde los <input> y <select> del
// formulario; z.coerce.number() los convierte a number antes de que el
// resultado se use para insertar en Prisma (categoriaId/proveedorId también
// se seleccionan como string en el <Select>).
export const esquemaProducto = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, { error: "El nombre debe tener al menos 3 caracteres." }),
  descripcion: z.string().trim().optional(),
  categoriaId: z.coerce
    .number<string>({ error: "Selecciona una categoría." })
    .int()
    .positive({ error: "Selecciona una categoría." }),
  proveedorId: z.coerce
    .number<string>({ error: "Selecciona un proveedor." })
    .int()
    .positive({ error: "Selecciona un proveedor." }),
  precio: z.coerce
    .number<string>({ error: "El precio es obligatorio." })
    .gt(0, { error: "El precio debe ser mayor a 0." }),
  stockActual: z.coerce
    .number<string>({ error: "El stock actual es obligatorio." })
    .int({ error: "El stock actual debe ser un número entero." })
    .min(0, { error: "El stock actual no puede ser negativo." }),
  stockMinimo: z.coerce
    .number<string>({ error: "El stock mínimo es obligatorio." })
    .int({ error: "El stock mínimo debe ser un número entero." })
    .min(0, { error: "El stock mínimo no puede ser negativo." }),
});

export type DatosProductoFormulario = z.input<typeof esquemaProducto>;
export type DatosProducto = z.output<typeof esquemaProducto>;

export const esquemaProveedor = z.object({
  nombreContacto: z
    .string()
    .trim()
    .min(3, { error: "El nombre de contacto debe tener al menos 3 caracteres." }),
  correo: z
    .string()
    .trim()
    .min(1, { error: "El correo es obligatorio." })
    .pipe(z.email({ error: "Ingresa un correo válido." })),
  telefono: z
    .string()
    .trim()
    .regex(/^[0-9]{7,15}$/, { error: "El teléfono debe contener solo números (7 a 15 dígitos)." }),
});

export type DatosProveedor = z.infer<typeof esquemaProveedor>;
