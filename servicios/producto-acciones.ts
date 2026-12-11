"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { esquemaProducto, type DatosProducto } from "@/lib/esquemas";
import { esGestorDeInventarioAutenticado, MENSAJE_NO_AUTORIZADO } from "@/lib/autorizacion";

export type ResultadoAccionProducto = { exito: true } | { exito: false; error: string };

export async function crearProducto(valores: DatosProducto): Promise<ResultadoAccionProducto> {
  if (!(await esGestorDeInventarioAutenticado())) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const analisis = esquemaProducto.safeParse(valores);
  if (!analisis.success) {
    return { exito: false, error: analisis.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const datos = analisis.data;

  try {
    await prisma.producto.create({
      data: {
        nombre: datos.nombre,
        descripcion: datos.descripcion && datos.descripcion.length > 0 ? datos.descripcion : null,
        precio: new Prisma.Decimal(datos.precio),
        stockActual: datos.stockActual,
        stockMinimo: datos.stockMinimo,
        categoriaId: datos.categoriaId,
        proveedorId: datos.proveedorId,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { exito: false, error: "La categoría o el proveedor seleccionados ya no existen." };
    }
    throw error;
  }

  revalidatePath("/inventario/productos");
  redirect("/inventario/productos");
}

export async function actualizarProducto(
  id: number,
  valores: DatosProducto,
): Promise<ResultadoAccionProducto> {
  if (!(await esGestorDeInventarioAutenticado())) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const analisis = esquemaProducto.safeParse(valores);
  if (!analisis.success) {
    return { exito: false, error: analisis.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const datos = analisis.data;

  try {
    await prisma.producto.update({
      where: { id },
      data: {
        nombre: datos.nombre,
        descripcion: datos.descripcion && datos.descripcion.length > 0 ? datos.descripcion : null,
        precio: new Prisma.Decimal(datos.precio),
        stockActual: datos.stockActual,
        stockMinimo: datos.stockMinimo,
        categoriaId: datos.categoriaId,
        proveedorId: datos.proveedorId,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2003") {
        return { exito: false, error: "La categoría o el proveedor seleccionados ya no existen." };
      }
      if (error.code === "P2025") {
        return {
          exito: false,
          error: "El producto ya no existe; puede que haya sido eliminado por otra persona.",
        };
      }
    }
    throw error;
  }

  revalidatePath("/inventario/productos");
  redirect("/inventario/productos");
}

export async function eliminarProducto(id: number): Promise<ResultadoAccionProducto> {
  if (!(await esGestorDeInventarioAutenticado())) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  try {
    await prisma.producto.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { exito: false, error: "El producto ya no existe." };
    }
    throw error;
  }

  revalidatePath("/inventario/productos");
  return { exito: true };
}
