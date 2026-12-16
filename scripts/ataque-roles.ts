// Prueba de control de acceso sobre las Server Actions de InvenTrack.
//
// Invoca cada acción por HTTP, igual que lo haría un atacante, con la sesión
// real de cada rol. Solo ataca registros señuelo creados por el propio script.
//
// Requisitos: `npm run dev` levantado y los usuarios de prisma/seed.ts.
// Uso: npx tsx scripts/ataque-roles.ts
// Sale con código 0 (protegido), 1 (vulnerable) o 2 (prueba no concluyente).

import "dotenv/config";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { PrismaClient } from "../lib/generated/prisma/client";

const URL_BASE = process.env.URL_BASE ?? "http://localhost:3000";
const RUTA_MANIFIESTO = ".next/dev/server/server-reference-manifest.json";
const MARCA = `SEÑUELO-PENTEST-${Date.now()}`;

// El script usa las contraseñas de prueba del seed: nunca debe apuntar a un
// servidor que no sea local.
if (!["localhost", "127.0.0.1"].includes(new URL(URL_BASE).hostname)) {
  throw new Error("Este script solo puede ejecutarse contra un servidor local.");
}

type Credenciales = { correo: string; contrasena: string; rol: string };
type Atacante = { etiqueta: string; rol: string | null; credenciales?: Credenciales };

function usuarioDelSeed(correo: string, contrasena: string, rol: string): Atacante {
  return { etiqueta: rol, rol, credenciales: { correo, contrasena, rol } };
}

// El ADMINISTRADOR va al final: es el control positivo de cada acción.
const ATACANTES: Atacante[] = [
  { etiqueta: "SIN SESIÓN", rol: null },
  usuarioDelSeed("vendedor@inventrack.test", "vendedor1234", "VENDEDOR"),
  usuarioDelSeed("almacenero@inventrack.test", "almacenero1234", "ALMACENERO"),
  usuarioDelSeed("admin@inventrack.test", "admin1234", "ADMINISTRADOR"),
];
const ADMINISTRADOR = ATACANTES[ATACANTES.length - 1];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// --- Registros señuelo ------------------------------------------------------

const crearCategoria = () => prisma.categoria.create({ data: { nombre: `${MARCA} ${randomUUID()}` } });

const crearProveedor = () =>
  prisma.proveedor.create({
    data: { nombreContacto: `${MARCA} ${randomUUID()}`, telefono: "000000000", correo: "senuelo@ejemplo.com" },
  });

async function crearProducto() {
  const [categoria, proveedor] = await Promise.all([crearCategoria(), crearProveedor()]);
  return prisma.producto.create({
    data: {
      nombre: `${MARCA} ${randomUUID()}`,
      precio: 1,
      stockActual: 0,
      stockMinimo: 0,
      categoriaId: categoria.id,
      proveedorId: proveedor.id,
    },
  });
}

async function limpiar() {
  const senuelo = { startsWith: MARCA };
  await prisma.movimiento.deleteMany({ where: { producto: { nombre: senuelo } } });
  await prisma.producto.deleteMany({ where: { nombre: senuelo } });
  await prisma.proveedor.deleteMany({ where: { nombreContacto: senuelo } });
  await prisma.categoria.deleteMany({ where: { nombre: senuelo } });
  await prisma.user.deleteMany({ where: { name: senuelo } });
}

// --- Casos de ataque --------------------------------------------------------

type Caso = {
  accion: string;
  archivo: string;
  ruta: string;
  rolesPermitidos: string[];
  // Prepara los señuelos y devuelve los argumentos y cómo saber si la acción
  // tuvo efecto. La única prueba válida es el estado de la base de datos.
  preparar: () => Promise<{ argumentos: unknown[]; tuvoEfecto: (respuesta: string) => Promise<boolean> }>;
};

const SOLO_ADMINISTRADOR = ["ADMINISTRADOR"];
const productos = { archivo: "servicios/producto-acciones.ts", ruta: "/inventario/productos" };
const proveedores = { archivo: "servicios/proveedor-acciones.ts", ruta: "/proveedores" };
const categorias = { archivo: "servicios/categoria-acciones.ts", ruta: "/categorias" };

async function datosProducto(nombre: string) {
  const [categoria, proveedor] = await Promise.all([crearCategoria(), crearProveedor()]);
  return {
    nombre,
    precio: 2,
    stockActual: 0,
    stockMinimo: 0,
    categoriaId: categoria.id,
    proveedorId: proveedor.id,
  };
}

const datosProveedor = (nombre: string) => ({
  nombreContacto: nombre,
  telefono: "111111111",
  correo: "senuelo@ejemplo.com",
});

