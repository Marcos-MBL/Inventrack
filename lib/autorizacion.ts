import { auth } from "@/lib/autenticacion";

export const MENSAJE_NO_AUTORIZADO = "No tienes permiso para realizar esta acción.";

export async function esAdministradorAutenticado(): Promise<boolean> {
  const sesion = await auth();
  return sesion?.user?.rol === "ADMINISTRADOR";
}
