"use client";

import { useMemo, useState, useTransition } from "react";
import {
  deleteTugasAction,
  toggleTugasAction,
  type PrioritasTugas,
  type TugasItem,
} from "@/app/actions";

type FilterMode = "SEMUA" | "AKTIF" | "SELESAI";

function PrioritasBadge({ prioritas }: { prioritas: PrioritasTugas }) {
  if (prioritas === "TINGGI") {
    return (
      <span className="inline-flex items-center rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-rose-200/80">
        Tinggi
      </span>
    );
  }
  if (prioritas === "SEDANG") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200/80">
        Sedang
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200/80">
      Rendah
    </span>
  );
}

export function DaftarTugas({ items }: { items: TugasItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterMode>("SEMUA");
  const [isPending, startTransition] = useTransition();

  const selesaiCount = items.filter((item) => item.selesai).length;
  const progressPct =
    items.length === 0 ? 0 : Math.round((selesaiCount / items.length) * 100);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchFilter =
        filter === "SEMUA"
          ? true
          : filter === "AKTIF"
          ? !item.selesai
          : item.selesai;
      const matchQuery = !q || item.judul.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });
  }, [items, query, filter]);

  function handleToggle(id: string) {
    startTransition(async () => {
      await toggleTugasAction(id);
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteTugasAction(id);
    });
  }

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-xs sm:p-6 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-slate-900">
            Daftar Tugas
          </h2>
          <p className="text-xs text-slate-500">
            {selesaiCount} dari {items.length} selesai ({progressPct}%)
          </p>
        </div>

        <div className="w-full sm:w-48">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari judul tugas..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/15 sm:max-w-xs"
        />

        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50/80 p-1">
          {(
            [
              ["SEMUA", "Semua"],
              ["AKTIF", "Aktif"],
              ["SELESAI", "Selesai"],
            ] as const
          ).map(([key, label]) => {
            const active = filter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200/80"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-400">
            Tidak ada tugas yang cocok dengan filter.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3.5 transition ${
                item.selesai
                  ? "border-slate-100 bg-slate-50/70"
                  : "border-slate-200/80 bg-white hover:border-indigo-200 hover:bg-indigo-50/20"
              }`}
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={item.selesai}
                  disabled={isPending}
                  onChange={() => handleToggle(item.id)}
                  className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                />
                <span
                  className={`truncate text-sm ${
                    item.selesai
                      ? "text-slate-400 line-through"
                      : "font-medium text-slate-900"
                  }`}
                >
                  {item.judul}
                </span>
              </label>

              <div className="flex items-center gap-2">
                <PrioritasBadge prioritas={item.prioritas} />
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg border border-rose-200/80 bg-rose-50/70 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
