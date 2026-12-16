"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type PuntoAlerta = {
  name: string;
  value: number;
};

type PropiedadesGraficoAlertas = {
  datos: PuntoAlerta[];
};

export default function GraficoAlertas({ datos }: PropiedadesGraficoAlertas) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={datos} layout="vertical" margin={{ top: 5, right: 24, left: 0, bottom: 5 }}>
        <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" horizontal={false} />
        <XAxis
          type="number"
          allowDecimals={false}
          stroke="#94a3b8"
          tick={{ fill: "#94a3b8" }}
          label={{ value: "Unidades en stock", position: "insideBottom", offset: -5, fill: "#94a3b8" }}
        />
        <YAxis dataKey="name" type="category" width={130} stroke="#94a3b8" tick={{ fill: "#94a3b8", fontSize: 12 }} />
        <Tooltip
          cursor={{ fill: "#1e293b", fillOpacity: 0.4 }}
          contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #1e293b", borderRadius: "0.5rem" }}
          labelStyle={{ color: "#f8fafc" }}
          formatter={(valor: number) => [`${valor} unidades`, "Stock actual"]}
        />
        <Bar dataKey="value" name="Stock actual" fill="#f43f5e" radius={[0, 4, 4, 0]} barSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}
