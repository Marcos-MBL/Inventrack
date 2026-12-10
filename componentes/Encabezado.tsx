import { Menu } from "lucide-react";

export default function Encabezado() {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-800 bg-slate-950/80 px-4 backdrop-blur sm:px-6">
      <label
        htmlFor="menu-movil"
        aria-label="Abrir menú de navegación"
        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-300 transition-all hover:bg-slate-800 hover:text-white md:hidden"
      >
        <Menu className="h-5 w-5" />
      </label>
      <span className="text-sm font-semibold text-slate-200 md:hidden">InvenTrack</span>
    </header>
  );
}