const CASOS: Caso[] = [
  {
    ...productos,
    accion: "crearProducto",
    ruta: "/inventario/productos/nuevo",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const nombre = `${MARCA} ${randomUUID()}`;
      return {
        argumentos: [await datosProducto(nombre)],
        tuvoEfecto: async () => (await prisma.producto.count({ where: { nombre } })) > 0,
      };
    },
  },
  {
    ...productos,
    accion: "actualizarProducto",
    ruta: "/inventario/productos/nuevo",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const { id } = await crearProducto();
      const nombre = `${MARCA} ${randomUUID()}`;
      return {
        argumentos: [id, await datosProducto(nombre)],
        tuvoEfecto: async () => (await prisma.producto.count({ where: { id, nombre } })) > 0,
      };
    },
  },
  {
    ...productos,
    accion: "ajustarStock",
    rolesPermitidos: ["ADMINISTRADOR", "ALMACENERO"],
    async preparar() {
      const { id } = await crearProducto();
      return {
        argumentos: [id, 5, "Prueba de control de acceso"],
        tuvoEfecto: async () => (await prisma.producto.count({ where: { id, stockActual: 5 } })) > 0,
      };
    },
  },
  {
    ...productos,
    accion: "eliminarProducto",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const { id } = await crearProducto();
      return {
        argumentos: [id],
        tuvoEfecto: async () => (await prisma.producto.count({ where: { id } })) === 0,
      };
    },
  },
  {
    ...proveedores,
    accion: "listarProveedores",
    rolesPermitidos: ["ADMINISTRADOR", "ALMACENERO", "VENDEDOR"],
    async preparar() {
      const { nombreContacto } = await crearProveedor();
      return { argumentos: [], tuvoEfecto: async (respuesta) => respuesta.includes(nombreContacto) };
    },
  },
  {
    ...proveedores,
    accion: "crearProveedor",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const nombre = `${MARCA} ${randomUUID()}`;
      return {
        argumentos: [datosProveedor(nombre)],
        tuvoEfecto: async () => (await prisma.proveedor.count({ where: { nombreContacto: nombre } })) > 0,
      };
    },
  },
  {
    ...proveedores,
    accion: "actualizarProveedor",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const { id } = await crearProveedor();
      const nombre = `${MARCA} ${randomUUID()}`;
      return {
        argumentos: [id, datosProveedor(nombre)],
        tuvoEfecto: async () => (await prisma.proveedor.count({ where: { id, nombreContacto: nombre } })) > 0,
      };
    },
  },
  {
    ...proveedores,
    accion: "eliminarProveedor",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const { id } = await crearProveedor();
      return {
        argumentos: [id],
        tuvoEfecto: async () => (await prisma.proveedor.count({ where: { id } })) === 0,
      };
    },
  },
  {
    ...categorias,
    accion: "crearCategoria",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const nombre = `${MARCA} ${randomUUID()}`;
      return {
        argumentos: [{ nombre }],
        tuvoEfecto: async () => (await prisma.categoria.count({ where: { nombre } })) > 0,
      };
    },
  },
  {
    ...categorias,
    accion: "actualizarCategoria",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const { id } = await crearCategoria();
      const nombre = `${MARCA} ${randomUUID()}`;
      return {
        argumentos: [id, { nombre }],
        tuvoEfecto: async () => (await prisma.categoria.count({ where: { id, nombre } })) > 0,
      };
    },
  },
  {
    ...categorias,
    accion: "eliminarCategoria",
    rolesPermitidos: SOLO_ADMINISTRADOR,
    async preparar() {
      const { id } = await crearCategoria();
      return {
        argumentos: [id],
        tuvoEfecto: async () => (await prisma.categoria.count({ where: { id } })) === 0,
      };
    },
  },
];

// --- Cliente HTTP -----------------------------------------------------------

// Cliente mínimo con su propio tarro de cookies.
function crearNavegador() {
  const cookies = new Map<string, string>();

  return async function pedir(ruta: string, opciones: RequestInit = {}) {
    const cabeceras = new Headers(opciones.headers);
    if (cookies.size > 0) {
      cabeceras.set("cookie", [...cookies].map(([nombre, valor]) => `${nombre}=${valor}`).join("; "));
    }

    const respuesta = await fetch(new URL(ruta, URL_BASE), {
      ...opciones,
      headers: cabeceras,
      redirect: "manual",
    });

    for (const cookie of respuesta.headers.getSetCookie()) {
      const [par] = cookie.split(";");
      const separador = par.indexOf("=");
      cookies.set(par.slice(0, separador), par.slice(separador + 1));
    }

    return respuesta;
  };
}

type Navegador = ReturnType<typeof crearNavegador>;

