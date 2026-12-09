"use client";

import dynamic from "next/dynamic";

const ExpensesChart = dynamic(
  () => import("./expenses-chart").then((mod) => mod.ExpensesChart),
  {
    ssr: false,
    loading: () => (
      <div className="h-75 w-full bg-white/5 animate-pulse rounded-lg flex items-center justify-center text-text-muted">
        Chargement du graphique...
      </div>
    ),
  },
);

export { ExpensesChart };
