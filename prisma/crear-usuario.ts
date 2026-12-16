// Crea un usuario (o actualiza su contraseña y rol si ya existe).
// Pensado para producción: los datos llegan por variables de entorno y no hay
// contraseñas escritas en el código.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";
import { PrismaClient } from "../lib/generated/prisma/client";
import { Rol } from "../lib/generated/prisma/enums";

const LONGITUD_MINIMA_CONTRASENA = 12;

function esRol(valor: string): valor is Rol {
  return Object.values<string>(Rol).includes(valor);
}

async function principal() {
  const correo = process.env.USUARIO_CORREO?.trim();
  const nombre = process.env.USUARIO_NOMBRE?.trim() || "Administrador";
  const contrasena = process.env.USUARIO_CONTRASENA ?? "";
  const rol = process.env.USUARIO_ROL?.trim() || Rol.ADMINISTRADOR;

  if (!correo) {
    throw new Error("Falta la variable USUARIO_CORREO.");
  }
  if (contrasena.length < LONGITUD_MINIMA_CONTRASENA) {
    throw new Error(`USUARIO_CONTRASENA debe tener al menos ${LONGITUD_MINIMA_CONTRASENA} caracteres.`);
  }
  if (!esRol(rol)) {
    throw new Error(`USUARIO_ROL debe ser uno de: ${Object.values(Rol).join(", ")}.`);
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

  try {
    const contrasenaHash = await hash(contrasena, 10);

    await prisma.user.upsert({
      where: { email: correo },
      update: { rol, contrasenaHash },
      create: { email: correo, name: nombre, rol, contrasenaHash },
    });

    process.stdout.write(`Usuario listo: ${correo} (${rol})\n`);
  } finally {
    await prisma.$disconnect();
  }
}

principal().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
