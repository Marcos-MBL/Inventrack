"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/autenticacion";

export async function iniciarSesionConCredenciales(datosFormulario: FormData) {
  const correo = datosFormulario.get("correo");
  const contrasena = datosFormulario.get("contrasena");
  const urlDestino = datosFormulario.get("callbackUrl");

  try {
    await signIn("credentials", {
      correo,
      contrasena,
      redirectTo: typeof urlDestino === "string" && urlDestino ? urlDestino : "/inventario",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=credenciales-invalidas");
    }

    throw error;
  }
}

export async function cerrarSesion() {
  await signOut({ redirectTo: "/login" });
}
