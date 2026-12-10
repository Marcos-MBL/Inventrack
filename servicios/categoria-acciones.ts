"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { esquemaCategoria, type DatosCategoria } from "@/lib/esquemas";
import { esAdministradorAutenticado, MENSAJE_NO_AUTORIZADO } from "@/lib/autorizacion";

export type ResultadoAccionCategoria = { exito: true } | { exito: false; error: string };

export async function crearCategoria(valores: DatosCategoria): Promise<ResultadoAccionCategoria> {
  if (!(await esAdministradorAutenticado())) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const analisis = esquemaCategoria.safeParse(valores);
  if (!analisis.success) {
    return { exito: false, error: analisis.error.issues[0]?.message ?? "Datos inválidos." };
  }

  try {
    await prisma.categoria.create({ data: { nombre: analisis.data.nombre } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { exito: false, error: "Ya existe una categoría con ese nombre." };
    }
    throw error;
  }

  revalidatePath("/categorias");
  return { exito: true };
}

export async function actualizarCategoria(
  id: number,
  valores: DatosCategoria,
): Promise<ResultadoAccionCategoria> {
  if (!(await esAdministradorAutenticado())) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const analisis = esquemaCategoria.safeParse(valores);
  if (!analisis.success) {
    return { exito: false, error: analisis.error.issues[0]?.message ?? "Datos inválidos." };
  }

  try {
    await prisma.categoria.update({ where: { id }, data: { nombre: analisis.data.nombre } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return { exito: false, error: "Ya existe una categoría con ese nombre." };
      }
      if (error.code === "P2025") {
        return {
          exito: false,
          error: "La categoría ya no existe; puede que haya sido eliminada por otra persona.",
        };
      }
    }
    throw error;
  }

  revalidatePath("/categorias");
  return { exito: true };
}

export async function eliminarCategoria(id: number): Promise<ResultadoAccionCategoria> {
  if (!(await esAdministradorAutenticado())) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const productosAsociados = await prisma.producto.count({ where: { categoriaId: id } });
  if (productosAsociados > 0) {
    return {
      exito: false,
      error: `No se puede eliminar: hay ${productosAsociados} producto(s) asociado(s) a esta categoría.`,
    };
  }

  try {
    await prisma.categoria.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return { exito: false, error: "No se puede eliminar: hay productos asociados a esta categoría." };
      }
      if (error.code === "P2025") {
        return { exito: false, error: "La categoría ya no existe." };
      }
    }
    throw error;
  }

  revalidatePath("/categorias");
  return { exito: true };
}
