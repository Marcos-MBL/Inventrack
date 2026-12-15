import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/componentes/ui/table";

const formatoFecha = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "short",
  timeStyle: "short",
});

type FilaMovimiento = {
  id: number;
  creadoEn: Date;
  cantidad: number;
  tipo: "ENTRADA" | "SALIDA";
  motivo: string;
  usuario: { name: string | null; email: string | null };
  producto: { nombre: string };
};

type PropiedadesTablaMovimientos = {
  movimientos: FilaMovimiento[];
};

export default function TablaMovimientos({ movimientos }: PropiedadesTablaMovimientos) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Fecha</TableHead>
          <TableHead>Usuario</TableHead>
          <TableHead>Producto</TableHead>
          <TableHead>Cantidad</TableHead>
          <TableHead>Motivo</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {movimientos.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              No hay movimientos registrados.
            </TableCell>
          </TableRow>
        ) : (
          movimientos.map((movimiento) => (
            <TableRow key={movimiento.id}>
              <TableCell>{formatoFecha.format(movimiento.creadoEn)}</TableCell>
              <TableCell>{movimiento.usuario.name ?? movimiento.usuario.email}</TableCell>
              <TableCell className="font-medium text-foreground">{movimiento.producto.nombre}</TableCell>
              <TableCell
                className={
                  movimiento.tipo === "ENTRADA"
                    ? "font-semibold text-emerald-500 dark:text-emerald-400"
                    : "font-semibold text-rose-500 dark:text-rose-400"
                }
              >
                {movimiento.tipo === "ENTRADA" ? "+" : ""}
                {movimiento.cantidad}
              </TableCell>
              <TableCell>{movimiento.motivo}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
