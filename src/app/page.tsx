import { TugasForm } from "@/components/TugasForm";
import { DaftarTugas } from "@/components/DaftarTugas";
import { listTugasAction } from "@/app/actions";
import { hasDatabaseUrl } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const items = await listTugasAction();
  const dbConnected = hasDatabaseUrl();

  const totalCount = items.length;
  const selesaiCount = items.filter((i) => i.selesai).length;
  const aktifCount = totalCount - selesaiCount;
  const tinggiCount = items.filter((i) => i.prioritas === "TINGGI" && !i.selesai).length;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      <header className="relative overflow-hidden rounded-2xl border border-indigo-200/40 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 p-6 text-white shadow-sm sm:flex sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300">
            Workspace · Tugas Mandiri
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Papan Kanban Tugas Mandiri
          </h1>
          <p className="text-sm text-slate-300">
            Spec-Driven Vibe Coding, GitHub Workflow &amp; Vercel
          </p>
        </div>

        <div className="mt-4 inline-flex w-fit items-center rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-xs sm:mt-0">
          {dbConnected ? "PostgreSQL Terhubung" : "Mode Lokal (Tanpa DB)"}
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 border-t-2 border-t-indigo-500 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Tugas</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {totalCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 border-t-2 border-t-sky-500 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Aktif</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {aktifCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 border-t-2 border-t-emerald-500 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Selesai</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700">
            {selesaiCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 border-t-2 border-t-rose-500 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Prioritas Tinggi</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-rose-700">
            {tinggiCount}
          </p>
        </div>
      </section>

      <TugasForm />
      <DaftarTugas items={items} />
    </main>
  );
}
