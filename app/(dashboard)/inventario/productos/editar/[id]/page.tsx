import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/autenticacion";
import { prisma } from "@/lib/prisma";
import FormularioProducto from "@/componentes/productos/FormularioProducto";

// auth() y las consultas a Prisma son dinámicas en cada request; con Cache
// Components eso bloquea el prerenderizado. Se permite explícitamente en
// vez de envolver la página en <Suspense>.
export const instant = false;

type PropiedadesPaginaEditarProducto = {
  params: Promise<{ id: string }>;
};

export default async function PaginaEditarProducto({ params }: PropiedadesPaginaEditarProducto) {
  await connection();

  const sesion = await auth();
  // Vendedor es de solo lectura de productos (ver proxy.ts); no puede editar.
  if (sesion?.user?.rol === "VENDEDOR") {
    redirect("/inventario/productos");
  }

  const { id } = await params;
  const idProducto = Number(id);
  if (!Number.isInteger(idProducto) || idProducto <= 0) {
    notFound();
  }

  const [producto, categorias, proveedores] = await Promise.all([
    prisma.producto.findUnique({ where: { id: idProducto } }),
    prisma.categoria.findMany({ orderBy: { nombre: "asc" } }),
    prisma.proveedor.findMany({ orderBy: { nombreContacto: "asc" } }),
  ]);

  if (!producto) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-100">Editar producto</h1>
        <p className="mt-2 text-slate-400">Modifica los datos del producto.</p>
      </div>

      <FormularioProducto
        modo="editar"
        producto={{
          id: producto.id,
          nombre: producto.nombre,
          descripcion: producto.descripcion,
          categoriaId: producto.categoriaId,
          proveedorId: producto.proveedorId,
          precio: Number(producto.precio),
          stockActual: producto.stockActual,
          stockMinimo: producto.stockMinimo,
        }}
        categorias={categorias}
        proveedores={proveedores}
      />
    </div>
  );
}
