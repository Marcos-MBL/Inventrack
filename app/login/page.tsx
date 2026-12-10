import { LogIn } from "lucide-react";
import { iniciarSesionConCredenciales } from "@/servicios/autenticacion";

// El login lee searchParams (callbackUrl, error) a nivel de página; con
// Cache Components activo eso bloquea el prerenderizado. Se permite
// explícitamente en vez de envolver todo el formulario en <Suspense>.
export const instant = false;

type PropiedadesPagina = {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
};

export default async function PaginaInicioSesion({ searchParams }: PropiedadesPagina) {
  const parametros = await searchParams;
  const hayError = parametros.error === "credenciales-invalidas";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-sm rounded-lg border border-slate-800 bg-slate-900 p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center gap-2">
          <LogIn className="h-8 w-8 text-emerald-500" />
          <h1 className="text-xl font-semibold text-slate-100">InvenTrack</h1>
          <p className="text-sm text-slate-400">Inicia sesión para continuar</p>
        </div>

        <form action={iniciarSesionConCredenciales} className="space-y-4">
          <input type="hidden" name="callbackUrl" value={parametros.callbackUrl ?? ""} />

          <div>
            <label htmlFor="correo" className="block text-sm font-medium text-slate-300">
              Correo electrónico
            </label>
            <input
              id="correo"
              name="correo"
              type="email"
              required
              autoComplete="email"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="contrasena" className="block text-sm font-medium text-slate-300">
              Contraseña
            </label>
            <input
              id="contrasena"
              name="contrasena"
              type="password"
              required
              autoComplete="current-password"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {hayError && <p className="text-sm text-rose-500">Correo o contraseña incorrectos.</p>}

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-emerald-400"
          >
            Iniciar sesión
          </button>
        </form>
      </div>
    </main>
  );
}
