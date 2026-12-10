import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/componentes/ui/table";
import { Badge } from "@/componentes/ui/badge";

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
};

export default function TablaProductos({ productos }: PropiedadesTablaProductos) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Producto</TableHead>
          <TableHead>Categoría</TableHead>
          <TableHead>Proveedor</TableHead>
          <TableHead>Precio</TableHead>
          <TableHead>Stock actual</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {productos.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              No hay productos registrados.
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
                  <Badge variant={stockSuficiente ? "exito" : "peligro"}>
                    {producto.stockActual} {stockSuficiente ? "en stock" : "stock bajo"}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}
