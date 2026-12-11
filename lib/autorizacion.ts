import { auth } from "@/lib/autenticacion";

export const MENSAJE_NO_AUTORIZADO = "No tienes permiso para realizar esta acción.";

export async function esAdministradorAutenticado(): Promise<boolean> {
  const sesion = await auth();
  return sesion?.user?.rol === "ADMINISTRADOR";
}

// Administrador y Almacenero gestionan el inventario; Vendedor solo puede
// consultar productos (ver proxy.ts).
export async function esGestorDeInventarioAutenticado(): Promise<boolean> {
  const sesion = await auth();
  return sesion?.user?.rol === "ADMINISTRADOR" || sesion?.user?.rol === "ALMACENERO";
}
