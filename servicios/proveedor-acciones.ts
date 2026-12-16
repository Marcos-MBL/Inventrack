"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { esquemaProveedor, type DatosProveedor } from "@/lib/esquemas";
import { verificarRol, MENSAJE_NO_AUTORIZADO } from "@/lib/autorizacion";

export type ResultadoAccionProveedor = { exito: true } | { exito: false; error: string };

export async function listarProveedores() {
  // Al vivir en un archivo "use server", también es invocable por POST directo.
  if (!(await verificarRol("ADMINISTRADOR", "ALMACENERO", "VENDEDOR"))) {
    return [];
  }

  return prisma.proveedor.findMany({
    orderBy: { nombreContacto: "asc" },
    include: { _count: { select: { productos: true } } },
  });
}

export async function crearProveedor(valores: DatosProveedor): Promise<ResultadoAccionProveedor> {
  if (!(await verificarRol("ADMINISTRADOR"))) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const analisis = esquemaProveedor.safeParse(valores);
  if (!analisis.success) {
    return { exito: false, error: analisis.error.issues[0]?.message ?? "Datos inválidos." };
  }

  await prisma.proveedor.create({ data: analisis.data });

  revalidatePath("/proveedores");
  return { exito: true };
}

export async function actualizarProveedor(
  id: number,
  valores: DatosProveedor,
): Promise<ResultadoAccionProveedor> {
  if (!(await verificarRol("ADMINISTRADOR"))) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const analisis = esquemaProveedor.safeParse(valores);
  if (!analisis.success) {
    return { exito: false, error: analisis.error.issues[0]?.message ?? "Datos inválidos." };
  }

  try {
    await prisma.proveedor.update({ where: { id }, data: analisis.data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return {
        exito: false,
        error: "El proveedor ya no existe; puede que haya sido eliminado por otra persona.",
      };
    }
    throw error;
  }

  revalidatePath("/proveedores");
  return { exito: true };
}

export async function eliminarProveedor(id: number): Promise<ResultadoAccionProveedor> {
  if (!(await verificarRol("ADMINISTRADOR"))) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const productosAsociados = await prisma.producto.count({ where: { proveedorId: id } });
  if (productosAsociados > 0) {
    return {
      exito: false,
      error: `No se puede eliminar: hay ${productosAsociados} producto(s) asociado(s) a este proveedor.`,
    };
  }

  try {
    await prisma.proveedor.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return { exito: false, error: "No se puede eliminar: hay productos asociados a este proveedor." };
      }
      if (error.code === "P2025") {
        return { exito: false, error: "El proveedor ya no existe." };
      }
    }
    throw error;
  }

  revalidatePath("/proveedores");
  return { exito: true };
}
