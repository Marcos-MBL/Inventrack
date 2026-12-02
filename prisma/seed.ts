import "dotenv/config";
import { PrismaClient } from "../lib/generated/prisma/client";
import { Rol } from "../lib/generated/prisma/enums";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

// Contraseñas simples solo para pruebas locales; no usar en producción.
const usuariosDePrueba = [
  { email: "admin@inventrack.test", name: "Admin de Prueba", rol: Rol.ADMINISTRADOR, contrasena: "admin1234" },
  {
    email: "almacenero@inventrack.test",
    name: "Almacenero de Prueba",
    rol: Rol.ALMACENERO,
    contrasena: "almacenero1234",
  },
  { email: "vendedor@inventrack.test", name: "Vendedor de Prueba", rol: Rol.VENDEDOR, contrasena: "vendedor1234" },
];

async function principal() {
  for (const usuario of usuariosDePrueba) {
    const contrasenaHash = await hash(usuario.contrasena, 10);

    await prisma.user.upsert({
      where: { email: usuario.email },
      update: { rol: usuario.rol, contrasenaHash },
      create: {
        email: usuario.email,
        name: usuario.name,
        rol: usuario.rol,
        contrasenaHash,
      },
    });

    console.log(`Usuario listo: ${usuario.email} (${usuario.rol})`);
  }
}

principal()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
