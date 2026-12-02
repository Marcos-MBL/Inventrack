import { NextResponse } from "next/server";
import { auth } from "@/lib/autenticacion";

// Next.js 16 renombró "middleware.ts" a "proxy.ts" (misma funcionalidad).
// Se ejecuta por defecto en runtime Node.js, por lo que puede importar
// la configuración completa de Auth.js (con el adapter de Prisma) sin problema.

const RUTAS_PROTEGIDAS = ["/inventario", "/configuracion", "/proveedores", "/reportes"];
const RUTAS_SOLO_ADMINISTRADOR = ["/configuracion", "/proveedores", "/reportes"];

export const proxy = auth((peticion) => {
  const { nextUrl } = peticion;
  const estaAutenticado = !!peticion.auth;
  const rolUsuario = peticion.auth?.user?.rol;

  const esRutaProtegida = RUTAS_PROTEGIDAS.some((ruta) => nextUrl.pathname.startsWith(ruta));
  const esRutaSoloAdministrador = RUTAS_SOLO_ADMINISTRADOR.some((ruta) => nextUrl.pathname.startsWith(ruta));

  if (!estaAutenticado && esRutaProtegida) {
    const urlLogin = new URL("/login", nextUrl);
    urlLogin.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(urlLogin);
  }

  if (esRutaSoloAdministrador && rolUsuario !== "ADMINISTRADOR") {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/inventario/:path*", "/configuracion/:path*", "/proveedores/:path*", "/reportes/:path*"],
};