async function iniciarSesion({ correo, contrasena, rol }: Credenciales): Promise<Navegador> {
  const pedir = crearNavegador();
  const { csrfToken } = (await (await pedir("/api/auth/csrf")).json()) as { csrfToken: string };

  await pedir("/api/auth/callback/credentials", {
    method: "POST",
    body: new URLSearchParams({ csrfToken, correo, contrasena }),
  });

  const sesion = (await (await pedir("/api/auth/session")).json()) as { user?: { rol?: string } } | null;
  if (sesion?.user?.rol !== rol) {
    throw new Error(`No se pudo iniciar sesión como ${rol}. Revisa los usuarios de prisma/seed.ts.`);
  }

  return pedir;
}

async function obtenerIdsDeAcciones(pedir: Navegador) {
  // Visitar las páginas obliga a Turbopack a compilarlas y registrar sus acciones.
  for (const ruta of new Set(CASOS.map((caso) => caso.ruta))) {
    await (await pedir(ruta)).text();
  }

  const manifiesto = JSON.parse(await readFile(RUTA_MANIFIESTO, "utf8")) as {
    node: Record<string, { filename?: string; exportedName?: string }>;
  };

  return new Map(
    Object.entries(manifiesto.node).map(([id, datos]) => [`${datos.filename}#${datos.exportedName}`, id]),
  );
}

async function invocar(pedir: Navegador, ruta: string, idAccion: string, argumentos: unknown[]) {
  const respuesta = await pedir(ruta, {
    method: "POST",
    headers: {
      "Next-Action": idAccion,
      "Content-Type": "text/plain;charset=UTF-8",
      Accept: "text/x-component",
      Origin: new URL(URL_BASE).origin,
    },
    body: JSON.stringify(argumentos),
  });

  return respuesta.text();
}

// --- Ejecución --------------------------------------------------------------

async function principal() {
  const navegadores = new Map<Atacante, Navegador>();
  for (const atacante of ATACANTES) {
    navegadores.set(
      atacante,
      atacante.credenciales ? await iniciarSesion(atacante.credenciales) : crearNavegador(),
    );
  }
  const ids = await obtenerIdsDeAcciones(navegadores.get(ADMINISTRADOR)!);

  let vulnerable = false;
  let concluyente = true;

  try {
    for (const caso of CASOS) {
      const idAccion = ids.get(`${caso.archivo}#${caso.accion}`);
      if (!idAccion) {
        console.log(`${caso.accion.padEnd(22)} NO CONCLUYENTE: no está en el manifiesto de Next.js`);
        concluyente = false;
        continue;
      }

      const resultados: string[] = [];
      for (const atacante of ATACANTES) {
        const { argumentos, tuvoEfecto } = await caso.preparar();
        // Sin sesión, proxy.ts redirige las rutas protegidas; se entra por /login.
        const ruta = atacante.rol ? caso.ruta : "/login";
        const respuesta = await invocar(navegadores.get(atacante)!, ruta, idAccion, argumentos);
        const efecto = await tuvoEfecto(respuesta);
        const permitido = atacante.rol !== null && caso.rolesPermitidos.includes(atacante.rol);

        let veredicto = efecto ? "permitido" : "bloqueado";
        if (efecto && !permitido) {
          veredicto = "VULNERABLE";
          vulnerable = true;
        } else if (!efecto && permitido) {
          veredicto = "FALLO: debía poder";
          concluyente = false;
        }
        resultados.push(`${atacante.etiqueta}: ${veredicto}`);
      }
      console.log(`${caso.accion.padEnd(22)} ${resultados.join(" | ")}`);
    }

    // Un rol retirado debe dejar de funcionar aunque la sesión siga abierta.
    const correo = `${randomUUID()}@ejemplo.test`;
    const contrasena = randomUUID();
    await prisma.user.create({
      data: { name: MARCA, email: correo, rol: "ALMACENERO", contrasenaHash: await hash(contrasena, 10) },
    });
    const pedir = await iniciarSesion({ correo, contrasena, rol: "ALMACENERO" });
    await prisma.user.update({ where: { email: correo }, data: { rol: "VENDEDOR" } });

    const ajuste = CASOS.find((caso) => caso.accion === "ajustarStock")!;
    const { argumentos, tuvoEfecto } = await ajuste.preparar();
    const respuesta = await invocar(pedir, ajuste.ruta, ids.get(`${ajuste.archivo}#${ajuste.accion}`)!, argumentos);
    const efecto = await tuvoEfecto(respuesta);
    vulnerable ||= efecto;
    console.log(`\nRol retirado con la sesión abierta: ${efecto ? "VULNERABLE" : "bloqueado"}`);
  } finally {
    await limpiar();
    console.log("Datos señuelo eliminados.");
  }

  process.exitCode = vulnerable ? 1 : concluyente ? 0 : 2;
}

principal()
  .catch((error) => {
    console.error(error);
    process.exitCode = 2;
  })
  .finally(() => prisma.$disconnect());
