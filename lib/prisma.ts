import { PrismaClient } from "@/lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Prisma 7 (generator "prisma-client") requiere un driver adapter explícito;
// ya no se conecta solo con la DATABASE_URL del datasource.
const variablesGlobales = globalThis as unknown as {
  clientePrisma?: PrismaClient;
};

const adaptadorPg = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma = variablesGlobales.clientePrisma ?? new PrismaClient({ adapter: adaptadorPg });

if (process.env.NODE_ENV !== "production") {
  variablesGlobales.clientePrisma = prisma;
}
