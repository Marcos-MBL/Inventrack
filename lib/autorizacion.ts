import { auth } from "@/lib/autenticacion";
import { prisma } from "@/lib/prisma";
import type { Rol } from "@/lib/generated/prisma/enums";

export const MENSAJE_NO_AUTORIZADO = "No tienes permiso para realizar esta acción.";

// Devuelve el usuario autenticado si su rol está entre los permitidos; si no,
// devuelve null. El rol se lee de la base de datos y no del token de sesión,
// para que un cambio de rol o una baja surtan efecto de inmediato.
//
// Permisos (ver ESPECIFICACIONES.md):
// - ADMINISTRADOR: acceso total.
// - ALMACENERO: ajusta stock y consulta el inventario.
// - VENDEDOR: solo consulta.
export async function verificarRol(...rolesPermitidos: Rol[]) {
  const sesion = await auth();
  const id = sesion?.user?.id;
  if (!id) {
    return null;
  }

  const usuario = await prisma.user.findUnique({ where: { id }, select: { id: true, rol: true } });

  return usuario && rolesPermitidos.includes(usuario.rol) ? usuario : null;
}
