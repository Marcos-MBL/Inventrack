"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { auth } from "@/lib/autenticacion";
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

export async function ajustarStock(
  productoId: number,
  cantidad: number,
  motivo: string,
): Promise<ResultadoAccionProducto> {
  if (!(await esGestorDeInventarioAutenticado())) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  const sesion = await auth();
  const usuarioId = sesion?.user?.id;
  if (!usuarioId) {
    return { exito: false, error: MENSAJE_NO_AUTORIZADO };
  }

  if (!Number.isInteger(cantidad) || cantidad === 0) {
    return { exito: false, error: "La cantidad debe ser un número entero distinto de 0." };
  }

  const motivoNormalizado = motivo.trim();
  if (motivoNormalizado.length < 3) {
    return { exito: false, error: "El motivo debe tener al menos 3 caracteres." };
  }

  try {
    // La lectura del stock se hace dentro de la transacción para que la
    // validación de stock suficiente y la actualización sean atómicas.
    await prisma.$transaction(async (tx) => {
      const producto = await tx.producto.findUnique({
        where: { id: productoId },
        select: { stockActual: true },
      });

      if (!producto) {
        throw new Error("PRODUCTO_NO_ENCONTRADO");
      }

      if (producto.stockActual + cantidad < 0) {
        throw new Error("STOCK_INSUFICIENTE");
      }

      await tx.producto.update({
        where: { id: productoId },
        data: { stockActual: { increment: cantidad } },
      });

      await tx.movimiento.create({
        data: {
          cantidad,
          tipo: cantidad > 0 ? "ENTRADA" : "SALIDA",
          motivo: motivoNormalizado,
          usuarioId,
          productoId,
        },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "PRODUCTO_NO_ENCONTRADO") {
      return { exito: false, error: "El producto ya no existe." };
    }
    if (error instanceof Error && error.message === "STOCK_INSUFICIENTE") {
      return { exito: false, error: "No hay stock suficiente para realizar esta operación." };
    }
    throw error;
  }

  revalidatePath("/inventario/productos");
  revalidatePath("/movimientos");
  return { exito: true };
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
