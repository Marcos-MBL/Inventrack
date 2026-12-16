"use client";

import { utils, writeFile } from "xlsx";
import { FileSpreadsheet } from "lucide-react";
import { Button } from "@/componentes/ui/button";

type FilaProductoExportar = {
  nombre: string;
  descripcion: string | null;
  precio: number;
  stockActual: number;
  categoria: { nombre: string };
  proveedor: { nombreContacto: string };
};

type PropiedadesBotonExportar = {
  productos: FilaProductoExportar[];
};

export default function BotonExportar({ productos }: PropiedadesBotonExportar) {
  function manejarExportar() {
    const filas = productos.map((producto) => ({
      Producto: producto.nombre,
      Descripción: producto.descripcion ?? "",
      Categoría: producto.categoria.nombre,
      Proveedor: producto.proveedor.nombreContacto,
      Precio: producto.precio,
      "Stock Actual": producto.stockActual,
    }));

    const hoja = utils.json_to_sheet(filas);
    const libro = utils.book_new();
    utils.book_append_sheet(libro, hoja, "Productos");

    const fecha = new Date().toISOString().slice(0, 10);
    writeFile(libro, `InvenTrack_Reporte_${fecha}.xlsx`);
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={manejarExportar}
      className="border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 dark:border-emerald-500/40 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
    >
      <FileSpreadsheet />
      Exportar a Excel
    </Button>
  );
}
