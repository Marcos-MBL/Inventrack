import type { NextConfig } from "next";

// Cabeceras de seguridad aplicadas a todas las respuestas.
const cabecerasSeguridad = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Evita que un proxy inverso (nginx) retenga las respuestas en streaming.
  { key: "X-Accel-Buffering", value: "no" },
];

const nextConfig: NextConfig = {
  // Genera .next/standalone con solo lo necesario para ejecutar (imagen Docker pequeña).
  output: "standalone",
  // No revelar el framework en la cabecera X-Powered-By.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: cabecerasSeguridad }];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
