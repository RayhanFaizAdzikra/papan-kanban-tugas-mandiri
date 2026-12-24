"use client";

import { useActionState, useEffect, useRef } from "react";
import { createTugasAction, type ActionState } from "@/app/actions";

const initialState: ActionState | null = null;

export function TugasForm() {
  const [state, formAction, pending] = useActionState(
    createTugasAction,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-xs backdrop-blur-xs sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-slate-900">
            Tambah Tugas Baru
          </h2>
          <p className="text-xs text-slate-500">
            Susun target kerja harian dan tentukan prioritas eksekusinya.
          </p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-medium text-indigo-700 ring-1 ring-indigo-200/70">
          Maks. 60 karakter
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          name="judul"
          required
          maxLength={60}
          placeholder="Tulis tugas baru (maks. 60 karakter)..."
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
        />

        <select
          name="prioritas"
          defaultValue="SEDANG"
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
        >
          <option value="RENDAH">Prioritas: Rendah</option>
          <option value="SEDANG">Prioritas: Sedang</option>
          <option value="TINGGI">Prioritas: Tinggi</option>
        </select>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Menyimpan..." : "Tambah"}
        </button>
      </div>

      {state?.message && (
        <p
          className={`mt-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
            state.ok
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
              : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
