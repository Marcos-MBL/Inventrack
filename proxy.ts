import { NextResponse } from "next/server";
import { auth } from "@/lib/autenticacion";

// Next.js 16 renombró "middleware.ts" a "proxy.ts" (misma funcionalidad).
// Se ejecuta por defecto en runtime Node.js, por lo que puede importar
// la configuración completa de Auth.js (con el adapter de Prisma) sin problema.

const RUTAS_PROTEGIDAS = ["/inventario", "/configuracion", "/proveedores", "/reportes", "/movimientos"];
// Vendedor es de solo lectura de productos/ventas y no debe entrar a Reportes
// ni Configuración. Los permisos de escritura se validan en cada Server Action
// con verificarRol() (lib/autorizacion.ts).
const RUTAS_RESTRINGIDAS_PARA_VENDEDOR = ["/configuracion", "/reportes"];

export const proxy = auth((peticion) => {
  const { nextUrl } = peticion;
  const estaAutenticado = !!peticion.auth;
  const rolUsuario = peticion.auth?.user?.rol;

  const esRutaProtegida = RUTAS_PROTEGIDAS.some((ruta) => nextUrl.pathname.startsWith(ruta));
  const esRutaRestringidaParaVendedor = RUTAS_RESTRINGIDAS_PARA_VENDEDOR.some((ruta) =>
    nextUrl.pathname.startsWith(ruta),
  );

  if (!estaAutenticado && esRutaProtegida) {
    const urlLogin = new URL("/login", nextUrl);
    urlLogin.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(urlLogin);
  }

  if (esRutaRestringidaParaVendedor && rolUsuario === "VENDEDOR") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/inventario/:path*",
    "/configuracion/:path*",
    "/proveedores/:path*",
    "/reportes/:path*",
    "/movimientos/:path*",
  ],
};
