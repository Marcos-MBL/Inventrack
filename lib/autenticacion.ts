import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { Rol } from "@/lib/generated/prisma/enums";

declare module "next-auth" {
  interface User {
    rol: Rol;
  }
  interface Session {
    user: {
      rol: Rol;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    rol: Rol;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  // La estrategia "jwt" es obligatoria con el proveedor de Credenciales:
  // Auth.js no soporta sesiones en base de datos para ese proveedor.
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Credenciales",
      credentials: {
        correo: { label: "Correo electrónico", type: "email" },
        contrasena: { label: "Contraseña", type: "password" },
      },
      async authorize(credenciales) {
        const correo = credenciales?.correo;
        const contrasena = credenciales?.contrasena;

        if (typeof correo !== "string" || typeof contrasena !== "string") {
          return null;
        }

        const usuario = await prisma.user.findUnique({ where: { email: correo } });

        if (!usuario?.contrasenaHash) {
          return null;
        }

        const coincide = await compare(contrasena, usuario.contrasenaHash);

        if (!coincide) {
          return null;
        }

        return {
          id: usuario.id,
          name: usuario.name,
          email: usuario.email,
          rol: usuario.rol,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.rol = user.rol;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.rol = token.rol;
      // token.sub es el id del usuario (lo fija Auth.js internamente); se
      // necesita en la sesión para registrar usuarioId en los Movimientos.
      if (token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});
