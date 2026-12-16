import Link from "next/link";
import { connection } from "next/server";
import { Plus } from "lucide-react";
import { auth } from "@/lib/autenticacion";
import { prisma } from "@/lib/prisma";
import { Button } from "@/componentes/ui/button";
import TablaProductos from "@/componentes/productos/TablaProductos";
import BarraBusqueda from "@/componentes/productos/BarraBusqueda";
import BotonExportar from "@/componentes/productos/BotonExportar";

// auth() y la consulta a Prisma son dinámicas en cada request; con Cache
// Components eso bloquea el prerenderizado. Se permite explícitamente en
// vez de envolver la página en <Suspense>.
export const instant = false;

type PropiedadesPaginaProductos = {
  searchParams: Promise<{ query?: string }>;
};

export default async function PaginaProductos({ searchParams }: PropiedadesPaginaProductos) {
  await connection();

  const { query: textoBuscado = "" } = await searchParams;

  const sesion = await auth();
  // Vendedor es de solo lectura de productos (ver proxy.ts); no puede crear.
  const esGestorDeInventario = sesion?.user?.rol === "ADMINISTRADOR" || sesion?.user?.rol === "ALMACENERO";

  const productos = await prisma.producto.findMany({
    where: textoBuscado
      ? { nombre: { contains: textoBuscado, mode: "insensitive" } }
      : undefined,
    orderBy: { nombre: "asc" },
    include: { categoria: true, proveedor: true },
  });

  const filas = productos.map((producto) => ({
    id: producto.id,
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    precio: Number(producto.precio),
    stockActual: producto.stockActual,
    stockMinimo: producto.stockMinimo,
    categoria: { nombre: producto.categoria.nombre },
    proveedor: { nombreContacto: producto.proveedor.nombreContacto },
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Productos</h1>
          <p className="mt-2 text-slate-400">Catálogo de productos del inventario.</p>
        </div>
        {esGestorDeInventario && (
          <Button asChild>
            <Link href="/inventario/productos/nuevo">
              <Plus />
              Nuevo producto
            </Link>
          </Button>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <BarraBusqueda />
        <BotonExportar productos={filas} />
      </div>

      <TablaProductos productos={filas} puedeGestionar={esGestorDeInventario} textoBuscado={textoBuscado} />
    </div>
  );
}
