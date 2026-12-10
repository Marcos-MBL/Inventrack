import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/componentes/ui/table";
import BotonEliminarCategoria from "@/componentes/categorias/BotonEliminarCategoria";
import FormularioCategoria from "@/componentes/categorias/FormularioCategoria";

type FilaCategoria = {
  id: number;
  nombre: string;
  _count: { productos: number };
};

type PropiedadesTablaCategorias = {
  categorias: FilaCategoria[];
  esAdministrador: boolean;
};

export default function TablaCategorias({ categorias, esAdministrador }: PropiedadesTablaCategorias) {
  const totalColumnas = esAdministrador ? 4 : 3;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>ID</TableHead>
          <TableHead>Nombre</TableHead>
          <TableHead>Productos asociados</TableHead>
          {esAdministrador && <TableHead className="text-right">Acciones</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {categorias.length === 0 ? (
          <TableRow>
            <TableCell colSpan={totalColumnas} className="text-center text-muted-foreground">
              No hay categorías registradas.
            </TableCell>
          </TableRow>
        ) : (
          categorias.map((categoria) => (
            <TableRow key={categoria.id}>
              <TableCell>{categoria.id}</TableCell>
              <TableCell>{categoria.nombre}</TableCell>
              <TableCell>{categoria._count.productos}</TableCell>
              {esAdministrador && (
                <TableCell className="flex justify-end gap-1">
                  <FormularioCategoria
                    modo="editar"
                    categoria={{ id: categoria.id, nombre: categoria.nombre }}
                  />
                  <BotonEliminarCategoria
                    id={categoria.id}
                    nombre={categoria.nombre}
                    tieneProductosAsociados={categoria._count.productos > 0}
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
