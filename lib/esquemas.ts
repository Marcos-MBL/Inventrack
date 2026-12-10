import { z } from "zod";

export const esquemaCategoria = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, { error: "El nombre debe tener al menos 3 caracteres." }),
});

export type DatosCategoria = z.infer<typeof esquemaCategoria>;
