import Link from "next/link";
import { Pencil } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/componentes/ui/table";
import { Badge } from "@/componentes/ui/badge";
import { Button } from "@/componentes/ui/button";
import BotonEliminarProducto from "@/componentes/productos/BotonEliminarProducto";
import AjusteStock from "@/componentes/productos/AjusteStock";

const formatoMoneda = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
});

type FilaProducto = {
  id: number;
  nombre: string;
  precio: number;
  stockActual: number;
  stockMinimo: number;
  categoria: { nombre: string };
  proveedor: { nombreContacto: string };
};

type PropiedadesTablaProductos = {
  productos: FilaProducto[];
  puedeAdministrar: boolean;
  puedeAjustarStock: boolean;
  textoBuscado?: string;
};

export default function TablaProductos({
  productos,
  puedeAdministrar,
  puedeAjustarStock,
  textoBuscado,
}: PropiedadesTablaProductos) {
  const totalColumnas = puedeAdministrar ? 6 : 5;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Producto</TableHead>
          <TableHead>Categoría</TableHead>
          <TableHead>Proveedor</TableHead>
          <TableHead>Precio</TableHead>
          <TableHead>Stock actual</TableHead>
          {puedeAdministrar && <TableHead className="text-right">Acciones</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {productos.length === 0 ? (
          <TableRow>
            <TableCell colSpan={totalColumnas} className="text-center text-muted-foreground">
              {textoBuscado
                ? "No se encontraron productos con ese nombre."
                : "No hay productos registrados."}
            </TableCell>
          </TableRow>
        ) : (
          productos.map((producto) => {
            const stockSuficiente = producto.stockActual >= producto.stockMinimo;

            return (
              <TableRow key={producto.id}>
                <TableCell className="font-medium text-foreground">{producto.nombre}</TableCell>
                <TableCell>{producto.categoria.nombre}</TableCell>
                <TableCell>{producto.proveedor.nombreContacto}</TableCell>
                <TableCell>{formatoMoneda.format(producto.precio)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge variant={stockSuficiente ? "exito" : "peligro"}>
                      {producto.stockActual} {stockSuficiente ? "en stock" : "stock bajo"}
                    </Badge>
                    {puedeAjustarStock && (
                      <AjusteStock productoId={producto.id} nombre={producto.nombre} />
                    )}
                  </div>
                </TableCell>
                {puedeAdministrar && (
                  <TableCell className="flex justify-end gap-1">
                    <Button asChild variant="ghost" size="icon-sm" aria-label="Editar producto">
                      <Link href={`/inventario/productos/editar/${producto.id}`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <BotonEliminarProducto id={producto.id} nombre={producto.nombre} />
                  </TableCell>
                )}
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
