import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/componentes/ui/table";
import BotonEliminarProveedor from "@/componentes/proveedores/BotonEliminarProveedor";
import FormularioProveedor from "@/componentes/proveedores/FormularioProveedor";

type FilaProveedor = {
  id: number;
  nombreContacto: string;
  telefono: string;
  correo: string;
  _count: { productos: number };
};

type PropiedadesTablaProveedores = {
  proveedores: FilaProveedor[];
  puedeGestionar: boolean;
};

export default function TablaProveedores({ proveedores, puedeGestionar }: PropiedadesTablaProveedores) {
  const totalColumnas = puedeGestionar ? 5 : 4;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nombre de contacto</TableHead>
          <TableHead>Correo</TableHead>
          <TableHead>Teléfono</TableHead>
          <TableHead>Productos asociados</TableHead>
          {puedeGestionar && <TableHead className="text-right">Acciones</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {proveedores.length === 0 ? (
          <TableRow>
            <TableCell colSpan={totalColumnas} className="text-center text-muted-foreground">
              No hay proveedores registrados.
            </TableCell>
          </TableRow>
        ) : (
          proveedores.map((proveedor) => (
            <TableRow key={proveedor.id}>
              <TableCell className="font-medium text-foreground">{proveedor.nombreContacto}</TableCell>
              <TableCell>{proveedor.correo}</TableCell>
              <TableCell>{proveedor.telefono}</TableCell>
              <TableCell>{proveedor._count.productos}</TableCell>
              {puedeGestionar && (
                <TableCell className="flex justify-end gap-1">
                  <FormularioProveedor
                    modo="editar"
                    proveedor={{
                      id: proveedor.id,
                      nombreContacto: proveedor.nombreContacto,
                      telefono: proveedor.telefono,
                      correo: proveedor.correo,
                    }}
                  />
                  <BotonEliminarProveedor
                    id={proveedor.id}
                    nombreContacto={proveedor.nombreContacto}
                    tieneProductosAsociados={proveedor._count.productos > 0}
                  />
                </TableCell>
              )}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
